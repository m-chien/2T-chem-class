import { Router } from "express";
import { z } from "zod";
import { GradeLevel } from "@prisma/client";
import { prisma } from "../lib/prisma";
import { notifyTelegram } from "../lib/telegram";

export const publicRouter = Router();

/**
 * GET /api/public/landing
 * Trả về cấu hình năm học, ảnh đại diện/banner/poster động, khóa học, kho đề tiêu biểu & feedback thật.
 */
publicRouter.get("/landing", async (_req, res) => {
  try {
    const [siteConfig, posters, courses, exams, testimonials] =
      await Promise.all([
        prisma.siteConfig.findUnique({ where: { id: "default" } }),
        prisma.mediaPoster.findMany({
          where: { isPublished: true },
          orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }],
        }),
        prisma.course.findMany({
          where: { isPublished: true },
          orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
        }),
        prisma.examDocument.findMany({
          where: { isPublished: true },
          orderBy: [{ isFeatured: "desc" }, { sortOrder: "asc" }],
        }),
        prisma.testimonial.findMany({
          where: { isPublished: true },
          orderBy: [{ isFeatured: "desc" }, { sortOrder: "asc" }],
        }),
      ]);

    res.json({
      siteConfig,
      posters,
      courses,
      exams,
      testimonials,
    });
  } catch (err) {
    console.error("GET /public/landing error:", err);
    res.status(500).json({ message: "Không thể tải dữ liệu trang chủ." });
  }
});

/**
 * GET /api/public/exams
 */
publicRouter.get("/exams", async (req, res) => {
  try {
    const gradeParam = typeof req.query.grade === "string" ? req.query.grade : "";
    const q = typeof req.query.q === "string" ? req.query.q.trim() : "";

    const validGrades = new Set<string>(Object.values(GradeLevel));
    const gradeFilter = validGrades.has(gradeParam)
      ? (gradeParam as GradeLevel)
      : undefined;

    const exams = await prisma.examDocument.findMany({
      where: {
        isPublished: true,
        ...(gradeFilter ? { grade: gradeFilter } : {}),
        ...(q
          ? {
              OR: [
                { title: { contains: q, mode: "insensitive" } },
                { code: { contains: q, mode: "insensitive" } },
                { description: { contains: q, mode: "insensitive" } },
              ],
            }
          : {}),
      },
      orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }],
    });

    res.json({ exams });
  } catch (err) {
    console.error("GET /public/exams error:", err);
    res.status(500).json({ message: "Không thể tải kho đề ôn tập." });
  }
});

/**
 * POST /api/public/exams/:id/download
 * Ghi nhận lượt xem / tải đề ôn tập PDF miễn phí.
 */
publicRouter.post("/exams/:id/download", async (req, res) => {
  try {
    const updated = await prisma.examDocument.update({
      where: { id: String(req.params.id) },
      data: { downloadCount: { increment: 1 } },
      select: { id: true, downloadCount: true },
    });
    res.json({ ok: true, downloadCount: updated.downloadCount });
  } catch {
    res.status(404).json({ ok: false, message: "Không tìm thấy đề thi." });
  }
});

const trialSchema = z.object({
  studentName: z.string().trim().min(2, "Vui lòng nhập họ tên."),
  phoneOrZalo: z.string().trim().min(8, "Vui lòng nhập số điện thoại / Zalo."),
  courseInterest: z.string().trim().optional(),
  note: z.string().trim().max(1000).optional(),
});

/**
 * POST /api/public/trial-registrations
 * Lưu lời nhắn tư vấn / đăng ký học thử vào PostgreSQL để Cô Thảo xem trong /admin.
 */
publicRouter.post("/trial-registrations", async (req, res) => {
  try {
    const parsed = trialSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({
        message: parsed.error.issues[0]?.message || "Dữ liệu chưa hợp lệ.",
      });
      return;
    }

    const created = await prisma.trialRegistration.create({
      data: {
        studentName: parsed.data.studentName,
        phoneOrZalo: parsed.data.phoneOrZalo,
        courseInterest: parsed.data.courseInterest,
        note: parsed.data.note,
      },
    });

    // Bắn thông báo Telegram tức thì cho Cô Thảo (nếu đã cấu hình TELEGRAM_BOT_TOKEN)
    void notifyTelegram(
      [
        "📩 <b>HỌC SINH / PHỤ HUYNH MỚI NHẮN TƯ VẤN – 2T CHEM CLASS</b>",
        `👤 <b>Họ tên:</b> ${created.studentName}`,
        `📞 <b>SĐT / Zalo:</b> ${created.phoneOrZalo}`,
        created.courseInterest
          ? `📚 <b>Lớp quan tâm:</b> ${created.courseInterest}`
          : "",
        created.note ? `💬 <b>Lời nhắn:</b> ${created.note}` : "",
      ]
        .filter(Boolean)
        .join("\n"),
    );

    res.status(201).json({ registration: created });
  } catch (err) {
    console.error("POST /public/trial-registrations error:", err);
    res.status(500).json({ message: "Không thể lưu đăng ký học thử." });
  }
});

/**
 * GET /api/public/reports/:token
 * Xem Phiếu báo cáo học tập cho Phụ huynh qua link riêng tư (không cần đăng nhập).
 */
publicRouter.get("/reports/:token", async (req, res) => {
  try {
    const [report, siteConfig] = await Promise.all([
      prisma.parentReport.findUnique({
        where: { shareToken: req.params.token },
        include: {
          user: {
            select: {
              fullName: true,
              gradeLabel: true,
              phone: true,
              username: true,
            },
          },
        },
      }),
      prisma.siteConfig.findUnique({ where: { id: "default" } }),
    ]);

    if (!report) {
      res.status(404).json({
        message: "Không tìm thấy phiếu báo cáo học tập hoặc đường dẫn không hợp lệ.",
      });
      return;
    }

    const rawSnap = (report.snapshotJson || {}) as Record<string, unknown>;
    let monthlyTrend = Array.isArray(rawSnap.monthlyTrend)
      ? rawSnap.monthlyTrend
      : null;

    if (!monthlyTrend) {
      // Tính biểu đồ tiến bộ theo tháng từ lịch sử QuizAttempt cho các phiếu cũ chưa có monthlyTrend
      const allAttempts = await prisma.quizAttempt.findMany({
        where: { userId: report.userId },
        orderBy: { submittedAt: "asc" },
        select: { score: true, submittedAt: true },
        take: 100,
      });
      const byMonth = new Map<string, { sum: number; count: number }>();
      for (const a of allAttempts) {
        const d = a.submittedAt;
        const label = `T${d.getMonth() + 1}/${String(d.getFullYear()).slice(-2)}`;
        const entry = byMonth.get(label) || { sum: 0, count: 0 };
        entry.sum += a.score;
        entry.count += 1;
        byMonth.set(label, entry);
      }
      monthlyTrend = Array.from(byMonth.entries())
        .slice(-6)
        .map(([month, v]) => ({
          month,
          avgScore: Math.round((v.sum / v.count) * 100) / 100,
          attempts: v.count,
        }));
    }

    res.json({
      report: {
        id: report.id,
        shareToken: report.shareToken,
        monthLabel: report.monthLabel,
        teacherComment: report.teacherComment,
        attendanceNote: report.attendanceNote,
        targetGoal: report.targetGoal,
        snapshot: {
          ...rawSnap,
          monthlyTrend,
        },
        createdAt: report.createdAt,
        student: report.user,
      },
      teacher: {
        name: siteConfig?.teacherName || "Cô Huỳnh Thị Thu Thảo",
        avatarUrl: siteConfig?.teacherAvatarUrl || "/images/co-thao-avatar.jpg",
        hotlineDisplay: siteConfig?.hotlineDisplay || "0778 666 762",
        zaloUrl: siteConfig?.zaloUrl || "https://zalo.me/0778666762",
        address: siteConfig?.address || "391/40 Trần Cao Vân, Thanh Khê, Đà Nẵng",
        academicYear: siteConfig?.academicYear || "2026 – 2027",
      },
    });
  } catch (err) {
    console.error("GET /public/reports/:token error:", err);
    res.status(500).json({ message: "Không thể tải phiếu báo cáo học tập." });
  }
});
