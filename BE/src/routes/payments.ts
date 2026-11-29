import crypto from "crypto";
import { Router } from "express";
import { z } from "zod";
import { prisma } from "../lib/prisma";
import { requireAuth } from "../lib/auth";
import { notifyTelegram } from "../lib/telegram";

export const paymentsRouter = Router();

export const PENDING_ORDER_TTL_MS = 24 * 60 * 60 * 1000;

/**
 * Tự động chuyển các đơn PENDING quá 24 giờ sang EXPIRED để bảng đơn hàng luôn gọn sạch.
 */
export async function expireStalePendingOrders() {
  const cutoff = new Date(Date.now() - PENDING_ORDER_TTL_MS);
  await prisma.paymentOrder.updateMany({
    where: {
      status: "PENDING",
      createdAt: { lt: cutoff },
    },
    data: { status: "EXPIRED" },
  });
}

function buildVietQrImageUrl(params: {
  bankBin: string;
  bankAccountNo: string;
  bankAccountName: string;
  amount: number;
  memo: string;
}): string | null {
  const bin = params.bankBin.trim();
  const acc = params.bankAccountNo.replace(/\s+/g, "").trim();
  if (!bin || !acc) return null;
  const qs = new URLSearchParams();
  qs.set("addInfo", params.memo);
  if (params.bankAccountName) qs.set("accountName", params.bankAccountName);
  if (params.amount > 0) qs.set("amount", String(Math.round(params.amount)));
  return `https://img.vietqr.io/image/${encodeURIComponent(bin)}-${encodeURIComponent(acc)}-compact2.png?${qs.toString()}`;
}

async function grantOrExtendEnrollment(params: {
  userId: string;
  courseId: string;
  durationDays: number;
  grantedBy: string;
}) {
  const existing = await prisma.enrollment.findUnique({
    where: {
      userId_courseId: {
        userId: params.userId,
        courseId: params.courseId,
      },
    },
  });

  const now = Date.now();
  const baseTime =
    existing?.expiresAt && existing.expiresAt.getTime() > now
      ? existing.expiresAt.getTime()
      : now;
  const newExpiresAt = new Date(
    baseTime + params.durationDays * 24 * 60 * 60 * 1000,
  );

  return prisma.enrollment.upsert({
    where: {
      userId_courseId: {
        userId: params.userId,
        courseId: params.courseId,
      },
    },
    create: {
      userId: params.userId,
      courseId: params.courseId,
      grantedBy: params.grantedBy,
      expiresAt: newExpiresAt,
    },
    update: {
      grantedBy: params.grantedBy,
      expiresAt: newExpiresAt,
    },
  });
}

/* =========================================================
   1. TẠO ĐƠN THANH TOÁN VIETQR TỰ ĐỘNG CHO HỌC SINH
   POST /api/payments/orders
   ========================================================= */
const createOrderSchema = z.object({
  courseId: z.string().min(1),
  durationDays: z.number().int().min(7).max(365).default(30),
});

paymentsRouter.post("/orders", requireAuth, async (req, res) => {
  try {
    await expireStalePendingOrders();
    const authUser = req.authUser!;
    const parsed = createOrderSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ message: "Thông tin khóa học chưa hợp lệ." });
      return;
    }

    const [course, siteConfig] = await Promise.all([
      prisma.course.findUnique({
        where: { id: parsed.data.courseId },
        select: { id: true, title: true, slug: true, price: true },
      }),
      prisma.siteConfig.upsert({
        where: { id: "default" },
        create: { id: "default" },
        update: {},
      }),
    ]);

    if (!course) {
      res.status(404).json({ message: "Không tìm thấy khóa học." });
      return;
    }

    // Tính số tiền theo gói ngày (mặc định 500.000đ/tháng nếu khóa chưa điền giá)
    // Gói 30 ngày: 1x | 90 ngày: giảm 10% | 180 ngày: giảm 15% | 365 ngày: giảm 20%
    const monthlyPrice = course.price && course.price > 0 ? course.price : 500000;
    const months = Math.max(1, Math.round(parsed.data.durationDays / 30));
    const discountFactor =
      parsed.data.durationDays >= 360
        ? 0.8
        : parsed.data.durationDays >= 180
          ? 0.85
          : parsed.data.durationDays >= 90
            ? 0.9
            : 1;
    const amount = Math.round((monthlyPrice * months * discountFactor) / 1000) * 1000;

    // Sinh mã đơn ngắn gọn, chỉ gồm chữ hoa + số để mọi app ngân hàng giữ nguyên
    const randomPart = crypto.randomInt(100000, 999999);
    const orderCode = `2TC${randomPart}`;

    const order = await prisma.paymentOrder.create({
      data: {
        orderCode,
        userId: authUser.id,
        courseId: course.id,
        amount,
        durationDays: parsed.data.durationDays,
        status: "PENDING",
      },
      include: {
        course: { select: { id: true, title: true, slug: true } },
      },
    });

    const transferMemo = `${siteConfig.tuitionNote || "2TChem"} ${order.orderCode}`.trim();
    const qrUrl = buildVietQrImageUrl({
      bankBin: siteConfig.bankBin,
      bankAccountNo: siteConfig.bankAccountNo,
      bankAccountName: siteConfig.bankAccountName,
      amount: order.amount,
      memo: transferMemo,
    });

    res.status(201).json({
      order: {
        id: order.id,
        orderCode: order.orderCode,
        courseId: order.courseId,
        courseTitle: order.course.title,
        courseSlug: order.course.slug,
        amount: order.amount,
        durationDays: order.durationDays,
        status: order.status,
        createdAt: order.createdAt,
        expiresAt: new Date(order.createdAt.getTime() + PENDING_ORDER_TTL_MS),
      },
      vietQr: {
        qrUrl,
        bankName: siteConfig.bankName,
        bankBin: siteConfig.bankBin,
        bankAccountNo: siteConfig.bankAccountNo,
        bankAccountName: siteConfig.bankAccountName,
        transferMemo,
        zaloUrl: siteConfig.zaloUrl,
        hotlineDisplay: siteConfig.hotlineDisplay,
        webhookEnabled: Boolean(process.env.SEPAY_WEBHOOK_SECRET),
      },
    });
  } catch (err) {
    console.error("POST /payments/orders error:", err);
    res.status(500).json({ message: "Không thể tạo đơn thanh toán VietQR." });
  }
});

/* =========================================================
   2. LỊCH SỬ ĐƠN & POLL TRẠNG THÁI ĐƠN HÀNG CỦA HỌC SINH
   ========================================================= */
paymentsRouter.get("/orders/my", requireAuth, async (req, res) => {
  try {
    await expireStalePendingOrders();
    const orders = await prisma.paymentOrder.findMany({
      where: { userId: req.authUser!.id },
      orderBy: { createdAt: "desc" },
      take: 20,
      include: {
        course: { select: { title: true, slug: true } },
      },
    });
    res.json({
      orders: orders.map((o) => ({
        id: o.id,
        orderCode: o.orderCode,
        courseTitle: o.course.title,
        courseSlug: o.course.slug,
        amount: o.amount,
        durationDays: o.durationDays,
        status: o.status,
        paidAt: o.paidAt,
        createdAt: o.createdAt,
        expiresAt: new Date(o.createdAt.getTime() + PENDING_ORDER_TTL_MS),
      })),
    });
  } catch (err) {
    console.error("GET /payments/orders/my error:", err);
    res.status(500).json({ message: "Không thể tải lịch sử thanh toán." });
  }
});

paymentsRouter.get("/orders/:orderCode", requireAuth, async (req, res) => {
  try {
    await expireStalePendingOrders();
    const order = await prisma.paymentOrder.findUnique({
      where: { orderCode: String(req.params.orderCode).toUpperCase() },
      include: {
        course: { select: { title: true, slug: true } },
      },
    });
    if (!order || (order.userId !== req.authUser!.id && req.authUser!.role !== "ADMIN")) {
      res.status(404).json({ message: "Không tìm thấy đơn hàng." });
      return;
    }
    res.json({
      order: {
        id: order.id,
        orderCode: order.orderCode,
        courseTitle: order.course.title,
        courseSlug: order.course.slug,
        amount: order.amount,
        durationDays: order.durationDays,
        status: order.status,
        paidAt: order.paidAt,
        createdAt: order.createdAt,
        expiresAt: new Date(order.createdAt.getTime() + PENDING_ORDER_TTL_MS),
      },
    });
  } catch (err) {
    console.error("GET /payments/orders/:orderCode error:", err);
    res.status(500).json({ message: "Lỗi kiểm tra đơn hàng." });
  }
});

/**
 * POST /api/payments/orders/:orderCode/cancel
 * Học sinh tự hủy đơn PENDING (vd muốn đổi gói ngày hoặc tạo lại mã QR mới).
 */
paymentsRouter.post("/orders/:orderCode/cancel", requireAuth, async (req, res) => {
  try {
    const orderCode = String(req.params.orderCode).toUpperCase();
    const order = await prisma.paymentOrder.findUnique({
      where: { orderCode },
    });
    if (!order || (order.userId !== req.authUser!.id && req.authUser!.role !== "ADMIN")) {
      res.status(404).json({ message: "Không tìm thấy đơn thanh toán." });
      return;
    }
    if (order.status !== "PENDING") {
      res.status(400).json({
        message: "Chỉ có thể hủy đơn đang ở trạng thái chờ chuyển khoản.",
      });
      return;
    }
    const updated = await prisma.paymentOrder.update({
      where: { id: order.id },
      data: { status: "CANCELLED" },
    });
    res.json({
      ok: true,
      order: { id: updated.id, orderCode: updated.orderCode, status: updated.status },
      message: `Đã hủy đơn ${updated.orderCode}.`,
    });
  } catch (err) {
    console.error("POST /payments/orders/:orderCode/cancel error:", err);
    res.status(500).json({ message: "Không thể hủy đơn lúc này." });
  }
});

/* =========================================================
   3. KÍCH HOẠT KHÓA HỌC BẰNG MÃ VOUCHER (LỚP OFFLINE / TIỀN MẶT)
   POST /api/payments/redeem-voucher
   ========================================================= */
const redeemSchema = z.object({
  code: z.string().trim().min(4).max(48),
});

paymentsRouter.post("/redeem-voucher", requireAuth, async (req, res) => {
  try {
    const authUser = req.authUser!;
    const parsed = redeemSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ message: "Vui lòng nhập mã kích hoạt hợp lệ." });
      return;
    }

    const cleanCode = parsed.data.code.toUpperCase().replace(/\s+/g, "");
    const voucher = await prisma.activationVoucher.findUnique({
      where: { code: cleanCode },
      include: {
        course: { select: { id: true, title: true, slug: true } },
      },
    });

    if (!voucher || !voucher.isActive) {
      res.status(404).json({ message: "Mã kích hoạt không tồn tại hoặc đã bị tắt." });
      return;
    }

    if (voucher.expiresAt && voucher.expiresAt.getTime() < Date.now()) {
      res.status(400).json({ message: "Mã kích hoạt này đã hết hạn sử dụng." });
      return;
    }

    if (voucher.usedCount >= voucher.maxUses) {
      res.status(400).json({ message: "Mã kích hoạt này đã hết lượt sử dụng." });
      return;
    }

    const alreadyUsed = await prisma.voucherRedemption.findUnique({
      where: {
        voucherId_userId: {
          voucherId: voucher.id,
          userId: authUser.id,
        },
      },
    });
    if (alreadyUsed) {
      res.status(409).json({ message: "Em đã sử dụng mã kích hoạt này trước đó rồi." });
      return;
    }

    await prisma.$transaction(async (tx) => {
      await tx.voucherRedemption.create({
        data: { voucherId: voucher.id, userId: authUser.id },
      });
      await tx.activationVoucher.update({
        where: { id: voucher.id },
        data: { usedCount: { increment: 1 } },
      });
    });

    const enrollment = await grantOrExtendEnrollment({
      userId: authUser.id,
      courseId: voucher.courseId,
      durationDays: voucher.durationDays,
      grantedBy: `VOUCHER:${voucher.code}`,
    });

    await prisma.studentNotification.create({
      data: {
        userId: authUser.id,
        type: "VOUCHER_REDEEMED",
        title: `Đã kích hoạt thành công khóa ${voucher.course.title}`,
        message: `Mã ${voucher.code} đã mở quyền học tập thêm ${voucher.durationDays} ngày. Chúc em học thật tốt cùng Cô Thảo!`,
        linkUrl: `/hoc-tap/${voucher.course.slug}`,
      },
    });

    res.json({
      ok: true,
      message: `Kích hoạt thành công khóa "${voucher.course.title}" (+${voucher.durationDays} ngày)!`,
      courseSlug: voucher.course.slug,
      expiresAt: enrollment.expiresAt,
    });
  } catch (err) {
    console.error("POST /payments/redeem-voucher error:", err);
    res.status(500).json({ message: "Không thể áp dụng mã kích hoạt lúc này." });
  }
});

/* =========================================================
   4. WEBHOOK NHẬN BIẾN ĐỘNG SỐ DƯ TỪ SEPAY / CASSO
   POST /api/payments/sepay-webhook
   Bảo mật 4 lớp:
   - Xác thực Authorization: Apikey <SEPAY_WEBHOOK_SECRET> bằng timingSafeEqual
   - Bắt buộc transferType === "in" (chỉ tiền vào)
   - Bắt buộc transferAmount >= order.amount (chống sửa tiền chuyển thiếu)
   - Chống trùng giao dịch qua providerRef @unique
   ========================================================= */
paymentsRouter.post("/sepay-webhook", async (req, res) => {
  try {
    const expectedSecret = process.env.SEPAY_WEBHOOK_SECRET?.trim();
    if (!expectedSecret) {
      res.status(503).json({
        success: false,
        message: "SEPAY_WEBHOOK_SECRET chưa được cấu hình trên máy chủ.",
      });
      return;
    }

    const authHeader = String(req.headers.authorization || "").trim();
    const token = authHeader.replace(/^(Apikey|Bearer)\s+/i, "").trim();
    const a = Buffer.from(token);
    const b = Buffer.from(expectedSecret);
    if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
      res.status(401).json({ success: false, message: "Invalid webhook signature." });
      return;
    }

    const body = req.body as Record<string, unknown>;
    const transferType = String(body.transferType || "in").toLowerCase();
    if (transferType !== "in") {
      res.json({ success: true, ignored: "outbound_transfer" });
      return;
    }

    const transferAmount = Number(body.transferAmount || body.amount || 0);
    const content = String(body.content || body.description || "");
    const providerRef = String(body.id || body.referenceCode || "").trim();

    if (providerRef) {
      const dup = await prisma.paymentOrder.findUnique({
        where: { providerRef },
      });
      if (dup) {
        res.json({ success: true, duplicate: true, orderCode: dup.orderCode });
        return;
      }
    }

    // Tìm mã đơn dạng 2TCxxxxxx trong nội dung chuyển khoản
    const match = content.toUpperCase().match(/2TC\d{6}/);
    if (!match) {
      res.json({ success: true, ignored: "no_order_code_in_content" });
      return;
    }

    const orderCode = match[0];
    const order = await prisma.paymentOrder.findUnique({
      where: { orderCode },
      include: {
        user: { select: { id: true, fullName: true, username: true } },
        course: { select: { id: true, title: true, slug: true } },
      },
    });

    if (!order) {
      res.json({ success: true, ignored: "order_not_found", orderCode });
      return;
    }

    if (order.status === "PAID") {
      res.json({ success: true, alreadyPaid: true, orderCode });
      return;
    }

    // Chống gian lận chuyển thiếu tiền
    if (transferAmount < order.amount) {
      void notifyTelegram(
        `⚠️ <b>Cảnh báo chuyển khoản thiếu tiền!</b>\n` +
          `• Mã đơn: <code>${order.orderCode}</code>\n` +
          `• Học viên: ${order.user.fullName} (@${order.user.username})\n` +
          `• Cần nộp: ${order.amount.toLocaleString("vi-VN")}đ\n` +
          `• Thực nhận: ${transferAmount.toLocaleString("vi-VN")}đ\n` +
          `• Hệ thống ĐÃ GIỮ trạng thái chờ duyệt thủ công.`,
      );
      res.json({ success: true, warning: "underpaid_manual_review_required" });
      return;
    }

    await prisma.paymentOrder.update({
      where: { id: order.id },
      data: {
        status: "PAID",
        paidAt: new Date(),
        providerRef: providerRef || `sepay-${Date.now()}`,
        confirmedBy: "SEPAY_WEBHOOK",
        rawWebhookJson: body as object,
      },
    });

    await grantOrExtendEnrollment({
      userId: order.userId,
      courseId: order.courseId,
      durationDays: order.durationDays,
      grantedBy: `VIETQR:${order.orderCode}`,
    });

    await prisma.studentNotification.create({
      data: {
        userId: order.userId,
        type: "PAYMENT_PAID",
        title: `Thanh toán thành công · Mở khóa ${order.course.title}`,
        message: `Hệ thống đã xác nhận chuyển khoản ${transferAmount.toLocaleString("vi-VN")}đ (Mã ${order.orderCode}) và tự động cộng ${order.durationDays} ngày học tập cho em.`,
        linkUrl: `/hoc-tap/${order.course.slug}`,
      },
    });

    void notifyTelegram(
      `💰 <b>Thanh toán VietQR tự động thành công!</b>\n` +
        `• Học viên: <b>${order.user.fullName}</b> (@${order.user.username})\n` +
        `• Khóa học: ${order.course.title} (+${order.durationDays} ngày)\n` +
        `• Số tiền: <b>${transferAmount.toLocaleString("vi-VN")}đ</b>\n` +
        `• Mã đơn: <code>${order.orderCode}</code>`,
    );

    res.json({ success: true, orderCode, unlocked: true });
  } catch (err) {
    console.error("POST /payments/sepay-webhook error:", err);
    res.status(500).json({ success: false, message: "Webhook processing error." });
  }
});
