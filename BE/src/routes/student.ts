import { Router } from "express";
import { z } from "zod";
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
    const isAdmin = authUser.role === "ADMIN";

    const enrolledCourses = [];
    const expiredCourses = [];
    const lockedCourses = [];

    for (const c of allCourses) {
      if (isAdmin) {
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
    if (authUser.role !== "ADMIN") {
      const enrollment = await prisma.enrollment.findUnique({
        where: {
          userId_courseId: {
            userId: authUser.id,
            courseId: course.id,
          },
        },
      });

      if (!enrollment) {
        res.status(403).json({
          code: "NOT_ENROLLED",
          message:
            "Tài khoản của em chưa được mở quyền khóa học này. Vui lòng nhắn Zalo Cô Thảo (0778 666 762) nhé!",
        });
        return;
      }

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
    for (const row of progressRows) {
      if (row.personalNote) {
        personalNotesMap[row.lessonId] = row.personalNote;
      }
    }

    const chaptersWithEmbed = course.chapters.map((ch) => ({
      ...ch,
      lessons: ch.lessons.map((lesson) => ({
        id: lesson.id,
        title: lesson.title,
        description: lesson.description,
        keyFormulas: lesson.keyFormulas,
        durationSec: lesson.durationSec,
        durationLabel: lesson.durationLabel || "40:00",
        bunnyVideoId: lesson.bunnyVideoId,
        embedUrl: buildBunnyEmbedUrl(lesson),
        attachmentUrl: lesson.attachmentUrl,
        attachmentName: lesson.attachmentName,
      })),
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
        expiresAt,
        daysRemaining,
        chapters: chaptersWithEmbed,
      },
      completedLessonIds,
      personalNotesMap,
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
  "/upload-question-image",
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
