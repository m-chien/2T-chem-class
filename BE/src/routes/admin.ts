import crypto from "crypto";
import { Router } from "express";
import bcrypt from "bcryptjs";
import { z } from "zod";
import {
  ExamCategory,
  GradeLevel,
  LeadStatus,
  PosterLayout,
  QuizPart,
} from "@prisma/client";
import { prisma } from "../lib/prisma";
import { requireAdminRoleOnly, requireStaff } from "../lib/auth";
import { persistUploadedFile, uploadMiddleware } from "../lib/upload";
import { adminScaleRouter } from "./adminScale";

export const adminRouter = Router();

// Cho phép ADMIN (Cô Thảo) và TEACHER_ASSISTANT (Trợ giảng) vào khu quản trị;
// Các route nhạy cảm (ngân hàng, cấu hình web, tài chính, phân quyền) khóa riêng bằng requireAdminRoleOnly!
adminRouter.use(requireStaff);
adminRouter.use(adminScaleRouter);

/* =========================================================
   1. UPLOAD ẢNH POSTER / AVATAR / BANNER / FILE PDF
   ========================================================= */
adminRouter.post(
  "/upload",
  uploadMiddleware.single("file"),
  async (req, res) => {
    try {
      if (!req.file) {
        res
          .status(400)
          .json({ message: "Vui lòng chọn file ảnh hoặc PDF để tải lên." });
        return;
      }

      const saved = await persistUploadedFile(req.file, "admin");
      res.status(201).json(saved);
    } catch (err) {
      console.error("POST /admin/upload error:", err);
      res.status(500).json({
        message:
          err instanceof Error ? err.message : "Không thể tải file lên lúc này.",
      });
    }
  },
);

/* =========================================================
   2. CẤU HÌNH NĂM HỌC, ẢNH ĐẠI DIỆN, BANNER & POSTER ĐỘNG
   (Mỗi năm học mới K11 -> K12 chỉ cần đổi ảnh & chữ tại đây!)
   ========================================================= */
adminRouter.get("/site-media", async (_req, res) => {
  try {
    const [siteConfig, posters] = await Promise.all([
      prisma.siteConfig.upsert({
        where: { id: "default" },
        create: { id: "default" },
        update: {},
      }),
      prisma.mediaPoster.findMany({
        orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }],
      }),
    ]);

    res.json({ siteConfig, posters });
  } catch (err) {
    console.error("GET /admin/site-media error:", err);
    res.status(500).json({ message: "Không thể tải cấu hình hình ảnh." });
  }
});

const siteConfigSchema = z.object({
  academicYear: z.string().trim().min(4).max(32).optional(),
  teacherName: z.string().trim().min(2).max(120).optional(),
  teacherAvatarUrl: z.string().trim().min(1).optional(),
  mainBannerUrl: z.string().trim().min(1).optional(),
  heroTagline: z.string().trim().optional(),
  heroTitleLine1: z.string().trim().optional(),
  heroTitleLine2: z.string().trim().optional(),
  hotlineDisplay: z.string().trim().optional(),
  zaloUrl: z.string().trim().optional(),
  messengerUrl: z.string().trim().optional(),
  address: z.string().trim().optional(),
  bankBin: z.string().trim().optional(),
  bankName: z.string().trim().optional(),
  bankAccountNo: z.string().trim().optional(),
  bankAccountName: z.string().trim().optional(),
  tuitionNote: z.string().trim().optional(),
});

adminRouter.patch("/site-config", requireAdminRoleOnly, async (req, res) => {
  try {
    const parsed = siteConfigSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ message: "Dữ liệu cấu hình không hợp lệ." });
      return;
    }

    const updated = await prisma.siteConfig.upsert({
      where: { id: "default" },
      create: { id: "default", ...parsed.data },
      update: parsed.data,
    });

    res.json({ siteConfig: updated });
  } catch (err) {
    console.error("PATCH /admin/site-config error:", err);
    res.status(500).json({ message: "Không thể cập nhật cấu hình năm học." });
  }
});

const posterSchema = z.object({
  title: z.string().trim().min(2),
  subtitle: z.string().trim().optional(),
  badge: z.string().trim().optional(),
  academicYear: z.string().trim().default("2026 – 2027"),
  imageUrl: z.string().trim().min(1),
  layoutType: z.nativeEnum(PosterLayout).default(PosterLayout.LANDSCAPE),
  isPublished: z.boolean().default(true),
  sortOrder: z.number().int().default(0),
});

adminRouter.post("/posters", requireAdminRoleOnly, async (req, res) => {
  try {
    const parsed = posterSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ message: "Thông tin poster chưa đầy đủ." });
      return;
    }

    const poster = await prisma.mediaPoster.create({ data: parsed.data });
    res.status(201).json({ poster });
  } catch (err) {
    console.error("POST /admin/posters error:", err);
    res.status(500).json({ message: "Không thể tạo poster mới." });
  }
});

adminRouter.patch("/posters/:id", requireAdminRoleOnly, async (req, res) => {
  try {
    const parsed = posterSchema.partial().safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ message: "Dữ liệu cập nhật poster không hợp lệ." });
      return;
    }

    const poster = await prisma.mediaPoster.update({
      where: { id: String(req.params.id) },
      data: parsed.data,
    });
    res.json({ poster });
  } catch (err) {
    console.error("PATCH /admin/posters/:id error:", err);
    res.status(500).json({ message: "Không thể cập nhật poster." });
  }
});

adminRouter.delete("/posters/:id", requireAdminRoleOnly, async (req, res) => {
  try {
    await prisma.mediaPoster.delete({ where: { id: String(req.params.id) } });
    res.json({ ok: true });
  } catch (err) {
    console.error("DELETE /admin/posters/:id error:", err);
    res.status(500).json({ message: "Không thể xóa poster." });
  }
});

/* =========================================================
   3. QUẢN LÝ HỌC SINH, CẤP QUYỀN KHÓA HỌC & RESET THIẾT BỊ
   ========================================================= */
adminRouter.get("/students", async (req, res) => {
  try {
    const page = Math.max(1, Number(req.query.page || 1));
    const limit = Math.min(200, Math.max(1, Number(req.query.limit || 50)));
    const q = String(req.query.q || "").trim();
    const filter = String(req.query.filter || "all").toLowerCase();

    const where: Record<string, unknown> = { role: "STUDENT" };
    if (q) {
      where.OR = [
        { fullName: { contains: q, mode: "insensitive" } },
        { username: { contains: q, mode: "insensitive" } },
        { phone: { contains: q, mode: "insensitive" } },
        { email: { contains: q, mode: "insensitive" } },
      ];
    }
    if (filter === "active") where.isActive = true;
    if (filter === "locked") where.isActive = false;

    const now = new Date();
    const sevenDaysLater = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
    if (filter === "expiring") {
      where.enrollments = {
        some: { expiresAt: { gt: now, lte: sevenDaysLater } },
      };
    } else if (filter === "expired") {
      where.enrollments = {
        some: { expiresAt: { lte: now } },
      };
    }

    const [
      total,
      students,
      allStudentsCount,
      expiringCount,
      expiredCount,
      lockedCount,
      totalDevicesCount,
    ] = await Promise.all([
      prisma.user.count({ where }),
      prisma.user.findMany({
        where,
        orderBy: { createdAt: "desc" },
        skip: (page - 1) * limit,
        take: limit,
        include: {
          devices: { orderBy: { lastActiveAt: "desc" } },
          enrollments: {
            include: {
              course: { select: { id: true, slug: true, title: true } },
            },
          },
          parentReports: {
            orderBy: { createdAt: "desc" },
            take: 5,
            select: {
              id: true,
              shareToken: true,
              monthLabel: true,
              createdAt: true,
            },
          },
        },
      }),
      prisma.user.count({ where: { role: "STUDENT" } }),
      prisma.user.count({
        where: {
          role: "STUDENT",
          enrollments: { some: { expiresAt: { gt: now, lte: sevenDaysLater } } },
        },
      }),
      prisma.user.count({
        where: {
          role: "STUDENT",
          enrollments: { some: { expiresAt: { lte: now } } },
        },
      }),
      prisma.user.count({ where: { role: "STUDENT", isActive: false } }),
      prisma.userDevice.count({ where: { user: { role: "STUDENT" } } }),
    ]);

    res.json({
      students: students.map((s) => ({
        id: s.id,
        username: s.username,
        email: s.email || "",
        fullName: s.fullName,
        phone: s.phone || "",
        schoolName: s.schoolName || "",
        parentName: s.parentName || "",
        parentPhone: s.parentPhone || "",
        grade: s.grade,
        gradeLabel: s.gradeLabel || "",
        isActive: s.isActive,
        maxDevices: s.maxDevices,
        note: s.note || "",
        lastLoginAt: s.lastLoginAt,
        enrolledCourseSlugs: s.enrollments.map((e) => e.course.slug),
        enrollments: s.enrollments.map((e) => ({
          id: e.id,
          courseId: e.courseId,
          courseSlug: e.course.slug,
          courseTitle: e.course.title,
          enrolledAt: e.enrolledAt,
          expiresAt: e.expiresAt,
        })),
        parentReports: s.parentReports,
        devices: s.devices,
      })),
      counts: {
        all: allStudentsCount,
        expiring: expiringCount,
        expired: expiredCount,
        locked: lockedCount,
        totalDevices: totalDevicesCount,
      },
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.max(1, Math.ceil(total / limit)),
      },
    });
  } catch (err) {
    console.error("GET /admin/students error:", err);
    res.status(500).json({ message: "Không thể tải danh sách học sinh." });
  }
});

const createStudentSchema = z.object({
  fullName: z.string().trim().min(2),
  username: z.string().trim().min(3).max(40),
  password: z.string().min(6).optional(),
  phone: z.string().trim().optional(),
  gradeLabel: z.string().trim().optional(),
  note: z.string().trim().optional(),
  enrolledCourseSlugs: z.array(z.string()).default([]),
});

adminRouter.post("/students", async (req, res) => {
  try {
    const parsed = createStudentSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ message: "Vui lòng nhập đầy đủ Họ tên và Username (>= 3 ký tự)." });
      return;
    }

    const cleanUsername = parsed.data.username.toLowerCase().replace(/\s+/g, "");
    const existing = await prisma.user.findUnique({
      where: { username: cleanUsername },
    });
    if (existing) {
      res.status(409).json({ message: `Username "${cleanUsername}" đã tồn tại.` });
      return;
    }

    const plainPassword =
      parsed.data.password ||
      `2t${crypto.randomInt(100000, 999999)}`;
    const passwordHash = await bcrypt.hash(plainPassword, 10);

    const coursesToAssign =
      parsed.data.enrolledCourseSlugs.length > 0
        ? await prisma.course.findMany({
            where: { slug: { in: parsed.data.enrolledCourseSlugs } },
            select: { id: true, slug: true },
          })
        : [];

    const created = await prisma.user.create({
      data: {
        username: cleanUsername,
        passwordHash,
        fullName: parsed.data.fullName,
        phone: parsed.data.phone || null,
        gradeLabel: parsed.data.gradeLabel || null,
        note: parsed.data.note || null,
        role: "STUDENT",
        enrollments: {
          create: coursesToAssign.map((c) => ({
            courseId: c.id,
            grantedBy: req.authUser?.username,
          })),
        },
      },
      include: {
        devices: true,
        enrollments: { include: { course: { select: { slug: true } } } },
      },
    });

    res.status(201).json({
      student: {
        id: created.id,
        username: created.username,
        fullName: created.fullName,
        phone: created.phone || "",
        gradeLabel: created.gradeLabel || "",
        isActive: created.isActive,
        maxDevices: created.maxDevices,
        note: created.note || "",
        enrolledCourseSlugs: created.enrollments.map((e) => e.course.slug),
        devices: created.devices,
      },
      generatedPassword: plainPassword,
    });
  } catch (err) {
    console.error("POST /admin/students error:", err);
    res.status(500).json({ message: "Không thể tạo tài khoản học sinh." });
  }
});

const updateStudentSchema = z.object({
  fullName: z.string().trim().min(2).optional(),
  phone: z.string().trim().optional(),
  gradeLabel: z.string().trim().optional(),
  note: z.string().trim().optional(),
  isActive: z.boolean().optional(),
  maxDevices: z.number().int().min(1).max(5).optional(),
  newPassword: z.string().min(6).optional(),
  enrolledCourseSlugs: z.array(z.string()).optional(),
});

adminRouter.patch("/students/:id", async (req, res) => {
  try {
    const parsed = updateStudentSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ message: "Dữ liệu cập nhật học sinh không hợp lệ." });
      return;
    }

    const { newPassword, enrolledCourseSlugs, ...scalarUpdates } = parsed.data;

    const updateData: Record<string, unknown> = { ...scalarUpdates };
    if (newPassword) {
      updateData.passwordHash = await bcrypt.hash(newPassword, 10);
      updateData.currentSessionId = null; // Đổi mật khẩu -> đá phiên cũ
    }
    if (scalarUpdates.isActive === false) {
      updateData.currentSessionId = null;
    }

    await prisma.user.update({
      where: { id: req.params.id },
      data: updateData,
    });

    if (enrolledCourseSlugs !== undefined) {
      const existingEnrollments = await prisma.enrollment.findMany({
        where: { userId: req.params.id },
      });
      const existingExpiryByCourseId = new Map(
        existingEnrollments.map((e) => [e.courseId, e.expiresAt]),
      );

      const targetCourses = await prisma.course.findMany({
        where: { slug: { in: enrolledCourseSlugs } },
        select: { id: true },
      });

      await prisma.$transaction([
        prisma.enrollment.deleteMany({ where: { userId: req.params.id } }),
        ...targetCourses.map((c) =>
          prisma.enrollment.create({
            data: {
              userId: req.params.id,
              courseId: c.id,
              grantedBy: req.authUser?.username,
              expiresAt: existingExpiryByCourseId.get(c.id) ?? null,
            },
          }),
        ),
      ]);
    }

    const refreshed = await prisma.user.findUnique({
      where: { id: req.params.id },
      include: {
        devices: { orderBy: { lastActiveAt: "desc" } },
        enrollments: { include: { course: { select: { slug: true } } } },
      },
    });

    res.json({
      student: refreshed
        ? {
            id: refreshed.id,
            username: refreshed.username,
            fullName: refreshed.fullName,
            phone: refreshed.phone || "",
            gradeLabel: refreshed.gradeLabel || "",
            isActive: refreshed.isActive,
            maxDevices: refreshed.maxDevices,
            note: refreshed.note || "",
            enrolledCourseSlugs: refreshed.enrollments.map(
              (e) => e.course.slug,
            ),
            devices: refreshed.devices,
          }
        : null,
    });
  } catch (err) {
    console.error("PATCH /admin/students/:id error:", err);
    res.status(500).json({ message: "Không thể cập nhật học sinh." });
  }
});

/**
 * POST /api/admin/students/:id/reset-devices
 * Xóa sạch thiết bị cũ của học sinh + hủy session hiện tại để học sinh đổi máy mới.
 */
adminRouter.post("/students/:id/reset-devices", async (req, res) => {
  try {
    await prisma.$transaction([
      prisma.userDevice.deleteMany({ where: { userId: req.params.id } }),
      prisma.user.update({
        where: { id: req.params.id },
        data: { currentSessionId: null },
      }),
    ]);

    res.json({
      ok: true,
      message: "Đã reset trắng thiết bị thành công.",
    });
  } catch (err) {
    console.error("POST /admin/students/:id/reset-devices error:", err);
    res.status(500).json({ message: "Không thể reset thiết bị." });
  }
});

adminRouter.delete("/students/:id", async (req, res) => {
  try {
    await prisma.user.delete({ where: { id: req.params.id } });
    res.json({ ok: true });
  } catch (err) {
    console.error("DELETE /admin/students/:id error:", err);
    res.status(500).json({ message: "Không thể xóa học sinh." });
  }
});

/**
 * PATCH /api/admin/students/:id/enrollments/:courseSlug
 * Đặt / gia hạn ngày hết hạn học phí cho từng khóa học của học sinh.
 */
const enrollmentExpirySchema = z.object({
  expiresAt: z.string().nullable().optional(),
  addDays: z.number().int().min(1).max(730).optional(),
});

adminRouter.patch(
  "/students/:id/enrollments/:courseSlug",
  async (req, res) => {
    try {
      const parsed = enrollmentExpirySchema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({ message: "Dữ liệu hạn học phí không hợp lệ." });
        return;
      }

      const course = await prisma.course.findUnique({
        where: { slug: req.params.courseSlug },
        select: { id: true, slug: true, title: true },
      });
      if (!course) {
        res.status(404).json({ message: "Không tìm thấy khóa học." });
        return;
      }

      const existing = await prisma.enrollment.findUnique({
        where: {
          userId_courseId: { userId: req.params.id, courseId: course.id },
        },
      });

      let nextExpiresAt: Date | null = null;
      if (parsed.data.addDays) {
        const baseTime =
          existing?.expiresAt && existing.expiresAt.getTime() > Date.now()
            ? existing.expiresAt.getTime()
            : Date.now();
        nextExpiresAt = new Date(
          baseTime + parsed.data.addDays * 24 * 60 * 60 * 1000,
        );
      } else if (parsed.data.expiresAt) {
        const parsedDate = new Date(parsed.data.expiresAt);
        if (Number.isNaN(parsedDate.getTime())) {
          res.status(400).json({ message: "Ngày hết hạn không hợp lệ." });
          return;
        }
        nextExpiresAt = parsedDate;
      }

      const enrollment = await prisma.enrollment.upsert({
        where: {
          userId_courseId: { userId: req.params.id, courseId: course.id },
        },
        create: {
          userId: req.params.id,
          courseId: course.id,
          grantedBy: req.authUser?.username,
          expiresAt: nextExpiresAt,
        },
        update: {
          expiresAt: nextExpiresAt,
        },
      });

      res.json({
        enrollment: {
          id: enrollment.id,
          courseId: course.id,
          courseSlug: course.slug,
          courseTitle: course.title,
          enrolledAt: enrollment.enrolledAt,
          expiresAt: enrollment.expiresAt,
        },
      });
    } catch (err) {
      console.error("PATCH /admin/students/:id/enrollments/:slug error:", err);
      res.status(500).json({ message: "Không thể cập nhật hạn học phí." });
    }
  },
);

/**
 * POST /api/admin/students/:id/reports
 * Lập Phiếu báo cáo học tập cho Phụ huynh kèm snapshot tiến độ video & điểm luyện đề 3 phần.
 */
const createReportSchema = z.object({
  monthLabel: z.string().trim().min(2).max(60),
  teacherComment: z.string().trim().min(5).max(3000),
  attendanceNote: z.string().trim().max(300).optional(),
  targetGoal: z.string().trim().max(300).optional(),
});

adminRouter.post("/students/:id/reports", async (req, res) => {
  try {
    const parsed = createReportSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({
        message: "Vui lòng nhập Kỳ báo cáo và Nhận xét của Cô Thảo.",
      });
      return;
    }

    const userId = req.params.id;
    const [student, enrollments, completedRows, recentAttempts] =
      await Promise.all([
        prisma.user.findUnique({ where: { id: userId } }),
        prisma.enrollment.findMany({
          where: { userId },
          include: {
            course: {
              include: {
                chapters: {
                  include: {
                    lessons: {
                      where: { isPublished: true },
                      select: { id: true },
                    },
                  },
                },
              },
            },
          },
        }),
        prisma.lessonProgress.findMany({
          where: { userId, isCompleted: true },
          select: { lessonId: true },
        }),
        prisma.quizAttempt.findMany({
          where: { userId },
          orderBy: { submittedAt: "desc" },
          take: 60,
          include: { quiz: { select: { title: true, grade: true } } },
        }),
      ]);

    if (!student) {
      res.status(404).json({ message: "Không tìm thấy học sinh." });
      return;
    }

    const doneSet = new Set(completedRows.map((r) => r.lessonId));
    const courseProgress = enrollments.map((en) => {
      const allLessonIds = en.course.chapters.flatMap((ch) =>
        ch.lessons.map((l) => l.id),
      );
      const completed = allLessonIds.filter((id) => doneSet.has(id)).length;
      const total = allLessonIds.length;
      return {
        courseTitle: en.course.title,
        cohortTag: en.course.cohortTag || "",
        completed,
        total,
        percent: total > 0 ? Math.round((completed / total) * 100) : 0,
      };
    });

    const quizScores = recentAttempts.slice(0, 8).map((a) => ({
      quizTitle: a.quiz.title,
      score: a.score,
      maxScore: a.maxScore,
      submittedAt: a.submittedAt.toISOString(),
    }));

    // Biểu đồ cột tiến bộ điểm trung bình theo từng tháng (tối đa 6 tháng gần nhất)
    const byMonth = new Map<string, { sum: number; count: number }>();
    for (const a of [...recentAttempts].reverse()) {
      const d = a.submittedAt;
      const label = `T${d.getMonth() + 1}/${String(d.getFullYear()).slice(-2)}`;
      const entry = byMonth.get(label) || { sum: 0, count: 0 };
      entry.sum += a.score;
      entry.count += 1;
      byMonth.set(label, entry);
    }
    const monthlyTrend = Array.from(byMonth.entries())
      .slice(-6)
      .map(([month, v]) => ({
        month,
        avgScore: Math.round((v.sum / v.count) * 100) / 100,
        attempts: v.count,
      }));

    const avgScore =
      quizScores.length > 0
        ? Math.round(
            (quizScores.reduce((acc, q) => acc + q.score, 0) /
              quizScores.length) *
              100,
          ) / 100
        : null;

    const shareToken = `ph_${crypto.randomBytes(8).toString("hex")}`;

    const report = await prisma.parentReport.create({
      data: {
        shareToken,
        userId,
        monthLabel: parsed.data.monthLabel,
        teacherComment: parsed.data.teacherComment,
        attendanceNote: parsed.data.attendanceNote || null,
        targetGoal: parsed.data.targetGoal || null,
        snapshotJson: {
          courseProgress,
          quizScores,
          monthlyTrend,
          averageQuizScore: avgScore,
          totalCompletedLessons: doneSet.size,
        },
      },
    });

    res.status(201).json({ report });
  } catch (err) {
    console.error("POST /admin/students/:id/reports error:", err);
    res.status(500).json({ message: "Không thể lập phiếu báo cáo phụ huynh." });
  }
});

adminRouter.delete("/reports/:id", async (req, res) => {
  try {
    await prisma.parentReport.delete({ where: { id: req.params.id } });
    res.json({ ok: true });
  } catch (err) {
    console.error("DELETE /admin/reports/:id error:", err);
    res.status(500).json({ message: "Không thể xóa phiếu báo cáo." });
  }
});

/* =========================================================
   4. QUẢN LÝ KHÓA HỌC, CHƯƠNG & BÀI GIẢNG (BUNNY STREAM)
   ========================================================= */
adminRouter.get("/courses", async (_req, res) => {
  try {
    const courses = await prisma.course.findMany({
      orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
      include: {
        chapters: {
          orderBy: { sortOrder: "asc" },
          include: {
            lessons: { orderBy: { sortOrder: "asc" } },
          },
        },
      },
    });
    res.json({ courses });
  } catch (err) {
    console.error("GET /admin/courses error:", err);
    res.status(500).json({ message: "Không thể tải danh sách khóa học." });
  }
});

const createCourseSchema = z.object({
  title: z.string().trim().min(2),
  grade: z.nativeEnum(GradeLevel),
  cohortTag: z.string().trim().optional(),
  academicYear: z.string().trim().default("2026 – 2027"),
  schedule: z.string().trim().optional(),
  description: z.string().trim().optional(),
  thumbnailUrl: z.string().trim().optional(),
  price: z.number().int().min(0).max(50000000).nullable().optional(),
});

adminRouter.post("/courses", async (req, res) => {
  try {
    const parsed = createCourseSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ message: "Vui lòng nhập đầy đủ Tên khóa và Khối lớp." });
      return;
    }

    const baseSlug = parsed.data.title
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/đ/gi, "d")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "")
      .slice(0, 48);
    const slug = `${baseSlug || "khoa-hoc"}-${crypto.randomBytes(2).toString("hex")}`;

    const count = await prisma.course.count();
    const course = await prisma.course.create({
      data: {
        slug,
        title: parsed.data.title,
        grade: parsed.data.grade,
        cohortTag: parsed.data.cohortTag || "Khóa mới",
        academicYear: parsed.data.academicYear,
        schedule: parsed.data.schedule || "Lịch học cập nhật tại 2T Chem Class",
        description:
          parsed.data.description ||
          "Lộ trình học Hóa hiểu sâu bản chất cùng Cô Huỳnh Thị Thu Thảo.",
        cardHighlights: [
          "Giảng chậm, hiểu bản chất – hết sợ mất gốc môn Hóa",
          "Tài liệu & sổ tay phản ứng viết tay riêng của Cô Thảo",
          "Kèm sát từng bạn, hỗ trợ giải đáp bài tập 1–1 mỗi ngày",
        ],
        highlights: [
          "Video bài giảng HD lưu trữ trọn năm",
          "Bộ tài liệu & đề luyện chuẩn cấu trúc mới",
        ],
        syllabusPreview: ["Chương 1: Nền tảng trọng tâm"],
        thumbnailUrl: parsed.data.thumbnailUrl || "/images/banner-2t-chem.png",
        price: parsed.data.price ?? 500000,
        sortOrder: count + 1,
        chapters: {
          create: [
            {
              title: "Chương 1: Bài mở đầu",
              sortOrder: 1,
            },
          ],
        },
      },
      include: {
        chapters: {
          include: { lessons: true },
        },
      },
    });

    res.status(201).json({ course });
  } catch (err) {
    console.error("POST /admin/courses error:", err);
    res.status(500).json({ message: "Không thể tạo khóa học mới." });
  }
});

adminRouter.delete("/courses/:id", requireAdminRoleOnly, async (req, res) => {
  try {
    await prisma.course.delete({ where: { id: String(req.params.id) } });
    res.json({ ok: true });
  } catch (err) {
    console.error("DELETE /admin/courses/:id error:", err);
    res.status(500).json({ message: "Không thể xóa khóa học." });
  }
});

const updateCourseSchema = z.object({
  title: z.string().trim().min(2).optional(),
  shortTabLabel: z.string().trim().optional(),
  subtitle: z.string().trim().optional(),
  description: z.string().trim().optional(),
  academicYear: z.string().trim().optional(),
  cohortTag: z.string().trim().optional(),
  schedule: z.string().trim().optional(),
  giftTagLabel: z.string().trim().optional(),
  giftTagSub: z.string().trim().optional(),
  thumbnailUrl: z.string().trim().optional(),
  posterUrl: z.string().trim().optional(),
  price: z.number().int().min(0).max(50000000).nullable().optional(),
  isPublished: z.boolean().optional(),
});

adminRouter.patch("/courses/:id", async (req, res) => {
  try {
    const parsed = updateCourseSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ message: "Dữ liệu khóa học không hợp lệ." });
      return;
    }

    const updated = await prisma.course.update({
      where: { id: req.params.id },
      data: parsed.data,
    });
    res.json({ course: updated });
  } catch (err) {
    console.error("PATCH /admin/courses/:id error:", err);
    res.status(500).json({ message: "Không thể cập nhật khóa học." });
  }
});

const createChapterSchema = z.object({
  title: z.string().trim().min(2),
});

adminRouter.post("/courses/:courseId/chapters", async (req, res) => {
  try {
    const parsed = createChapterSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ message: "Vui lòng nhập tên chương." });
      return;
    }

    const count = await prisma.chapter.count({
      where: { courseId: req.params.courseId },
    });
    const chapter = await prisma.chapter.create({
      data: {
        courseId: req.params.courseId,
        title: parsed.data.title,
        sortOrder: count + 1,
      },
      include: { lessons: true },
    });
    res.status(201).json({ chapter });
  } catch (err) {
    console.error("POST /admin/courses/:courseId/chapters error:", err);
    res.status(500).json({ message: "Không thể tạo chương mới." });
  }
});

adminRouter.patch("/chapters/:id", async (req, res) => {
  try {
    const parsed = createChapterSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ message: "Tên chương không hợp lệ." });
      return;
    }
    const chapter = await prisma.chapter.update({
      where: { id: req.params.id },
      data: { title: parsed.data.title },
    });
    res.json({ chapter });
  } catch (err) {
    console.error("PATCH /admin/chapters/:id error:", err);
    res.status(500).json({ message: "Không thể sửa tên chương." });
  }
});

const reorderSchema = z.object({
  orderedIds: z.array(z.string().min(1)).min(1),
});

adminRouter.patch("/courses/:courseId/chapters/reorder", async (req, res) => {
  try {
    const parsed = reorderSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ message: "Danh sách thứ tự chương không hợp lệ." });
      return;
    }
    await prisma.$transaction(
      parsed.data.orderedIds.map((id, index) =>
        prisma.chapter.updateMany({
          where: { id, courseId: String(req.params.courseId) },
          data: { sortOrder: index + 1 },
        }),
      ),
    );
    res.json({ ok: true });
  } catch (err) {
    console.error("PATCH /admin/courses/:courseId/chapters/reorder error:", err);
    res.status(500).json({ message: "Không thể sắp xếp lại thứ tự chương." });
  }
});

adminRouter.patch("/chapters/:chapterId/lessons/reorder", async (req, res) => {
  try {
    const parsed = reorderSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ message: "Danh sách thứ tự bài giảng không hợp lệ." });
      return;
    }
    await prisma.$transaction(
      parsed.data.orderedIds.map((id, index) =>
        prisma.lesson.updateMany({
          where: { id, chapterId: String(req.params.chapterId) },
          data: { sortOrder: index + 1 },
        }),
      ),
    );
    res.json({ ok: true });
  } catch (err) {
    console.error("PATCH /admin/chapters/:chapterId/lessons/reorder error:", err);
    res.status(500).json({ message: "Không thể sắp xếp lại thứ tự bài giảng." });
  }
});

adminRouter.delete("/chapters/:id", async (req, res) => {
  try {
    await prisma.chapter.delete({ where: { id: req.params.id } });
    res.json({ ok: true });
  } catch (err) {
    console.error("DELETE /admin/chapters/:id error:", err);
    res.status(500).json({ message: "Không thể xóa chương." });
  }
});

const createLessonSchema = z.object({
  title: z.string().trim().min(2),
  description: z.string().trim().optional(),
  keyFormulas: z.array(z.string()).default([]),
  bunnyLibraryId: z.string().trim().optional(),
  bunnyVideoId: z.string().trim().optional(),
  videoEmbedUrl: z.string().trim().optional(),
  durationLabel: z.string().trim().default("40:00"),
  durationSec: z.number().int().min(0).default(2400),
  attachmentUrl: z.string().trim().optional(),
  attachmentName: z.string().trim().optional(),
  isFreePreview: z.boolean().default(false),
});

adminRouter.post("/chapters/:chapterId/lessons", async (req, res) => {
  try {
    const parsed = createLessonSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ message: "Vui lòng nhập tên bài giảng." });
      return;
    }

    const count = await prisma.lesson.count({
      where: { chapterId: req.params.chapterId },
    });

    const lesson = await prisma.lesson.create({
      data: {
        chapterId: req.params.chapterId,
        title: parsed.data.title,
        description: parsed.data.description,
        keyFormulas: parsed.data.keyFormulas,
        bunnyLibraryId: parsed.data.bunnyLibraryId || null,
        bunnyVideoId: parsed.data.bunnyVideoId || null,
        videoEmbedUrl: parsed.data.videoEmbedUrl || null,
        durationLabel: parsed.data.durationLabel,
        durationSec: parsed.data.durationSec,
        attachmentUrl: parsed.data.attachmentUrl || null,
        attachmentName: parsed.data.attachmentName || null,
        isFreePreview: parsed.data.isFreePreview,
        sortOrder: count + 1,
      },
    });
    res.status(201).json({ lesson });
  } catch (err) {
    console.error("POST /admin/chapters/:chapterId/lessons error:", err);
    res.status(500).json({ message: "Không thể thêm bài giảng mới." });
  }
});

adminRouter.patch("/lessons/:id", async (req, res) => {
  try {
    const parsed = createLessonSchema.partial().safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ message: "Dữ liệu cập nhật bài giảng không hợp lệ." });
      return;
    }
    const lesson = await prisma.lesson.update({
      where: { id: req.params.id },
      data: parsed.data,
    });
    res.json({ lesson });
  } catch (err) {
    console.error("PATCH /admin/lessons/:id error:", err);
    res.status(500).json({ message: "Không thể cập nhật bài giảng." });
  }
});

adminRouter.delete("/lessons/:id", async (req, res) => {
  try {
    await prisma.lesson.delete({ where: { id: req.params.id } });
    res.json({ ok: true });
  } catch (err) {
    console.error("DELETE /admin/lessons/:id error:", err);
    res.status(500).json({ message: "Không thể xóa bài giảng." });
  }
});

/* =========================================================
   5. QUẢN LÝ KHO ĐỀ PDF & DANH SÁCH ĐĂNG KÝ TƯ VẤN
   ========================================================= */
adminRouter.get("/exams", async (_req, res) => {
  try {
    const exams = await prisma.examDocument.findMany({
      orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }],
    });
    res.json({ exams });
  } catch (err) {
    console.error("GET /admin/exams error:", err);
    res.status(500).json({ message: "Không thể tải kho đề." });
  }
});

const createExamSchema = z.object({
  title: z.string().trim().min(2),
  description: z.string().trim().optional(),
  grade: z.nativeEnum(GradeLevel),
  category: z.nativeEnum(ExamCategory).default(ExamCategory.MIDTERM),
  categoryLabel: z.string().trim().default("Giữa kì I"),
  sealSymbol: z.string().trim().default("H₂O"),
  pdfUrl: z.string().trim().min(1),
  questionCount: z.number().int().min(1).default(28),
  durationMin: z.number().int().min(5).default(50),
  isFeatured: z.boolean().default(false),
});

adminRouter.post("/exams", async (req, res) => {
  try {
    const parsed = createExamSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ message: "Vui lòng nhập đầy đủ thông tin đề PDF." });
      return;
    }

    const prefixMap: Record<GradeLevel, string> = {
      GRADE_12: "H12",
      GRADE_11: "H11",
      GRADE_10: "H10",
      KHTN: "KHTN",
    };
    const suffix = String(Date.now()).slice(-4);
    const code = `${prefixMap[parsed.data.grade]}-${suffix}`;
    const slug = `${code.toLowerCase()}-${crypto.randomBytes(2).toString("hex")}`;

    const exam = await prisma.examDocument.create({
      data: {
        ...parsed.data,
        code,
        slug,
      },
    });
    res.status(201).json({ exam });
  } catch (err) {
    console.error("POST /admin/exams error:", err);
    res.status(500).json({ message: "Không thể thêm đề thi PDF." });
  }
});

adminRouter.delete("/exams/:id", async (req, res) => {
  try {
    await prisma.examDocument.delete({ where: { id: req.params.id } });
    res.json({ ok: true });
  } catch (err) {
    console.error("DELETE /admin/exams/:id error:", err);
    res.status(500).json({ message: "Không thể xóa đề thi." });
  }
});

adminRouter.get("/leads", async (_req, res) => {
  try {
    const leads = await prisma.trialRegistration.findMany({
      orderBy: { createdAt: "desc" },
      take: 150,
    });
    res.json({ leads });
  } catch (err) {
    console.error("GET /admin/leads error:", err);
    res.status(500).json({ message: "Không thể tải danh sách tư vấn." });
  }
});

const updateLeadSchema = z.object({
  status: z.nativeEnum(LeadStatus).optional(),
  adminNote: z.string().trim().max(1000).optional(),
});

adminRouter.patch("/leads/:id", async (req, res) => {
  try {
    const parsed = updateLeadSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ message: "Trạng thái không hợp lệ." });
      return;
    }
    const lead = await prisma.trialRegistration.update({
      where: { id: req.params.id },
      data: parsed.data,
    });
    res.json({ lead });
  } catch (err) {
    console.error("PATCH /admin/leads/:id error:", err);
    res.status(500).json({ message: "Không thể cập nhật khách tư vấn." });
  }
});

adminRouter.delete("/leads/:id", async (req, res) => {
  try {
    await prisma.trialRegistration.delete({ where: { id: req.params.id } });
    res.json({ ok: true });
  } catch (err) {
    console.error("DELETE /admin/leads/:id error:", err);
    res.status(500).json({ message: "Không thể xóa mục tư vấn." });
  }
});

/* =========================================================
   6. HỎI ĐÁP BÀI TẬP DƯỚI VIDEO (LESSON Q&A)
   ========================================================= */
adminRouter.get("/questions", async (_req, res) => {
  try {
    const questions = await prisma.lessonQuestion.findMany({
      orderBy: [{ repliedAt: "asc" }, { createdAt: "desc" }],
      take: 150,
      include: {
        user: { select: { id: true, fullName: true, username: true, gradeLabel: true } },
        lesson: {
          select: {
            id: true,
            title: true,
            chapter: {
              select: {
                title: true,
                course: { select: { title: true, slug: true } },
              },
            },
          },
        },
      },
    });
    res.json({ questions });
  } catch (err) {
    console.error("GET /admin/questions error:", err);
    res.status(500).json({ message: "Không thể tải danh sách câu hỏi bài tập." });
  }
});

const replyQuestionSchema = z.object({
  teacherReply: z.string().trim().min(2).max(4000),
  replyImageUrl: z.string().trim().optional(),
});

adminRouter.patch("/questions/:id/reply", async (req, res) => {
  try {
    const parsed = replyQuestionSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ message: "Vui lòng nhập nội dung trả lời." });
      return;
    }
    const question = await prisma.lessonQuestion.update({
      where: { id: req.params.id },
      data: {
        teacherReply: parsed.data.teacherReply,
        replyImageUrl: parsed.data.replyImageUrl || null,
        repliedBy: req.authUser?.fullName || "Cô Huỳnh Thị Thu Thảo",
        repliedAt: new Date(),
      },
      include: {
        user: { select: { id: true, fullName: true, username: true, gradeLabel: true } },
        lesson: {
          select: {
            id: true,
            title: true,
            chapter: {
              select: {
                title: true,
                course: { select: { title: true, slug: true } },
              },
            },
          },
        },
      },
    });
    // Bắn thông báo ngay vào chuông của học sinh khi Cô / Trợ giảng giải đáp!
    await prisma.studentNotification
      .create({
        data: {
          userId: question.user.id,
          type: "QA_REPLY",
          title: `${question.repliedBy || "Cô Thảo"} đã trả lời câu hỏi của em`,
          message: `Bài "${question.lesson.title}": ${parsed.data.teacherReply.slice(0, 140)}`,
          linkUrl: `/hoc-tap/${question.lesson.chapter.course.slug}?lesson=${question.lesson.id}&tab=ask`,
        },
      })
      .catch(() => null);

    res.json({ question });
  } catch (err) {
    console.error("PATCH /admin/questions/:id/reply error:", err);
    res.status(500).json({ message: "Không thể gửi câu trả lời." });
  }
});

adminRouter.delete("/questions/:id", async (req, res) => {
  try {
    await prisma.lessonQuestion.delete({ where: { id: req.params.id } });
    res.json({ ok: true });
  } catch (err) {
    console.error("DELETE /admin/questions/:id error:", err);
    res.status(500).json({ message: "Không thể xóa câu hỏi." });
  }
});

/* =========================================================
   7. QUẢN LÝ PHÒNG LUYỆN ĐỀ 3 PHẦN TỰ CHẤM
   ========================================================= */
adminRouter.get("/quizzes", async (_req, res) => {
  try {
    const quizzes = await prisma.practiceQuiz.findMany({
      orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }],
      include: {
        questions: { orderBy: [{ part: "asc" }, { sortOrder: "asc" }] },
        _count: { select: { attempts: true } },
      },
    });
    res.json({ quizzes });
  } catch (err) {
    console.error("GET /admin/quizzes error:", err);
    res.status(500).json({ message: "Không thể tải danh sách đề luyện." });
  }
});

const createQuizSchema = z.object({
  title: z.string().trim().min(3),
  description: z.string().trim().optional(),
  grade: z.nativeEnum(GradeLevel),
  durationMin: z.number().int().min(5).max(180).default(25),
  isPublic: z.boolean().default(true),
});

adminRouter.post("/quizzes", async (req, res) => {
  try {
    const parsed = createQuizSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ message: "Vui lòng nhập đầy đủ Tên đề và Khối lớp." });
      return;
    }

    const baseSlug = parsed.data.title
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/đ/gi, "d")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "")
      .slice(0, 48);
    const slug = `${baseSlug || "de-luyen"}-${crypto.randomBytes(2).toString("hex")}`;

    const quiz = await prisma.practiceQuiz.create({
      data: {
        ...parsed.data,
        slug,
      },
      include: {
        questions: true,
        _count: { select: { attempts: true } },
      },
    });

    res.status(201).json({ quiz });
  } catch (err) {
    console.error("POST /admin/quizzes error:", err);
    res.status(500).json({ message: "Không thể tạo đề luyện mới." });
  }
});

const updateQuizSchema = createQuizSchema.partial().extend({
  isPublished: z.boolean().optional(),
});

adminRouter.patch("/quizzes/:id", async (req, res) => {
  try {
    const parsed = updateQuizSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ message: "Thông tin cập nhật bộ đề không hợp lệ." });
      return;
    }
    const quiz = await prisma.practiceQuiz.update({
      where: { id: String(req.params.id) },
      data: parsed.data,
      include: {
        questions: { orderBy: [{ part: "asc" }, { sortOrder: "asc" }] },
        _count: { select: { attempts: true } },
      },
    });
    res.json({ quiz });
  } catch (err) {
    console.error("PATCH /admin/quizzes/:id error:", err);
    res.status(500).json({ message: "Không thể cập nhật bộ đề." });
  }
});

adminRouter.post("/quizzes/:id/clone", async (req, res) => {
  try {
    const source = await prisma.practiceQuiz.findUnique({
      where: { id: String(req.params.id) },
      include: {
        questions: { orderBy: [{ part: "asc" }, { sortOrder: "asc" }] },
      },
    });
    if (!source) {
      res.status(404).json({ message: "Không tìm thấy bộ đề gốc để nhân bản." });
      return;
    }
    const newTitle = `${source.title} (Bản sao)`;
    const slug = `${source.slug.slice(0, 42)}-${crypto.randomBytes(2).toString("hex")}`;
    const cloned = await prisma.practiceQuiz.create({
      data: {
        slug,
        title: newTitle,
        description: source.description,
        grade: source.grade,
        durationMin: source.durationMin,
        isPublic: source.isPublic,
        isPublished: false,
        questions: {
          create: source.questions.map((q) => ({
            part: q.part,
            sortOrder: q.sortOrder,
            prompt: q.prompt,
            imageUrl: q.imageUrl,
            optionsJson: (q.optionsJson ?? undefined) as object | undefined,
            correctAnswer: q.correctAnswer,
            explanation: q.explanation,
            explanationImageUrl: q.explanationImageUrl,
            points: q.points,
          })),
        },
      },
      include: {
        questions: { orderBy: [{ part: "asc" }, { sortOrder: "asc" }] },
        _count: { select: { attempts: true } },
      },
    });
    res.status(201).json({ quiz: cloned });
  } catch (err) {
    console.error("POST /admin/quizzes/:id/clone error:", err);
    res.status(500).json({ message: "Không thể nhân bản bộ đề." });
  }
});

adminRouter.delete("/quizzes/:id", async (req, res) => {
  try {
    await prisma.practiceQuiz.delete({ where: { id: req.params.id } });
    res.json({ ok: true });
  } catch (err) {
    console.error("DELETE /admin/quizzes/:id error:", err);
    res.status(500).json({ message: "Không thể xóa đề luyện." });
  }
});

const createQuizQuestionSchema = z.object({
  part: z.nativeEnum(QuizPart),
  prompt: z.string().trim().min(3),
  imageUrl: z.string().trim().optional(),
  optionsJson: z.unknown().optional(),
  correctAnswer: z.string().trim().optional(),
  explanation: z.string().trim().optional(),
  explanationImageUrl: z.string().trim().optional(),
  points: z.number().min(0.1).max(10).default(1),
});

adminRouter.post("/quizzes/:id/questions", async (req, res) => {
  try {
    const parsed = createQuizQuestionSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ message: "Nội dung câu hỏi chưa đầy đủ." });
      return;
    }

    const count = await prisma.quizQuestion.count({
      where: { quizId: req.params.id, part: parsed.data.part },
    });

    const question = await prisma.quizQuestion.create({
      data: {
        quizId: req.params.id,
        part: parsed.data.part,
        sortOrder: count + 1,
        prompt: parsed.data.prompt,
        imageUrl: parsed.data.imageUrl || null,
        optionsJson: (parsed.data.optionsJson ?? undefined) as object | undefined,
        correctAnswer: parsed.data.correctAnswer || null,
        explanation: parsed.data.explanation || null,
        explanationImageUrl: parsed.data.explanationImageUrl || null,
        points: parsed.data.points,
      },
    });

    res.status(201).json({ question });
  } catch (err) {
    console.error("POST /admin/quizzes/:id/questions error:", err);
    res.status(500).json({ message: "Không thể thêm câu hỏi." });
  }
});

adminRouter.patch("/quiz-questions/:id", async (req, res) => {
  try {
    const parsed = createQuizQuestionSchema.partial().safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ message: "Dữ liệu cập nhật câu hỏi không hợp lệ." });
      return;
    }
    const question = await prisma.quizQuestion.update({
      where: { id: String(req.params.id) },
      data: {
        ...(parsed.data.part !== undefined ? { part: parsed.data.part } : {}),
        ...(parsed.data.prompt !== undefined ? { prompt: parsed.data.prompt } : {}),
        ...(parsed.data.imageUrl !== undefined
          ? { imageUrl: parsed.data.imageUrl || null }
          : {}),
        ...(parsed.data.optionsJson !== undefined
          ? { optionsJson: parsed.data.optionsJson as object }
          : {}),
        ...(parsed.data.correctAnswer !== undefined
          ? { correctAnswer: parsed.data.correctAnswer || null }
          : {}),
        ...(parsed.data.explanation !== undefined
          ? { explanation: parsed.data.explanation || null }
          : {}),
        ...(parsed.data.explanationImageUrl !== undefined
          ? { explanationImageUrl: parsed.data.explanationImageUrl || null }
          : {}),
        ...(parsed.data.points !== undefined ? { points: parsed.data.points } : {}),
      },
    });
    res.json({ question });
  } catch (err) {
    console.error("PATCH /admin/quiz-questions/:id error:", err);
    res.status(500).json({ message: "Không thể cập nhật câu hỏi." });
  }
});

adminRouter.patch("/quizzes/:quizId/questions/reorder", async (req, res) => {
  try {
    const parsed = reorderSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ message: "Danh sách thứ tự câu hỏi không hợp lệ." });
      return;
    }
    await prisma.$transaction(
      parsed.data.orderedIds.map((id, index) =>
        prisma.quizQuestion.updateMany({
          where: { id, quizId: String(req.params.quizId) },
          data: { sortOrder: index + 1 },
        }),
      ),
    );
    res.json({ ok: true });
  } catch (err) {
    console.error("PATCH /admin/quizzes/:quizId/questions/reorder error:", err);
    res.status(500).json({ message: "Không thể sắp xếp lại thứ tự câu hỏi." });
  }
});

adminRouter.delete("/quiz-questions/:id", async (req, res) => {
  try {
    await prisma.quizQuestion.delete({ where: { id: req.params.id } });
    res.json({ ok: true });
  } catch (err) {
    console.error("DELETE /admin/quiz-questions/:id error:", err);
    res.status(500).json({ message: "Không thể xóa câu hỏi." });
  }
});

/* =========================================================
   8. QUẢN LÝ CẢM NHẬN HỌC VIÊN TRANG CHỦ (TESTIMONIAL CRUD)
   ========================================================= */
adminRouter.get("/testimonials", async (_req, res) => {
  try {
    const testimonials = await prisma.testimonial.findMany({
      orderBy: [{ isFeatured: "desc" }, { sortOrder: "asc" }, { createdAt: "desc" }],
    });
    res.json({ testimonials });
  } catch (err) {
    console.error("GET /admin/testimonials error:", err);
    res.status(500).json({ message: "Không thể tải danh sách cảm nhận học viên." });
  }
});

const testimonialSchema = z.object({
  studentName: z.string().trim().min(2).max(100),
  cohortLabel: z.string().trim().min(2).max(80),
  scoreBadge: z.string().trim().max(40).optional(),
  oneWordTag: z.string().trim().max(40).optional(),
  content: z.string().trim().min(5).max(1500),
  isFeatured: z.boolean().default(true),
  isPublished: z.boolean().default(true),
});

adminRouter.post("/testimonials", requireAdminRoleOnly, async (req, res) => {
  try {
    const parsed = testimonialSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ message: "Vui lòng nhập đầy đủ Tên học sinh, Khóa và Nội dung cảm nhận." });
      return;
    }
    const count = await prisma.testimonial.count();
    const testimonial = await prisma.testimonial.create({
      data: {
        ...parsed.data,
        scoreBadge: parsed.data.scoreBadge || null,
        oneWordTag: parsed.data.oneWordTag || null,
        sortOrder: count + 1,
      },
    });
    res.status(201).json({ testimonial });
  } catch (err) {
    console.error("POST /admin/testimonials error:", err);
    res.status(500).json({ message: "Không thể thêm cảm nhận học viên." });
  }
});

adminRouter.patch("/testimonials/:id", requireAdminRoleOnly, async (req, res) => {
  try {
    const parsed = testimonialSchema.partial().safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ message: "Dữ liệu cập nhật cảm nhận không hợp lệ." });
      return;
    }
    const testimonial = await prisma.testimonial.update({
      where: { id: String(req.params.id) },
      data: parsed.data,
    });
    res.json({ testimonial });
  } catch (err) {
    console.error("PATCH /admin/testimonials/:id error:", err);
    res.status(500).json({ message: "Không thể cập nhật cảm nhận." });
  }
});

adminRouter.delete("/testimonials/:id", requireAdminRoleOnly, async (req, res) => {
  try {
    await prisma.testimonial.delete({ where: { id: String(req.params.id) } });
    res.json({ ok: true });
  } catch (err) {
    console.error("DELETE /admin/testimonials/:id error:", err);
    res.status(500).json({ message: "Không thể xóa cảm nhận." });
  }
});
