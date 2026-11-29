import { Router } from "express";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { GradeLevel } from "@prisma/client";
import { prisma } from "../lib/prisma";
import { requireAuth } from "../lib/auth";
import { buildBunnyEmbedUrl } from "../lib/bunny";
import { persistUploadedFile, uploadImageOnlyMiddleware } from "../lib/upload";
import { notifyTelegram } from "../lib/telegram";

export const studentRouter = Router();

// Tất cả API học tập đều yêu cầu Auth + kiểm tra Single Session & Device Binding
studentRouter.use(requireAuth);

/**
 * GET /api/student/courses
 * Trả về khóa học đang hoạt động (kèm hạn học phí), khóa học đã hết hạn, khóa chưa mở,
 * thông tin VietQR gia hạn, lịch sử điểm luyện đề và phiếu báo cáo phụ huynh gần nhất.
 */
studentRouter.get("/courses", async (req, res) => {
  try {
    const authUser = req.authUser!;
    const now = Date.now();

    const [allCourses, enrollments, progressRows, siteConfig, quizAttempts, reports] =
      await Promise.all([
        prisma.course.findMany({
          where: { isPublished: true },
          orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
          include: {
            chapters: {
              orderBy: { sortOrder: "asc" },
              include: {
                lessons: {
                  where: { isPublished: true },
                  orderBy: { sortOrder: "asc" },
                  select: {
                    id: true,
                    title: true,
                    durationLabel: true,
                    durationSec: true,
                    isFreePreview: true,
                  },
                },
              },
            },
          },
        }),
        prisma.enrollment.findMany({
          where: { userId: authUser.id },
          select: { courseId: true, expiresAt: true },
        }),
        prisma.lessonProgress.findMany({
          where: { userId: authUser.id, isCompleted: true },
          select: { lessonId: true },
        }),
        prisma.siteConfig.findUnique({ where: { id: "default" } }),
        prisma.quizAttempt.findMany({
          where: { userId: authUser.id },
          orderBy: { submittedAt: "desc" },
          take: 10,
          include: {
            quiz: { select: { title: true, slug: true, grade: true } },
          },
        }),
        prisma.parentReport.findMany({
          where: { userId: authUser.id },
          orderBy: { createdAt: "desc" },
          take: 5,
          select: {
            id: true,
            shareToken: true,
            monthLabel: true,
            createdAt: true,
          },
        }),
      ]);

    const enrollmentMap = new Map(
      enrollments.map((e) => [e.courseId, e.expiresAt]),
    );
    const isStaff =
      authUser.role === "ADMIN" || authUser.role === "TEACHER_ASSISTANT";

    const enrolledCourses = [];
    const expiredCourses = [];
    const lockedCourses = [];

    for (const c of allCourses) {
      if (isStaff) {
        enrolledCourses.push({
          ...c,
          expiresAt: null,
          daysRemaining: null,
        });
        continue;
      }

      if (!enrollmentMap.has(c.id)) {
        lockedCourses.push(c);
        continue;
      }

      const expiresAt = enrollmentMap.get(c.id) ?? null;
      if (expiresAt && expiresAt.getTime() < now) {
        expiredCourses.push({
          ...c,
          expiresAt,
          daysRemaining: 0,
        });
      } else {
        const daysRemaining = expiresAt
          ? Math.max(
              0,
              Math.ceil((expiresAt.getTime() - now) / (24 * 60 * 60 * 1000)),
            )
          : null;
        enrolledCourses.push({
          ...c,
          expiresAt,
          daysRemaining,
        });
      }
    }

    res.json({
      enrolledCourses,
      expiredCourses,
      lockedCourses,
      completedLessonIds: progressRows.map((p) => p.lessonId),
      vietQrConfig: {
        bankBin: siteConfig?.bankBin || "970422",
        bankName: siteConfig?.bankName || "MB Bank",
        bankAccountNo: siteConfig?.bankAccountNo || "",
        bankAccountName: siteConfig?.bankAccountName || "HUYNH THI THU THAO",
        tuitionNote: siteConfig?.tuitionNote || "HP 2TChem",
        hotlineDisplay: siteConfig?.hotlineDisplay || "0778 666 762",
        zaloUrl: siteConfig?.zaloUrl || "https://zalo.me/0778666762",
      },
      quizHistory: quizAttempts.map((a) => ({
        id: a.id,
        quizTitle: a.quiz.title,
        quizSlug: a.quiz.slug,
        score: a.score,
        maxScore: a.maxScore,
        submittedAt: a.submittedAt,
      })),
      parentReports: reports,
    });
  } catch (err) {
    console.error("GET /student/courses error:", err);
    res.status(500).json({ message: "Không thể tải danh sách khóa học." });
  }
});

/**
 * GET /api/student/courses/:slug
 * Kiểm tra quyền học + hạn học phí (trả mã ENROLLMENT_EXPIRED + VietQR nếu hết hạn).
 */
studentRouter.get("/courses/:slug", async (req, res) => {
  try {
    const authUser = req.authUser!;
    const { slug } = req.params;

    const [course, siteConfig] = await Promise.all([
      prisma.course.findUnique({
        where: { slug },
        include: {
          chapters: {
            orderBy: { sortOrder: "asc" },
            include: {
              lessons: {
                where: { isPublished: true },
                orderBy: { sortOrder: "asc" },
              },
            },
          },
        },
      }),
      prisma.siteConfig.findUnique({ where: { id: "default" } }),
    ]);

    if (!course) {
      res.status(404).json({ message: "Không tìm thấy khóa học." });
      return;
    }

    let expiresAt: Date | null = null;
    let isPreviewOnly = false;
    const isStaff =
      authUser.role === "ADMIN" || authUser.role === "TEACHER_ASSISTANT";

    const hasFreePreviewLessons = course.chapters.some((ch) =>
      ch.lessons.some((l) => l.isFreePreview),
    );

    if (!isStaff) {
      const enrollment = await prisma.enrollment.findUnique({
        where: {
          userId_courseId: {
            userId: authUser.id,
            courseId: course.id,
          },
        },
      });

      if (!enrollment) {
        if (hasFreePreviewLessons) {
          isPreviewOnly = true;
        } else {
          res.status(403).json({
            code: "NOT_ENROLLED",
            message:
              "Tài khoản của em chưa được mở quyền khóa học này. Em có thể mở khóa nhanh bằng VietQR tại Cổng học tập hoặc nhắn Zalo Cô Thảo (0778 666 762) nhé!",
          });
          return;
        }
      } else {
        expiresAt = enrollment.expiresAt;
        if (expiresAt && expiresAt.getTime() < Date.now()) {
          res.status(403).json({
            code: "ENROLLMENT_EXPIRED",
            message: `Khóa học "${course.title}" đã hết hạn học phí. Em gia hạn qua mã VietQR bên dưới hoặc nhắn Zalo Cô Thảo để mở lại ngay nhé!`,
            courseTitle: course.title,
            expiresAt,
            vietQrConfig: {
              bankBin: siteConfig?.bankBin || "970422",
              bankName: siteConfig?.bankName || "MB Bank",
              bankAccountNo: siteConfig?.bankAccountNo || "",
              bankAccountName: siteConfig?.bankAccountName || "HUYNH THI THU THAO",
              tuitionNote: siteConfig?.tuitionNote || "HP 2TChem",
              hotlineDisplay: siteConfig?.hotlineDisplay || "0778 666 762",
              zaloUrl: siteConfig?.zaloUrl || "https://zalo.me/0778666762",
            },
          });
          return;
        }
      }
    }

    const lessonIds = course.chapters.flatMap((ch) =>
      ch.lessons.map((l) => l.id),
    );

    const progressRows = await prisma.lessonProgress.findMany({
      where: {
        userId: authUser.id,
        lessonId: { in: lessonIds },
      },
    });

    const completedLessonIds = progressRows
      .filter((p) => p.isCompleted)
      .map((p) => p.lessonId);

    const personalNotesMap: Record<string, string> = {};
    const watchedSecMap: Record<string, number> = {};
    for (const row of progressRows) {
      if (row.personalNote) {
        personalNotesMap[row.lessonId] = row.personalNote;
      }
      if (row.watchedSec > 0) {
        watchedSecMap[row.lessonId] = row.watchedSec;
      }
    }

    const chaptersWithEmbed = course.chapters.map((ch) => ({
      ...ch,
      lessons: ch.lessons.map((lesson) => {
        const locked = isPreviewOnly && !lesson.isFreePreview;
        return {
          id: lesson.id,
          title: lesson.title,
          description: lesson.description,
          keyFormulas: locked ? [] : lesson.keyFormulas,
          durationSec: lesson.durationSec,
          durationLabel: lesson.durationLabel || "40:00",
          bunnyVideoId: locked ? null : lesson.bunnyVideoId,
          embedUrl: locked ? null : buildBunnyEmbedUrl(lesson),
          attachmentUrl: locked ? null : lesson.attachmentUrl,
          attachmentName: locked ? null : lesson.attachmentName,
          isFreePreview: lesson.isFreePreview,
          isLocked: locked,
        };
      }),
    }));

    const daysRemaining = expiresAt
      ? Math.max(
          0,
          Math.ceil((expiresAt.getTime() - Date.now()) / (24 * 60 * 60 * 1000)),
        )
      : null;

    res.json({
      course: {
        id: course.id,
        slug: course.slug,
        title: course.title,
        grade: course.grade,
        cohortTag: course.cohortTag,
        schedule: course.schedule,
        price: course.price,
        expiresAt,
        daysRemaining,
        isPreviewOnly,
        chapters: chaptersWithEmbed,
      },
      completedLessonIds,
      personalNotesMap,
      watchedSecMap,
      watermark: {
        fullName: authUser.fullName,
        phone: authUser.phone || "",
        username: authUser.username,
      },
    });
  } catch (err) {
    console.error("GET /student/courses/:slug error:", err);
    res.status(500).json({ message: "Không thể tải nội dung khóa học." });
  }
});

const progressSchema = z.object({
  isCompleted: z.boolean().optional(),
  watchedSec: z.number().int().min(0).optional(),
  personalNote: z.string().max(4000).optional(),
});

/**
 * POST /api/student/lessons/:lessonId/progress
 */
studentRouter.post("/lessons/:lessonId/progress", async (req, res) => {
  try {
    const authUser = req.authUser!;
    const { lessonId } = req.params;
    const parsed = progressSchema.safeParse(req.body);

    if (!parsed.success) {
      res.status(400).json({ message: "Dữ liệu tiến độ không hợp lệ." });
      return;
    }

    const record = await prisma.lessonProgress.upsert({
      where: {
        userId_lessonId: {
          userId: authUser.id,
          lessonId,
        },
      },
      create: {
        userId: authUser.id,
        lessonId,
        isCompleted: parsed.data.isCompleted ?? false,
        watchedSec: parsed.data.watchedSec ?? 0,
        personalNote: parsed.data.personalNote,
        lastWatchedAt: new Date(),
      },
      update: {
        ...(parsed.data.isCompleted !== undefined
          ? { isCompleted: parsed.data.isCompleted }
          : {}),
        ...(parsed.data.watchedSec !== undefined
          ? { watchedSec: parsed.data.watchedSec }
          : {}),
        ...(parsed.data.personalNote !== undefined
          ? { personalNote: parsed.data.personalNote }
          : {}),
        lastWatchedAt: new Date(),
      },
    });

    res.json({ progress: record });
  } catch (err) {
    console.error("POST /student/lessons/:lessonId/progress error:", err);
    res.status(500).json({ message: "Không thể lưu tiến độ bài học." });
  }
});

/* =========================================================
   GÓC HỎI BÀI & CHỮA BÀI TẬP NGAY DƯỚI VIDEO (KÈM ẢNH CHỤP VỞ)
   ========================================================= */

studentRouter.post(
  ["/upload-question-image", "/upload"],
  uploadImageOnlyMiddleware.single("file"),
  async (req, res) => {
    try {
      if (!req.file) {
        res
          .status(400)
          .json({ message: "Vui lòng chọn ảnh chụp bài tập (JPG/PNG)." });
        return;
      }
      const saved = await persistUploadedFile(req.file, "qa");
      res.status(201).json({
        url: saved.url,
        originalName: saved.originalName,
      });
    } catch (err) {
      console.error("POST /student/upload-question-image error:", err);
      res.status(500).json({
        message:
          err instanceof Error ? err.message : "Không thể tải ảnh chụp vở.",
      });
    }
  },
);

studentRouter.get("/lessons/:lessonId/questions", async (req, res) => {
  try {
    const questions = await prisma.lessonQuestion.findMany({
      where: { lessonId: req.params.lessonId },
      orderBy: { createdAt: "desc" },
      include: {
        user: {
          select: {
            id: true,
            fullName: true,
            gradeLabel: true,
          },
        },
      },
    });

    res.json({ questions });
  } catch (err) {
    console.error("GET /student/lessons/:lessonId/questions error:", err);
    res.status(500).json({ message: "Không thể tải danh sách hỏi bài." });
  }
});

const questionSchema = z.object({
  content: z.string().trim().min(3, "Vui lòng nhập nội dung câu hỏi.").max(2000),
  videoTimestamp: z.string().trim().max(24).optional(),
  imageUrl: z.string().trim().optional(),
});

studentRouter.post("/lessons/:lessonId/questions", async (req, res) => {
  try {
    const authUser = req.authUser!;
    const parsed = questionSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({
        message: parsed.error.issues[0]?.message || "Nội dung hỏi bài chưa hợp lệ.",
      });
      return;
    }

    const lesson = await prisma.lesson.findUnique({
      where: { id: req.params.lessonId },
      select: { id: true, title: true },
    });
    if (!lesson) {
      res.status(404).json({ message: "Không tìm thấy bài giảng." });
      return;
    }

    const created = await prisma.lessonQuestion.create({
      data: {
        lessonId: lesson.id,
        userId: authUser.id,
        content: parsed.data.content,
        videoTimestamp: parsed.data.videoTimestamp || null,
        imageUrl: parsed.data.imageUrl || null,
      },
      include: {
        user: {
          select: { id: true, fullName: true, gradeLabel: true },
        },
      },
    });

    void notifyTelegram(
      [
        "🙋 <b>HỌC SINH HỎI BÀI DƯỚI VIDEO – 2T CHEM CLASS</b>",
        `👤 <b>Học sinh:</b> ${authUser.fullName} (${authUser.gradeLabel || authUser.username})`,
        `🎬 <b>Bài giảng:</b> ${lesson.title}${created.videoTimestamp ? ` (Phút ${created.videoTimestamp})` : ""}`,
        `❓ <b>Câu hỏi:</b> ${created.content}`,
      ].join("\n"),
    );

    res.status(201).json({ question: created });
  } catch (err) {
    console.error("POST /student/lessons/:lessonId/questions error:", err);
    res.status(500).json({ message: "Không thể gửi câu hỏi lúc này." });
  }
});

/* =========================================================
   HỒ SƠ CÁ NHÂN HỌC VIÊN (/ho-so) + ĐỔI MẬT KHẨU + TỰ RESET THIẾT BỊ
   ========================================================= */
const SELF_RESET_COOLDOWN_MS = 30 * 24 * 60 * 60 * 1000;

studentRouter.get("/profile", async (req, res) => {
  try {
    const authUser = req.authUser!;
    const [user, completedLessonsCount, quizAttempts, recentOrders] =
      await Promise.all([
        prisma.user.findUnique({
          where: { id: authUser.id },
          include: {
            devices: { orderBy: { lastActiveAt: "desc" } },
            enrollments: {
              orderBy: { enrolledAt: "desc" },
              include: {
                course: {
                  select: { id: true, slug: true, title: true, grade: true },
                },
              },
            },
          },
        }),
        prisma.lessonProgress.count({
          where: { userId: authUser.id, isCompleted: true },
        }),
        prisma.quizAttempt.findMany({
          where: { userId: authUser.id },
          orderBy: { submittedAt: "desc" },
          take: 10,
          include: { quiz: { select: { title: true, slug: true } } },
        }),
        prisma.paymentOrder.findMany({
          where: { userId: authUser.id },
          orderBy: { createdAt: "desc" },
          take: 15,
          include: { course: { select: { title: true, slug: true } } },
        }),
      ]);

    if (!user) {
      res.status(404).json({ message: "Không tìm thấy hồ sơ học viên." });
      return;
    }

    const canSelfReset =
      !user.lastSelfDeviceResetAt ||
      Date.now() - user.lastSelfDeviceResetAt.getTime() >= SELF_RESET_COOLDOWN_MS;
    const nextResetDays = user.lastSelfDeviceResetAt
      ? Math.max(
          0,
          Math.ceil(
            (user.lastSelfDeviceResetAt.getTime() +
              SELF_RESET_COOLDOWN_MS -
              Date.now()) /
              (24 * 60 * 60 * 1000),
          ),
        )
      : 0;

    const avgScore =
      quizAttempts.length > 0
        ? Math.round(
            (quizAttempts.reduce((acc, q) => acc + q.score, 0) /
              quizAttempts.length) *
              100,
          ) / 100
        : null;

    res.json({
      profile: {
        id: user.id,
        username: user.username,
        email: user.email || "",
        fullName: user.fullName,
        phone: user.phone || "",
        schoolName: user.schoolName || "",
        parentName: user.parentName || "",
        parentPhone: user.parentPhone || "",
        targetGoal: user.targetGoal || "",
        grade: user.grade || "GRADE_12",
        gradeLabel: user.gradeLabel || "",
        role: user.role,
        maxDevices: user.maxDevices,
        currentDeviceId: authUser.deviceId,
        canSelfReset,
        nextResetDays,
        lastSelfDeviceResetAt: user.lastSelfDeviceResetAt,
        createdAt: user.createdAt,
        devices: user.devices,
        enrollments: user.enrollments.map((e) => ({
          id: e.id,
          courseId: e.courseId,
          courseSlug: e.course.slug,
          courseTitle: e.course.title,
          enrolledAt: e.enrolledAt,
          expiresAt: e.expiresAt,
        })),
        stats: {
          completedLessonsCount,
          quizAttemptsCount: quizAttempts.length,
          averageQuizScore: avgScore,
        },
        recentQuizAttempts: quizAttempts.map((a) => ({
          id: a.id,
          quizTitle: a.quiz.title,
          quizSlug: a.quiz.slug,
          score: a.score,
          maxScore: a.maxScore,
          durationSec: a.durationSec,
          submittedAt: a.submittedAt,
        })),
        recentOrders: recentOrders.map((o) => ({
          id: o.id,
          orderCode: o.orderCode,
          courseTitle: o.course.title,
          amount: o.amount,
          durationDays: o.durationDays,
          status: o.status,
          paidAt: o.paidAt,
          createdAt: o.createdAt,
        })),
      },
    });
  } catch (err) {
    console.error("GET /student/profile error:", err);
    res.status(500).json({ message: "Không thể tải thông tin cá nhân." });
  }
});

const updateProfileSchema = z.object({
  fullName: z.string().trim().min(2).max(100),
  email: z.string().trim().email("Email chưa hợp lệ.").or(z.literal("")).optional(),
  phone: z.string().trim().max(24).optional(),
  schoolName: z.string().trim().max(120).optional(),
  parentName: z.string().trim().max(100).optional(),
  parentPhone: z.string().trim().max(24).optional(),
  targetGoal: z.string().trim().max(120).optional(),
  grade: z.nativeEnum(GradeLevel).optional(),
  gradeLabel: z.string().trim().max(48).optional(),
});

studentRouter.patch("/profile", async (req, res) => {
  try {
    const authUser = req.authUser!;
    const parsed = updateProfileSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({
        message:
          parsed.error.issues[0]?.message || "Thông tin hồ sơ chưa hợp lệ.",
      });
      return;
    }

    const cleanEmail = parsed.data.email?.trim()
      ? parsed.data.email.trim().toLowerCase()
      : null;

    if (cleanEmail) {
      const dup = await prisma.user.findFirst({
        where: { email: cleanEmail, id: { not: authUser.id } },
        select: { id: true },
      });
      if (dup) {
        res.status(409).json({
          message: "Email này đã được sử dụng bởi một tài khoản khác.",
        });
        return;
      }
    }

    const updated = await prisma.user.update({
      where: { id: authUser.id },
      data: {
        fullName: parsed.data.fullName,
        email: cleanEmail,
        phone: parsed.data.phone?.trim() || null,
        schoolName: parsed.data.schoolName?.trim() || null,
        parentName: parsed.data.parentName?.trim() || null,
        parentPhone: parsed.data.parentPhone?.trim() || null,
        targetGoal: parsed.data.targetGoal?.trim() || null,
        grade: parsed.data.grade,
        gradeLabel: parsed.data.gradeLabel?.trim() || undefined,
      },
      select: {
        id: true,
        username: true,
        email: true,
        fullName: true,
        phone: true,
        schoolName: true,
        parentName: true,
        parentPhone: true,
        targetGoal: true,
        grade: true,
        gradeLabel: true,
      },
    });

    res.json({
      ok: true,
      profile: updated,
      message: "Đã cập nhật hồ sơ cá nhân thành công!",
    });
  } catch (err) {
    console.error("PATCH /student/profile error:", err);
    res.status(500).json({ message: "Không thể cập nhật thông tin cá nhân." });
  }
});

const changePasswordSchema = z.object({
  currentPassword: z.string().min(1),
  newPassword: z.string().min(6, "Mật khẩu mới tối thiểu 6 ký tự.").max(64),
});

studentRouter.post("/change-password", async (req, res) => {
  try {
    const authUser = req.authUser!;
    const parsed = changePasswordSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({
        message:
          parsed.error.issues[0]?.message || "Vui lòng nhập đầy đủ mật khẩu.",
      });
      return;
    }

    const user = await prisma.user.findUnique({ where: { id: authUser.id } });
    if (!user) {
      res.status(404).json({ message: "Không tìm thấy tài khoản." });
      return;
    }

    const ok = await bcrypt.compare(
      parsed.data.currentPassword,
      user.passwordHash,
    );
    if (!ok) {
      res.status(400).json({ message: "Mật khẩu hiện tại chưa chính xác." });
      return;
    }

    const passwordHash = await bcrypt.hash(parsed.data.newPassword, 10);
    await prisma.user.update({
      where: { id: user.id },
      data: { passwordHash },
    });

    res.json({ ok: true, message: "Đã đổi mật khẩu thành công!" });
  } catch (err) {
    console.error("POST /student/change-password error:", err);
    res.status(500).json({ message: "Không thể đổi mật khẩu." });
  }
});

studentRouter.post("/self-reset-devices", async (req, res) => {
  try {
    const authUser = req.authUser!;
    const user = await prisma.user.findUnique({ where: { id: authUser.id } });
    if (!user) {
      res.status(404).json({ message: "Không tìm thấy tài khoản." });
      return;
    }

    if (
      user.lastSelfDeviceResetAt &&
      Date.now() - user.lastSelfDeviceResetAt.getTime() < SELF_RESET_COOLDOWN_MS
    ) {
      const daysLeft = Math.ceil(
        (user.lastSelfDeviceResetAt.getTime() +
          SELF_RESET_COOLDOWN_MS -
          Date.now()) /
          (24 * 60 * 60 * 1000),
      );
      res.status(429).json({
        message: `Em vừa dùng quyền tự làm mới thiết bị gần đây. Còn ${daysLeft} ngày nữa mới tự reset tiếp được nhé!`,
      });
      return;
    }

    // Xóa các thiết bị cũ khác, chỉ giữ lại thiết bị hiện tại đang dùng
    await prisma.$transaction([
      prisma.userDevice.deleteMany({
        where: { userId: user.id, deviceId: { not: authUser.deviceId } },
      }),
      prisma.user.update({
        where: { id: user.id },
        data: { lastSelfDeviceResetAt: new Date() },
      }),
    ]);

    const remainingDevices = await prisma.userDevice.findMany({
      where: { userId: user.id },
    });

    res.json({
      ok: true,
      devices: remainingDevices,
      message:
        "Đã gỡ toàn bộ thiết bị cũ và chỉ giữ lại máy hiện tại (có thể tự làm mới lại sau 30 ngày).",
    });
  } catch (err) {
    console.error("POST /student/self-reset-devices error:", err);
    res.status(500).json({ message: "Không thể làm mới thiết bị." });
  }
});

/* =========================================================
   CHUÔNG THÔNG BÁO CHO HỌC SINH
   ========================================================= */
studentRouter.get("/notifications", async (req, res) => {
  try {
    const notifications = await prisma.studentNotification.findMany({
      where: { userId: req.authUser!.id },
      orderBy: { createdAt: "desc" },
      take: 30,
    });
    const unreadCount = notifications.filter((n) => !n.isRead).length;
    res.json({ notifications, unreadCount });
  } catch (err) {
    console.error("GET /student/notifications error:", err);
    res.status(500).json({ message: "Không thể tải thông báo." });
  }
});

studentRouter.patch("/notifications/read-all", async (req, res) => {
  try {
    await prisma.studentNotification.updateMany({
      where: { userId: req.authUser!.id, isRead: false },
      data: { isRead: true },
    });
    res.json({ ok: true });
  } catch (err) {
    console.error("PATCH /student/notifications/read-all error:", err);
    res.status(500).json({ message: "Không thể đánh dấu đã đọc." });
  }
});

studentRouter.patch("/notifications/:id/read", async (req, res) => {
  try {
    await prisma.studentNotification.updateMany({
      where: { id: req.params.id, userId: req.authUser!.id },
      data: { isRead: true },
    });
    res.json({ ok: true });
  } catch (err) {
    console.error("PATCH /student/notifications/:id/read error:", err);
    res.status(500).json({ message: "Không thể cập nhật thông báo." });
  }
});
