import crypto from "crypto";
import { Router } from "express";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { GradeLevel } from "@prisma/client";
import { prisma } from "../lib/prisma";
import {
  clearSessionCookie,
  createSessionId,
  getClientIp,
  parseDeviceName,
  requireAuth,
  setSessionCookie,
  signSessionToken,
} from "../lib/auth";
import { sendPasswordResetEmail } from "../lib/email";
import { notifyTelegram } from "../lib/telegram";

export const authRouter = Router();

const SELF_RESET_COOLDOWN_DAYS = 30;
const SELF_RESET_COOLDOWN_MS = SELF_RESET_COOLDOWN_DAYS * 24 * 60 * 60 * 1000;

function formatRoleLabel(role: string, gradeLabel?: string | null): string {
  if (gradeLabel) return gradeLabel;
  if (role === "ADMIN") return "Giáo viên Quản trị";
  if (role === "TEACHER_ASSISTANT") return "Trợ giảng 2T Chem Class";
  return "Học viên 2T Chem";
}

function hashOtp(otp: string): string {
  return crypto.createHash("sha256").update(otp).digest("hex");
}

const loginSchema = z.object({
  username: z.string().trim().min(2, "Vui lòng nhập tên đăng nhập hoặc email."),
  password: z.string().min(1, "Vui lòng nhập mật khẩu."),
  deviceId: z
    .string()
    .trim()
    .min(6, "Thiếu mã định danh thiết bị.")
    .max(128),
});

/**
 * POST /api/auth/login
 * Hỗ trợ đăng nhập bằng Username hoặc Email.
 * Chống share tài khoản cho STUDENT (Device Binding tối đa 2 thiết bị + Single Session).
 */
authRouter.post("/login", async (req, res) => {
  try {
    const parsed = loginSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({
        code: "VALIDATION_ERROR",
        message:
          parsed.error.issues[0]?.message || "Thông tin đăng nhập chưa hợp lệ.",
      });
      return;
    }

    const identifier = parsed.data.username.toLowerCase();
    const { password, deviceId } = parsed.data;
    const userAgent = req.headers["user-agent"] || "Unknown Browser";
    const deviceName = parseDeviceName(userAgent);
    const ipAddress = getClientIp(req);

    const user = await prisma.user.findFirst({
      where: {
        OR: [{ username: identifier }, { email: identifier }],
      },
      include: {
        devices: true,
        enrollments: {
          include: {
            course: { select: { slug: true } },
          },
        },
      },
    });

    if (!user) {
      res.status(401).json({
        code: "INVALID_CREDENTIALS",
        message: "Tên đăng nhập hoặc mật khẩu chưa đúng.",
      });
      return;
    }

    const isPasswordValid = await bcrypt.compare(password, user.passwordHash);
    if (!isPasswordValid) {
      res.status(401).json({
        code: "INVALID_CREDENTIALS",
        message: "Tên đăng nhập hoặc mật khẩu chưa đúng.",
      });
      return;
    }

    if (!user.isActive) {
      res.status(403).json({
        code: "ACCOUNT_LOCKED",
        message:
          "Tài khoản đang tạm khóa. Vui lòng nhắn Zalo Cô Thảo (0778 666 762) để kiểm tra.",
      });
      return;
    }

    // Kiểm tra Device Binding cho học sinh (Admin & Trợ giảng không bị chặn số thiết bị)
    if (user.role === "STUDENT") {
      const existingDevice = user.devices.find((d) => d.deviceId === deviceId);

      if (existingDevice) {
        await prisma.userDevice.update({
          where: { id: existingDevice.id },
          data: {
            userAgent,
            deviceName,
            ipAddress,
            lastActiveAt: new Date(),
          },
        });
      } else {
        if (user.devices.length >= user.maxDevices) {
          const canSelfReset =
            !user.lastSelfDeviceResetAt ||
            Date.now() - user.lastSelfDeviceResetAt.getTime() >=
              SELF_RESET_COOLDOWN_MS;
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

          res.status(403).json({
            code: "DEVICE_LIMIT_REACHED",
            message: `Tài khoản đã đăng nhập đủ ${user.maxDevices}/${user.maxDevices} thiết bị cho phép.${
              canSelfReset
                ? " Em có thể bấm nút Tự làm mới thiết bị ngay bên dưới (miễn phí 1 lần/30 ngày) hoặc nhắn Zalo Cô Thảo."
                : ` Em vừa tự reset thiết bị gần đây (còn ${nextResetDays} ngày nữa mới tự reset tiếp). Vui lòng nhắn Zalo Cô Thảo (0778 666 762) để hỗ trợ nhé!`
            }`,
            registeredDevices: user.devices.map(
              (d) => d.deviceName || "Thiết bị cũ",
            ),
            canSelfReset,
            nextResetDays,
          });
          return;
        }

        await prisma.userDevice.create({
          data: {
            userId: user.id,
            deviceId,
            userAgent,
            deviceName,
            ipAddress,
          },
        });
      }
    }

    const sessionId = createSessionId();
    await prisma.user.update({
      where: { id: user.id },
      data: {
        currentSessionId: sessionId,
        lastLoginAt: new Date(),
      },
    });

    const token = await signSessionToken({
      sub: user.id,
      role: user.role,
      sessionId,
      deviceId,
    });

    setSessionCookie(res, token);

    const updatedDeviceCount =
      user.role === "STUDENT"
        ? Math.min(
            user.maxDevices,
            user.devices.some((d) => d.deviceId === deviceId)
              ? user.devices.length
              : user.devices.length + 1,
          )
        : 1;

    res.json({
      user: {
        id: user.id,
        username: user.username,
        email: user.email || "",
        fullName: user.fullName,
        phone: user.phone || "",
        role: user.role,
        gradeLabel: formatRoleLabel(user.role, user.gradeLabel),
        enrolledCourseSlugs: user.enrollments.map((e) => e.course.slug),
        deviceLabel:
          user.role === "ADMIN"
            ? `Quản trị · ${deviceName}`
            : user.role === "TEACHER_ASSISTANT"
              ? `Trợ giảng · ${deviceName}`
              : `${deviceName} (Thiết bị ${updatedDeviceCount}/${user.maxDevices})`,
      },
    });
  } catch (err) {
    console.error("Login error:", err);
    res.status(500).json({ message: "Có lỗi xảy ra khi đăng nhập." });
  }
});

/* =========================================================
   TỰ ĐĂNG KÝ TÀI KHOẢN HỌC VIÊN MIỄN PHÍ
   POST /api/auth/register
   ========================================================= */
const registerSchema = z.object({
  fullName: z.string().trim().min(2, "Vui lòng nhập họ tên đầy đủ."),
  username: z
    .string()
    .trim()
    .min(4, "Tên đăng nhập phải từ 4 ký tự trở lên.")
    .max(32)
    .regex(
      /^[a-zA-Z0-9._-]+$/,
      "Tên đăng nhập chỉ gồm chữ không dấu, số và dấu chấm/gạch dưới.",
    ),
  email: z.string().trim().email("Địa chỉ email chưa đúng định dạng."),
  phone: z.string().trim().min(9, "Vui lòng nhập SĐT / Zalo hợp lệ.").max(20),
  password: z.string().min(6, "Mật khẩu tối thiểu 6 ký tự.").max(64),
  grade: z.nativeEnum(GradeLevel).optional(),
  gradeLabel: z.string().trim().max(40).optional(),
  deviceId: z.string().trim().min(6).max(128),
});

authRouter.post("/register", async (req, res) => {
  try {
    const parsed = registerSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({
        code: "VALIDATION_ERROR",
        message:
          parsed.error.issues[0]?.message || "Thông tin đăng ký chưa hợp lệ.",
      });
      return;
    }

    const cleanUsername = parsed.data.username.toLowerCase();
    const cleanEmail = parsed.data.email.toLowerCase();

    const existing = await prisma.user.findFirst({
      where: {
        OR: [{ username: cleanUsername }, { email: cleanEmail }],
      },
      select: { username: true, email: true },
    });

    if (existing) {
      if (existing.username === cleanUsername) {
        res.status(409).json({
          message: `Tên đăng nhập "${cleanUsername}" đã có người dùng. Em hãy chọn tên khác nhé!`,
        });
        return;
      }
      res.status(409).json({
        message: `Email "${cleanEmail}" đã đăng ký tài khoản rồi. Em có thể đăng nhập hoặc bấm Quên mật khẩu.`,
      });
      return;
    }

    const passwordHash = await bcrypt.hash(parsed.data.password, 10);
    const sessionId = createSessionId();
    const userAgent = req.headers["user-agent"] || "Unknown Browser";
    const deviceName = parseDeviceName(userAgent);
    const ipAddress = getClientIp(req);

    const gradeLabelMap: Record<GradeLevel, string> = {
      GRADE_12: "Lớp 12 · 2K9",
      GRADE_11: "Lớp 11 · 2K10",
      GRADE_10: "Lớp 10 · 2K11",
      KHTN: "Lớp 9 · KHTN",
    };

    const created = await prisma.user.create({
      data: {
        username: cleanUsername,
        email: cleanEmail,
        passwordHash,
        fullName: parsed.data.fullName,
        phone: parsed.data.phone,
        grade: parsed.data.grade || GradeLevel.GRADE_12,
        gradeLabel:
          parsed.data.gradeLabel ||
          (parsed.data.grade ? gradeLabelMap[parsed.data.grade] : "Học viên 2T Chem"),
        role: "STUDENT",
        currentSessionId: sessionId,
        lastLoginAt: new Date(),
        devices: {
          create: {
            deviceId: parsed.data.deviceId,
            userAgent,
            deviceName,
            ipAddress,
          },
        },
        notifications: {
          create: {
            type: "SYSTEM",
            title: "Chào mừng em đến với 2T Chem Class!",
            message:
              "Tài khoản miễn phí đã sẵn sàng. Em có thể luyện đề 3 phần tự chấm, tải kho đề PDF hoặc kích hoạt khóa học bằng mã VietQR / Voucher ngay trong Cổng học tập.",
            linkUrl: "/luyen-de",
          },
        },
      },
    });

    const token = await signSessionToken({
      sub: created.id,
      role: created.role,
      sessionId,
      deviceId: parsed.data.deviceId,
    });
    setSessionCookie(res, token);

    void notifyTelegram(
      `🎓 <b>Học viên mới vừa tự đăng ký tài khoản!</b>\n` +
        `• Họ tên: <b>${created.fullName}</b> (@${created.username})\n` +
        `• SĐT/Zalo: <code>${created.phone}</code>\n` +
        `• Email: ${created.email}\n` +
        `• Khối: ${created.gradeLabel}`,
    );

    res.status(201).json({
      user: {
        id: created.id,
        username: created.username,
        email: created.email || "",
        fullName: created.fullName,
        phone: created.phone || "",
        role: created.role,
        gradeLabel: created.gradeLabel || "Học viên 2T Chem",
        enrolledCourseSlugs: [],
        deviceLabel: `${deviceName} (Thiết bị 1/${created.maxDevices})`,
      },
    });
  } catch (err) {
    console.error("Register error:", err);
    res.status(500).json({ message: "Không thể đăng ký tài khoản lúc này." });
  }
});

/* =========================================================
   QUÊN MẬT KHẨU TỰ ĐỘNG (OTP 6 SỐ QUA EMAIL RESEND)
   ========================================================= */
const forgotSchema = z.object({
  identifier: z.string().trim().min(3, "Vui lòng nhập Email hoặc Tên đăng nhập."),
});

authRouter.post("/forgot-password", async (req, res) => {
  try {
    const parsed = forgotSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ message: "Vui lòng nhập Email hoặc Tên đăng nhập." });
      return;
    }

    const key = parsed.data.identifier.toLowerCase();
    const user = await prisma.user.findFirst({
      where: { OR: [{ email: key }, { username: key }] },
    });

    if (!user) {
      res.status(404).json({
        message: "Không tìm thấy tài khoản khớp với Email hoặc Username này.",
      });
      return;
    }

    if (!user.email) {
      res.status(400).json({
        message:
          "Tài khoản này chưa cập nhật Email khôi phục. Em hãy nhắn Zalo Cô Thảo (0778 666 762) để cấp lại mật khẩu nhé!",
      });
      return;
    }

    const otp = String(crypto.randomInt(100000, 999999));
    const expiresAt = new Date(Date.now() + 15 * 60 * 1000);

    await prisma.user.update({
      where: { id: user.id },
      data: {
        passwordResetCode: hashOtp(otp),
        passwordResetExpiresAt: expiresAt,
      },
    });

    const mailRes = await sendPasswordResetEmail(user.email, user.fullName, otp);

    if (!mailRes.sent) {
      // Fallback thông báo Telegram cho Cô nếu chưa gắn RESEND_API_KEY
      void notifyTelegram(
        `🔑 <b>Yêu cầu khôi phục mật khẩu (chưa bật Resend Email)</b>\n` +
          `• Học viên: ${user.fullName} (@${user.username})\n` +
          `• Email: ${user.email}\n` +
          `• Mã OTP 15 phút: <code>${otp}</code>`,
      );
      res.json({
        ok: true,
        emailSent: false,
        maskedEmail: user.email.replace(/(.{2}).+(@.+)/, "$1***$2"),
        message:
          "Máy chủ chưa gắn khóa gửi Email tự động (RESEND_API_KEY). Yêu cầu đã gửi tới Cô Thảo — hoặc em nhắn Zalo 0778 666 762 để nhận mã OTP 6 số nhé!",
      });
      return;
    }

    res.json({
      ok: true,
      emailSent: true,
      maskedEmail: user.email.replace(/(.{2}).+(@.+)/, "$1***$2"),
      message: `Đã gửi mã xác thực 6 số tới email ${user.email.replace(/(.{2}).+(@.+)/, "$1***$2")}. Mã có hiệu lực trong 15 phút!`,
    });
  } catch (err) {
    console.error("POST /auth/forgot-password error:", err);
    res.status(500).json({ message: "Không thể gửi mã đặt lại mật khẩu." });
  }
});

const resetPasswordSchema = z.object({
  identifier: z.string().trim().min(3),
  otp: z.string().trim().length(6, "Mã OTP gồm đúng 6 chữ số."),
  newPassword: z.string().min(6, "Mật khẩu mới tối thiểu 6 ký tự.").max(64),
});

authRouter.post("/reset-password", async (req, res) => {
  try {
    const parsed = resetPasswordSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({
        message: parsed.error.issues[0]?.message || "Thông tin đặt lại mật khẩu chưa hợp lệ.",
      });
      return;
    }

    const key = parsed.data.identifier.toLowerCase();
    const user = await prisma.user.findFirst({
      where: { OR: [{ email: key }, { username: key }] },
    });

    if (
      !user ||
      !user.passwordResetCode ||
      !user.passwordResetExpiresAt ||
      user.passwordResetExpiresAt.getTime() < Date.now()
    ) {
      res.status(400).json({
        message: "Mã xác thực đã hết hạn hoặc không tồn tại. Em hãy gửi lại mã mới nhé.",
      });
      return;
    }

    if (user.passwordResetCode !== hashOtp(parsed.data.otp)) {
      res.status(400).json({ message: "Mã OTP chưa chính xác. Vui lòng kiểm tra lại." });
      return;
    }

    const passwordHash = await bcrypt.hash(parsed.data.newPassword, 10);
    await prisma.user.update({
      where: { id: user.id },
      data: {
        passwordHash,
        passwordResetCode: null,
        passwordResetExpiresAt: null,
        currentSessionId: null,
      },
    });

    res.json({
      ok: true,
      message: "Đặt lại mật khẩu thành công! Em có thể đăng nhập bằng mật khẩu mới ngay bây giờ.",
    });
  } catch (err) {
    console.error("POST /auth/reset-password error:", err);
    res.status(500).json({ message: "Không thể đặt lại mật khẩu." });
  }
});

/* =========================================================
   TỰ RESET THIẾT BỊ (1 LẦN / 30 NGÀY) NGAY KHI BỊ CHẶN 2/2 MÁY
   POST /api/auth/self-reset-device
   ========================================================= */
authRouter.post("/self-reset-device", async (req, res) => {
  try {
    const parsed = loginSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ message: "Vui lòng nhập đúng tài khoản và mật khẩu." });
      return;
    }

    const identifier = parsed.data.username.toLowerCase();
    const user = await prisma.user.findFirst({
      where: { OR: [{ username: identifier }, { email: identifier }] },
    });

    if (!user || !(await bcrypt.compare(parsed.data.password, user.passwordHash))) {
      res.status(401).json({ message: "Tên đăng nhập hoặc mật khẩu chưa đúng." });
      return;
    }

    if (
      user.lastSelfDeviceResetAt &&
      Date.now() - user.lastSelfDeviceResetAt.getTime() < SELF_RESET_COOLDOWN_MS
    ) {
      const daysLeft = Math.ceil(
        (user.lastSelfDeviceResetAt.getTime() + SELF_RESET_COOLDOWN_MS - Date.now()) /
          (24 * 60 * 60 * 1000),
      );
      res.status(429).json({
        message: `Em vừa dùng quyền tự làm mới thiết bị gần đây. Còn ${daysLeft} ngày nữa mới dùng lại được — nếu cần gấp em nhắn Zalo Cô Thảo (0778 666 762) nhé!`,
      });
      return;
    }

    const userAgent = req.headers["user-agent"] || "Unknown Browser";
    const deviceName = parseDeviceName(userAgent);
    const ipAddress = getClientIp(req);
    const sessionId = createSessionId();

    await prisma.$transaction([
      prisma.userDevice.deleteMany({ where: { userId: user.id } }),
      prisma.userDevice.create({
        data: {
          userId: user.id,
          deviceId: parsed.data.deviceId,
          userAgent,
          deviceName,
          ipAddress,
        },
      }),
      prisma.user.update({
        where: { id: user.id },
        data: {
          lastSelfDeviceResetAt: new Date(),
          currentSessionId: sessionId,
          lastLoginAt: new Date(),
        },
      }),
    ]);

    const token = await signSessionToken({
      sub: user.id,
      role: user.role,
      sessionId,
      deviceId: parsed.data.deviceId,
    });
    setSessionCookie(res, token);

    const enrollments = await prisma.enrollment.findMany({
      where: { userId: user.id },
      include: { course: { select: { slug: true } } },
    });

    res.json({
      ok: true,
      message: "Đã làm mới thiết bị thành công và đăng nhập trên máy này!",
      user: {
        id: user.id,
        username: user.username,
        email: user.email || "",
        fullName: user.fullName,
        phone: user.phone || "",
        role: user.role,
        gradeLabel: formatRoleLabel(user.role, user.gradeLabel),
        enrolledCourseSlugs: enrollments.map((e) => e.course.slug),
        deviceLabel: `${deviceName} (Thiết bị 1/${user.maxDevices})`,
      },
    });
  } catch (err) {
    console.error("POST /auth/self-reset-device error:", err);
    res.status(500).json({ message: "Không thể tự làm mới thiết bị lúc này." });
  }
});

/**
 * POST /api/auth/logout
 */
authRouter.post("/logout", async (_req, res) => {
  try {
    clearSessionCookie(res);
    res.json({ ok: true });
  } catch (err) {
    console.error("Logout error:", err);
    res.status(500).json({ message: "Lỗi khi đăng xuất." });
  }
});

/**
 * GET /api/auth/me
 */
authRouter.get("/me", requireAuth, async (req, res) => {
  try {
    const authUser = req.authUser!;
    const [dbUser, unreadNotifications] = await Promise.all([
      prisma.user.findUnique({
        where: { id: authUser.id },
        include: {
          devices: true,
          enrollments: {
            include: { course: { select: { slug: true } } },
          },
        },
      }),
      prisma.studentNotification.count({
        where: { userId: authUser.id, isRead: false },
      }),
    ]);

    if (!dbUser) {
      clearSessionCookie(res);
      res.status(401).json({ code: "UNAUTHORIZED", message: "Chưa đăng nhập." });
      return;
    }

    res.json({
      user: {
        id: dbUser.id,
        username: dbUser.username,
        email: dbUser.email || "",
        fullName: dbUser.fullName,
        phone: dbUser.phone || "",
        role: dbUser.role,
        gradeLabel: formatRoleLabel(dbUser.role, dbUser.gradeLabel),
        enrolledCourseSlugs: dbUser.enrollments.map((e) => e.course.slug),
        unreadNotifications,
        deviceLabel:
          dbUser.role === "ADMIN"
            ? `Quản trị · ${authUser.deviceName}`
            : dbUser.role === "TEACHER_ASSISTANT"
              ? `Trợ giảng · ${authUser.deviceName}`
              : `${authUser.deviceName} (Thiết bị ${dbUser.devices.length}/${dbUser.maxDevices})`,
      },
    });
  } catch (err) {
    console.error("/me error:", err);
    res.status(500).json({ message: "Lỗi lấy thông tin tài khoản." });
  }
});
