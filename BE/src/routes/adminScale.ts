import crypto from "crypto";
import { Router } from "express";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { QuizPart } from "@prisma/client";
import { prisma } from "../lib/prisma";
import { requireAdminRoleOnly } from "../lib/auth";
import { expireStalePendingOrders } from "./payments";

export const adminScaleRouter = Router();

/* =========================================================
   1. BULK IMPORT HỌC SINH TỪ EXCEL / CSV PASTE (LỚP OFFLINE)
   POST /api/admin/students/bulk-import
   Mỗi dòng: Họ tên, SĐT, Lớp, Slug khóa học (tùy chọn)
   ========================================================= */
const bulkImportStudentsSchema = z.object({
  rows: z
    .array(
      z.object({
        fullName: z.string().trim().min(2),
        phone: z.string().trim().optional(),
        email: z.string().trim().optional(),
        gradeLabel: z.string().trim().optional(),
      }),
    )
    .min(1)
    .max(200),
  courseSlug: z.string().trim().optional(),
  durationDays: z.number().int().min(1).max(730).optional(),
});

function slugifyUsername(name: string): string {
  const base = name
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/gi, "d")
    .toLowerCase()
    .replace(/[^a-z0-9]/g, "")
    .slice(0, 14);
  return `${base || "hs"}${crypto.randomInt(100, 999)}`;
}

adminScaleRouter.post("/students/bulk-import", async (req, res) => {
  try {
    const parsed = bulkImportStudentsSchema.safeParse(req.body);
    if (!parsed.success) {
      res
        .status(400)
        .json({ message: "Dữ liệu danh sách học sinh chưa hợp lệ (tối đa 200 dòng/lần)." });
      return;
    }

    const course = parsed.data.courseSlug
      ? await prisma.course.findUnique({
          where: { slug: parsed.data.courseSlug },
          select: { id: true, title: true },
        })
      : null;

    const expiresAt = parsed.data.durationDays
      ? new Date(Date.now() + parsed.data.durationDays * 24 * 60 * 60 * 1000)
      : null;

    const createdList: Array<{
      fullName: string;
      username: string;
      password: string;
      phone: string;
      gradeLabel: string;
    }> = [];

    for (const row of parsed.data.rows) {
      let username = slugifyUsername(row.fullName);
      // Đảm bảo không trùng username
      for (let attempt = 0; attempt < 5; attempt++) {
        const exists = await prisma.user.findUnique({
          where: { username },
          select: { id: true },
        });
        if (!exists) break;
        username = slugifyUsername(row.fullName);
      }

      const plainPassword = `2t${crypto.randomInt(100000, 999999)}`;
      const passwordHash = await bcrypt.hash(plainPassword, 10);

      let cleanEmail: string | null = null;
      if (row.email && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(row.email)) {
        const dupEmail = await prisma.user.findUnique({
          where: { email: row.email.toLowerCase() },
          select: { id: true },
        });
        if (!dupEmail) cleanEmail = row.email.toLowerCase();
      }

      await prisma.user.create({
        data: {
          username,
          email: cleanEmail,
          passwordHash,
          fullName: row.fullName,
          phone: row.phone || null,
          gradeLabel: row.gradeLabel || "Học viên 2T Chem",
          role: "STUDENT",
          enrollments: course
            ? {
                create: {
                  courseId: course.id,
                  grantedBy: req.authUser?.username,
                  expiresAt,
                },
              }
            : undefined,
        },
      });

      createdList.push({
        fullName: row.fullName,
        username,
        password: plainPassword,
        phone: row.phone || "",
        gradeLabel: row.gradeLabel || "Học viên 2T Chem",
      });
    }

    res.status(201).json({
      count: createdList.length,
      courseTitle: course?.title || null,
      created: createdList,
    });
  } catch (err) {
    console.error("POST /admin/students/bulk-import error:", err);
    res.status(500).json({ message: "Lỗi khi nhập danh sách học sinh hàng loạt." });
  }
});

/* =========================================================
   2. XUẤT EXCEL (.CSV UTF-8 BOM) DANH SÁCH HỌC SINH
   GET /api/admin/students/export-csv
   ========================================================= */
adminScaleRouter.get("/students/export-csv", async (_req, res) => {
  try {
    const students = await prisma.user.findMany({
      where: { role: "STUDENT" },
      orderBy: { createdAt: "desc" },
      include: {
        devices: true,
        enrollments: {
          include: { course: { select: { title: true } } },
        },
      },
    });

    const esc = (v: string | number | null | undefined) => {
      const s = String(v ?? "").replace(/"/g, '""');
      return `"${s}"`;
    };

    const header = [
      "Ho ten",
      "Username",
      "Email",
      "SDT",
      "Lop",
      "Truong",
      "Phu huynh",
      "SDT Phu huynh",
      "Trang thai",
      "Thiet bi",
      "Khoa hoc & Han hoc phi",
    ].join(",");

    const lines = students.map((s) => {
      const courseSummary = s.enrollments
        .map((e) => {
          const exp = e.expiresAt
            ? ` (het han ${e.expiresAt.toISOString().slice(0, 10)})`
            : " (khong gioi han)";
          return `${e.course.title}${exp}`;
        })
        .join(" | ");
      return [
        esc(s.fullName),
        esc(s.username),
        esc(s.email),
        esc(s.phone),
        esc(s.gradeLabel),
        esc(s.schoolName),
        esc(s.parentName),
        esc(s.parentPhone),
        esc(s.isActive ? "Dang hoc" : "Tam khoa"),
        esc(`${s.devices.length}/${s.maxDevices}`),
        esc(courseSummary),
      ].join(",");
    });

    // UTF-8 BOM để mở bằng Excel tiếng Việt không bị lỗi font
    const csv = "\uFEFF" + [header, ...lines].join("\r\n");
    res.setHeader("Content-Type", "text/csv; charset=utf-8");
    res.setHeader(
      "Content-Disposition",
      `attachment; filename="danh-sach-hoc-vien-2tchem-${new Date().toISOString().slice(0, 10)}.csv"`,
    );
    res.send(csv);
  } catch (err) {
    console.error("GET /admin/students/export-csv error:", err);
    res.status(500).json({ message: "Không thể xuất file danh sách học sinh." });
  }
});

/* =========================================================
   3. QUẢN LÝ MÃ KÍCH HOẠT VOUCHER (CHỈ ADMIN CHÍNH)
   ========================================================= */
adminScaleRouter.get("/vouchers", requireAdminRoleOnly, async (_req, res) => {
  try {
    const vouchers = await prisma.activationVoucher.findMany({
      orderBy: { createdAt: "desc" },
      take: 150,
      include: {
        course: { select: { id: true, title: true, slug: true } },
      },
    });
    res.json({ vouchers });
  } catch (err) {
    console.error("GET /admin/vouchers error:", err);
    res.status(500).json({ message: "Không thể tải danh sách mã kích hoạt." });
  }
});

const createVouchersSchema = z.object({
  courseId: z.string().min(1),
  durationDays: z.number().int().min(7).max(730).default(30),
  maxUses: z.number().int().min(1).max(500).default(1),
  quantity: z.number().int().min(1).max(50).default(1),
  prefix: z.string().trim().max(12).optional(),
  note: z.string().trim().max(200).optional(),
});

adminScaleRouter.post("/vouchers", requireAdminRoleOnly, async (req, res) => {
  try {
    const parsed = createVouchersSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ message: "Thông tin tạo mã kích hoạt chưa hợp lệ." });
      return;
    }

    const prefix = (parsed.data.prefix || "2TCHEM")
      .toUpperCase()
      .replace(/[^A-Z0-9]/g, "")
      .slice(0, 10);

    const created = [];
    for (let i = 0; i < parsed.data.quantity; i++) {
      const code = `${prefix || "2TCHEM"}-${crypto.randomBytes(3).toString("hex").toUpperCase()}`;
      const row = await prisma.activationVoucher.create({
        data: {
          code,
          courseId: parsed.data.courseId,
          durationDays: parsed.data.durationDays,
          maxUses: parsed.data.maxUses,
          note: parsed.data.note || null,
          createdBy: req.authUser?.username,
        },
        include: {
          course: { select: { id: true, title: true, slug: true } },
        },
      });
      created.push(row);
    }

    res.status(201).json({ vouchers: created });
  } catch (err) {
    console.error("POST /admin/vouchers error:", err);
    res.status(500).json({ message: "Không thể tạo mã kích hoạt." });
  }
});

adminScaleRouter.delete(
  "/vouchers/:id",
  requireAdminRoleOnly,
  async (req, res) => {
    try {
      await prisma.activationVoucher.delete({ where: { id: String(req.params.id) } });
      res.json({ ok: true });
    } catch (err) {
      console.error("DELETE /admin/vouchers/:id error:", err);
      res.status(500).json({ message: "Không thể xóa mã kích hoạt." });
    }
  },
);

/* =========================================================
   4. QUẢN LÝ ĐƠN THANH TOÁN VIETQR & DUYỆT THỦ CÔNG (CHỈ ADMIN CHÍNH)
   ========================================================= */
adminScaleRouter.get("/orders", requireAdminRoleOnly, async (_req, res) => {
  try {
    await expireStalePendingOrders();
    const orders = await prisma.paymentOrder.findMany({
      orderBy: { createdAt: "desc" },
      take: 150,
      include: {
        user: { select: { id: true, fullName: true, username: true, phone: true } },
        course: { select: { id: true, title: true, slug: true } },
      },
    });
    res.json({
      orders,
      webhookConfigured: Boolean(process.env.SEPAY_WEBHOOK_SECRET),
    });
  } catch (err) {
    console.error("GET /admin/orders error:", err);
    res.status(500).json({ message: "Không thể tải danh sách đơn thanh toán." });
  }
});

adminScaleRouter.post(
  "/orders/:id/cancel",
  requireAdminRoleOnly,
  async (req, res) => {
    try {
      const order = await prisma.paymentOrder.findUnique({
        where: { id: String(req.params.id) },
      });
      if (!order) {
        res.status(404).json({ message: "Không tìm thấy đơn thanh toán." });
        return;
      }
      if (order.status !== "PENDING") {
        res.status(400).json({ message: "Chỉ có thể hủy đơn đang chờ chuyển khoản." });
        return;
      }
      const updatedOrder = await prisma.paymentOrder.update({
        where: { id: order.id },
        data: { status: "CANCELLED" },
      });
      res.json({ ok: true, order: updatedOrder, message: `Đã hủy đơn ${order.orderCode}.` });
    } catch (err) {
      console.error("POST /admin/orders/:id/cancel error:", err);
      res.status(500).json({ message: "Không thể hủy đơn thanh toán." });
    }
  },
);

adminScaleRouter.post(
  "/orders/:id/confirm",
  requireAdminRoleOnly,
  async (req, res) => {
    try {
      const order = await prisma.paymentOrder.findUnique({
        where: { id: String(req.params.id) },
        include: {
          course: { select: { id: true, title: true, slug: true } },
        },
      });
      if (!order) {
        res.status(404).json({ message: "Không tìm thấy đơn thanh toán." });
        return;
      }
      if (order.status === "PAID") {
        res.json({ ok: true, message: "Đơn này đã được xác nhận trước đó." });
        return;
      }

      const updatedOrder = await prisma.paymentOrder.update({
        where: { id: order.id },
        data: {
          status: "PAID",
          paidAt: new Date(),
          confirmedBy: req.authUser?.username || "admin",
        },
      });

      const existing = await prisma.enrollment.findUnique({
        where: {
          userId_courseId: { userId: order.userId, courseId: order.courseId },
        },
      });
      const baseTime =
        existing?.expiresAt && existing.expiresAt.getTime() > Date.now()
          ? existing.expiresAt.getTime()
          : Date.now();
      const newExpiresAt = new Date(
        baseTime + order.durationDays * 24 * 60 * 60 * 1000,
      );

      await prisma.enrollment.upsert({
        where: {
          userId_courseId: { userId: order.userId, courseId: order.courseId },
        },
        create: {
          userId: order.userId,
          courseId: order.courseId,
          grantedBy: `ADMIN:${req.authUser?.username}`,
          expiresAt: newExpiresAt,
        },
        update: {
          grantedBy: `ADMIN:${req.authUser?.username}`,
          expiresAt: newExpiresAt,
        },
      });

      await prisma.studentNotification.create({
        data: {
          userId: order.userId,
          type: "PAYMENT_PAID",
          title: `Cô Thảo đã xác nhận học phí · ${order.course.title}`,
          message: `Đơn ${order.orderCode} (${order.amount.toLocaleString("vi-VN")}đ) đã được xác nhận và cộng thêm ${order.durationDays} ngày học.`,
          linkUrl: `/hoc-tap/${order.course.slug}`,
        },
      });

      res.json({
        ok: true,
        order: updatedOrder,
        message: "Đã xác nhận thanh toán & mở khóa học cho học sinh!",
      });
    } catch (err) {
      console.error("POST /admin/orders/:id/confirm error:", err);
      res.status(500).json({ message: "Không thể xác nhận đơn thanh toán." });
    }
  },
);

/* =========================================================
   5. QUẢN LÝ ĐỘI NGŨ TRỢ GIẢNG (TEACHER_ASSISTANT — CHỈ ADMIN CHÍNH)
   ========================================================= */
adminScaleRouter.get("/staff", requireAdminRoleOnly, async (_req, res) => {
  try {
    const staff = await prisma.user.findMany({
      where: { role: { in: ["ADMIN", "TEACHER_ASSISTANT"] } },
      orderBy: [{ role: "asc" }, { createdAt: "desc" }],
      select: {
        id: true,
        username: true,
        email: true,
        fullName: true,
        phone: true,
        role: true,
        isActive: true,
        lastLoginAt: true,
        createdAt: true,
      },
    });
    res.json({ staff });
  } catch (err) {
    console.error("GET /admin/staff error:", err);
    res.status(500).json({ message: "Không thể tải danh sách quản trị & trợ giảng." });
  }
});

const createStaffSchema = z.object({
  fullName: z.string().trim().min(2),
  username: z.string().trim().min(3).max(40),
  password: z.string().min(6),
  phone: z.string().trim().optional(),
  email: z.string().trim().optional(),
});

adminScaleRouter.post("/staff", requireAdminRoleOnly, async (req, res) => {
  try {
    const parsed = createStaffSchema.safeParse(req.body);
    if (!parsed.success) {
      res
        .status(400)
        .json({ message: "Vui lòng nhập đầy đủ Họ tên, Username và Mật khẩu (>= 6 ký tự)." });
      return;
    }

    const cleanUsername = parsed.data.username.toLowerCase().replace(/\s+/g, "");
    const dup = await prisma.user.findUnique({ where: { username: cleanUsername } });
    if (dup) {
      res.status(409).json({ message: `Username "${cleanUsername}" đã tồn tại.` });
      return;
    }

    const passwordHash = await bcrypt.hash(parsed.data.password, 10);
    const member = await prisma.user.create({
      data: {
        username: cleanUsername,
        email: parsed.data.email?.trim() ? parsed.data.email.trim().toLowerCase() : null,
        passwordHash,
        fullName: parsed.data.fullName,
        phone: parsed.data.phone || null,
        gradeLabel: "Trợ giảng 2T Chem Class",
        role: "TEACHER_ASSISTANT",
      },
      select: {
        id: true,
        username: true,
        email: true,
        fullName: true,
        phone: true,
        role: true,
        isActive: true,
        createdAt: true,
      },
    });

    res.status(201).json({ member });
  } catch (err) {
    console.error("POST /admin/staff error:", err);
    res.status(500).json({ message: "Không thể tạo tài khoản Trợ giảng." });
  }
});

adminScaleRouter.patch("/staff/:id", requireAdminRoleOnly, async (req, res) => {
  try {
    const target = await prisma.user.findUnique({ where: { id: String(req.params.id) } });
    if (!target || target.role === "ADMIN") {
      res.status(400).json({ message: "Không thể khóa hoặc thay đổi tài khoản Admin chính." });
      return;
    }
    const isActive =
      typeof req.body?.isActive === "boolean" ? req.body.isActive : !target.isActive;
    const member = await prisma.user.update({
      where: { id: target.id },
      data: { isActive },
      select: {
        id: true,
        username: true,
        email: true,
        fullName: true,
        phone: true,
        role: true,
        isActive: true,
      },
    });
    res.json({ member });
  } catch (err) {
    console.error("PATCH /admin/staff/:id error:", err);
    res.status(500).json({ message: "Không thể cập nhật trạng thái Trợ giảng." });
  }
});

adminScaleRouter.delete("/staff/:id", requireAdminRoleOnly, async (req, res) => {
  try {
    const target = await prisma.user.findUnique({ where: { id: String(req.params.id) } });
    if (!target || target.role !== "TEACHER_ASSISTANT") {
      res.status(400).json({ message: "Chỉ có thể xóa tài khoản Trợ giảng." });
      return;
    }
    await prisma.user.delete({ where: { id: target.id } });
    res.json({ ok: true });
  } catch (err) {
    console.error("DELETE /admin/staff/:id error:", err);
    res.status(500).json({ message: "Không thể xóa tài khoản Trợ giảng." });
  }
});

/* =========================================================
   6. IMPORT HÀNG LOẠT CÂU HỎI LUYỆN ĐỀ 3 PHẦN TỪ WORD / TEXT
   POST /api/admin/quizzes/:id/import-text
   Hỗ trợ dán trực tiếp từ file Word:
   - [P1] / Câu 1: ... A. ... B. ... C. ... D. ... Đáp án: B | Giải thích: ...
   - [P2] / Đúng/Sai: a) ... [Đ]  b) ... [S]  c) ... [Đ]  d) ... [S]
   - [P3] / Trả lời ngắn: Đáp số: 8.2 | Giải thích: ...
   ========================================================= */
const importQuizSchema = z.object({
  rawText: z.string().trim().min(10).max(100000),
});

interface ParsedQuestionDraft {
  part: QuizPart;
  prompt: string;
  optionsJson?: unknown;
  correctAnswer?: string;
  explanation?: string;
  points: number;
}

function parseBulkQuizText(rawText: string): ParsedQuestionDraft[] {
  const normalized = rawText.replace(/\r\n/g, "\n").trim();
  // Tách từng câu dựa trên dòng bắt đầu bằng "Câu 1:" hoặc "Câu 1." hoặc "---"
  const blocks = normalized
    .split(/(?=^(?:Câu\s*\d+\s*[:.)]|\[P[123]\]))/gim)
    .map((b) => b.trim())
    .filter((b) => b.length >= 6);

  const results: ParsedQuestionDraft[] = [];

  for (const block of blocks) {
    const lines = block
      .split("\n")
      .map((l) => l.trim())
      .filter(Boolean);
    if (lines.length === 0) continue;

    // Trích giải thích nếu có
    let explanation = "";
    const expIdx = lines.findIndex((l) => /^(?:Giải thích|HD|Lời giải)\s*:/i.test(l));
    if (expIdx >= 0) {
      explanation = lines
        .slice(expIdx)
        .join("\n")
        .replace(/^(?:Giải thích|HD|Lời giải)\s*:\s*/i, "")
        .trim();
      lines.splice(expIdx);
    }

    // Kiểm tra Phần II (Đúng/Sai có các dòng a) b) c) d) kèm [Đ] / [S])
    const tfLines = lines.filter((l) => /^[a-d]\)\s+/i.test(l));
    if (tfLines.length >= 2 || /^\[P2\]/i.test(lines[0])) {
      const promptLines = lines.filter(
        (l) => !/^[a-d]\)\s+/i.test(l) && !/^(?:Đáp án|Đáp số)\s*:/i.test(l),
      );
      const prompt = promptLines
        .join(" ")
        .replace(/^\[P2\]\s*/i, "")
        .replace(/^Câu\s*\d+\s*[:.)]\s*/i, "")
        .trim();

      const statements = tfLines.map((l) => {
        const key = l[0].toLowerCase();
        const isTrue = /\[(Đ|D|TRUE|ĐÚNG)\]\s*$/i.test(l);
        const text = l
          .replace(/^[a-d]\)\s+/i, "")
          .replace(/\s*\[(Đ|D|S|TRUE|FALSE|ĐÚNG|SAI)\]\s*$/i, "")
          .trim();
        return { key, text, isTrue };
      });

      if (prompt && statements.length >= 2) {
        results.push({
          part: QuizPart.PART_2_TRUE_FALSE,
          prompt,
          optionsJson: statements,
          explanation: explanation || undefined,
          points: 1,
        });
      }
      continue;
    }

    // Kiểm tra Phần III (Trả lời ngắn có "Đáp số:" hoặc [P3] và không có A. B. C. D.)
    const shortAnsLine = lines.find((l) => /^(?:Đáp số|Trả lời ngắn)\s*:/i.test(l));
    const mcqOptions = lines.filter((l) => /^[A-D][.)]\s+/.test(l));

    if ((shortAnsLine && mcqOptions.length < 2) || /^\[P3\]/i.test(lines[0])) {
      const answerVal = (shortAnsLine || "")
        .replace(/^(?:Đáp số|Trả lời ngắn)\s*:\s*/i, "")
        .trim();
      const prompt = lines
        .filter((l) => !/^(?:Đáp số|Trả lời ngắn|Đáp án)\s*:/i.test(l))
        .join(" ")
        .replace(/^\[P3\]\s*/i, "")
        .replace(/^Câu\s*\d+\s*[:.)]\s*/i, "")
        .trim();

      if (prompt && answerVal) {
        results.push({
          part: QuizPart.PART_3_SHORT_ANSWER,
          prompt,
          correctAnswer: answerVal,
          explanation: explanation || undefined,
          points: 0.5,
        });
      }
      continue;
    }

    // Phần I: Trắc nghiệm A B C D
    if (mcqOptions.length >= 2) {
      const ansLine = lines.find((l) => /^(?:Đáp án|ĐA|Key)\s*:/i.test(l));
      let correctKey = (ansLine || "")
        .replace(/^(?:Đáp án|ĐA|Key)\s*:\s*/i, "")
        .trim()
        .charAt(0)
        .toUpperCase();

      const options = mcqOptions.map((l) => {
        const key = l[0].toUpperCase();
        const isStarred = /^\*[A-D]|\[ĐÚNG\]|\(đúng\)/i.test(l);
        if (isStarred && !correctKey) correctKey = key;
        const text = l
          .replace(/^[A-D][.)]\s+/, "")
          .replace(/\s*\[(ĐÚNG|KEY)\]\s*$/i, "")
          .trim();
        return { key, text };
      });

      const prompt = lines
        .filter(
          (l) => !/^[A-D][.)]\s+/.test(l) && !/^(?:Đáp án|ĐA|Key)\s*:/i.test(l),
        )
        .join(" ")
        .replace(/^\[P1\]\s*/i, "")
        .replace(/^Câu\s*\d+\s*[:.)]\s*/i, "")
        .trim();

      if (prompt) {
        results.push({
          part: QuizPart.PART_1_MCQ,
          prompt,
          optionsJson: options,
          correctAnswer: ["A", "B", "C", "D"].includes(correctKey)
            ? correctKey
            : "A",
          explanation: explanation || undefined,
          points: 0.25,
        });
      }
    }
  }

  return results;
}

adminScaleRouter.post("/quizzes/:id/import-text", async (req, res) => {
  try {
    const parsed = importQuizSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ message: "Vui lòng dán nội dung câu hỏi cần nhập." });
      return;
    }

    const quiz = await prisma.practiceQuiz.findUnique({
      where: { id: req.params.id },
      select: { id: true },
    });
    if (!quiz) {
      res.status(404).json({ message: "Không tìm thấy bộ đề luyện." });
      return;
    }

    const drafts = parseBulkQuizText(parsed.data.rawText);
    if (drafts.length === 0) {
      res.status(400).json({
        message:
          "Không nhận diện được câu hỏi nào. Hãy bấm nút 'Điền mẫu chuẩn' để xem đúng định dạng nhé!",
      });
      return;
    }

    const existingCount = await prisma.quizQuestion.count({
      where: { quizId: quiz.id },
    });

    const created = [];
    for (let i = 0; i < drafts.length; i++) {
      const d = drafts[i];
      const q = await prisma.quizQuestion.create({
        data: {
          quizId: quiz.id,
          part: d.part,
          sortOrder: existingCount + i + 1,
          prompt: d.prompt,
          optionsJson: (d.optionsJson ?? undefined) as object | undefined,
          correctAnswer: d.correctAnswer || null,
          explanation: d.explanation || null,
          points: d.points,
        },
      });
      created.push(q);
    }

    res.status(201).json({
      importedCount: created.length,
      questions: created,
    });
  } catch (err) {
    console.error("POST /admin/quizzes/:id/import-text error:", err);
    res.status(500).json({ message: "Lỗi khi nhập câu hỏi hàng loạt." });
  }
});

const bulkQuestionsSchema = z.object({
  questions: z
    .array(
      z.object({
        part: z.nativeEnum(QuizPart),
        prompt: z.string().trim().min(2),
        optionsJson: z.unknown().optional(),
        correctAnswer: z.string().trim().nullable().optional(),
        explanation: z.string().trim().nullable().optional(),
        points: z.number().min(0.1).max(10).default(0.25),
      }),
    )
    .min(1)
    .max(120),
});

/**
 * POST /api/admin/quizzes/:id/bulk-questions
 * Lưu hàng loạt câu hỏi đã được xem trước & điền đáp án từ trình Dán PDF/Word thông minh.
 */
adminScaleRouter.post("/quizzes/:id/bulk-questions", async (req, res) => {
  try {
    const parsed = bulkQuestionsSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({
        message: "Danh sách câu hỏi xem trước chưa hợp lệ.",
      });
      return;
    }

    const quiz = await prisma.practiceQuiz.findUnique({
      where: { id: String(req.params.id) },
      select: { id: true },
    });
    if (!quiz) {
      res.status(404).json({ message: "Không tìm thấy bộ đề đích." });
      return;
    }

    const existingCount = await prisma.quizQuestion.count({
      where: { quizId: quiz.id },
    });

    const created = await prisma.$transaction(
      parsed.data.questions.map((d, i) =>
        prisma.quizQuestion.create({
          data: {
            quizId: quiz.id,
            part: d.part,
            sortOrder: existingCount + i + 1,
            prompt: d.prompt,
            optionsJson: (d.optionsJson ?? undefined) as object | undefined,
            correctAnswer: d.correctAnswer || null,
            explanation: d.explanation || null,
            points: d.points,
          },
        }),
      ),
    );

    res.status(201).json({
      importedCount: created.length,
      questions: created,
    });
  } catch (err) {
    console.error("POST /admin/quizzes/:id/bulk-questions error:", err);
    res.status(500).json({ message: "Lỗi khi lưu danh sách câu hỏi." });
  }
});

/* =========================================================
   7. TẠO HÀNG LOẠT PHIẾU BÁO CÁO PHỤ HUYNH CHO CẢ LỚP
   POST /api/admin/reports/bulk
   ========================================================= */
const bulkReportSchema = z.object({
  courseSlug: z.string().trim().min(1),
  monthLabel: z.string().trim().min(2).max(60),
  teacherComment: z.string().trim().min(5).max(3000),
  attendanceNote: z.string().trim().max(300).optional(),
  targetGoal: z.string().trim().max(300).optional(),
});

adminScaleRouter.post("/reports/bulk", async (req, res) => {
  try {
    const parsed = bulkReportSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({
        message: "Vui lòng chọn lớp, nhập Kỳ báo cáo và Nhận xét mẫu của Cô Thảo.",
      });
      return;
    }

    const course = await prisma.course.findUnique({
      where: { slug: parsed.data.courseSlug },
      include: {
        chapters: {
          include: {
            lessons: { where: { isPublished: true }, select: { id: true } },
          },
        },
        enrollments: {
          where: { user: { role: "STUDENT", isActive: true } },
          include: {
            user: {
              select: {
                id: true,
                fullName: true,
                username: true,
                phone: true,
                parentPhone: true,
              },
            },
          },
        },
      },
    });

    if (!course) {
      res.status(404).json({ message: "Không tìm thấy khóa học." });
      return;
    }

    const students = course.enrollments.map((e) => e.user);
    if (students.length === 0) {
      res.status(400).json({ message: "Khóa học này chưa có học sinh đang học." });
      return;
    }

    const userIds = students.map((s) => s.id);
    const courseLessonIds = course.chapters.flatMap((ch) =>
      ch.lessons.map((l) => l.id),
    );

    const [progressRows, attemptRows] = await Promise.all([
      prisma.lessonProgress.findMany({
        where: { userId: { in: userIds }, isCompleted: true },
        select: { userId: true, lessonId: true },
      }),
      prisma.quizAttempt.findMany({
        where: { userId: { in: userIds } },
        orderBy: { submittedAt: "desc" },
        include: { quiz: { select: { title: true } } },
      }),
    ]);

    const doneByUser = new Map<string, Set<string>>();
    for (const row of progressRows) {
      let set = doneByUser.get(row.userId);
      if (!set) {
        set = new Set();
        doneByUser.set(row.userId, set);
      }
      set.add(row.lessonId);
    }

    const attemptsByUser = new Map<string, typeof attemptRows>();
    for (const a of attemptRows) {
      if (!a.userId) continue;
      const arr = attemptsByUser.get(a.userId) || [];
      arr.push(a);
      attemptsByUser.set(a.userId, arr);
    }

    const createdReports: Array<{
      id: string;
      shareToken: string;
      monthLabel: string;
      studentId: string;
      studentName: string;
      phone: string;
      parentPhone: string;
      percent: number;
      averageQuizScore: number | null;
    }> = [];

    for (const st of students) {
      const doneSet = doneByUser.get(st.id) || new Set<string>();
      const completed = courseLessonIds.filter((id) => doneSet.has(id)).length;
      const total = courseLessonIds.length;
      const percent = total > 0 ? Math.round((completed / total) * 100) : 0;

      const userAttempts = attemptsByUser.get(st.id) || [];
      const quizScores = userAttempts.slice(0, 8).map((a) => ({
        quizTitle: a.quiz.title,
        score: a.score,
        maxScore: a.maxScore,
        submittedAt: a.submittedAt.toISOString(),
      }));

      const byMonth = new Map<string, { sum: number; count: number }>();
      for (const a of [...userAttempts].reverse()) {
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
      const rep = await prisma.parentReport.create({
        data: {
          shareToken,
          userId: st.id,
          monthLabel: parsed.data.monthLabel,
          teacherComment: parsed.data.teacherComment,
          attendanceNote: parsed.data.attendanceNote || null,
          targetGoal: parsed.data.targetGoal || null,
          snapshotJson: {
            courseProgress: [
              {
                courseTitle: course.title,
                cohortTag: course.cohortTag || "",
                completed,
                total,
                percent,
              },
            ],
            quizScores,
            monthlyTrend,
            averageQuizScore: avgScore,
            totalCompletedLessons: doneSet.size,
          },
        },
      });

      createdReports.push({
        id: rep.id,
        shareToken: rep.shareToken,
        monthLabel: rep.monthLabel,
        studentId: st.id,
        studentName: st.fullName,
        phone: st.phone || "",
        parentPhone: st.parentPhone || "",
        percent,
        averageQuizScore: avgScore,
      });
    }

    res.status(201).json({
      count: createdReports.length,
      courseTitle: course.title,
      reports: createdReports,
    });
  } catch (err) {
    console.error("POST /admin/reports/bulk error:", err);
    res.status(500).json({ message: "Không thể tạo hàng loạt phiếu báo cáo." });
  }
});
