import { Router } from "express";
import bcrypt from "bcryptjs";
import { z } from "zod";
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

export const authRouter = Router();

const loginSchema = z.object({
  username: z.string().trim().min(2, "Vui lòng nhập tên đăng nhập."),
  password: z.string().min(1, "Vui lòng nhập mật khẩu."),
  deviceId: z
    .string()
    .trim()
    .min(6, "Thiếu mã định danh thiết bị.")
    .max(128),
});

/**
 * POST /api/auth/login
 * Cơ chế chống share tài khoản:
 * 1) Device Binding: mỗi học sinh tối đa 2 thiết bị trong bảng UserDevice.
 * 2) Single Session: cập nhật currentSessionId mới -> thiết bị cũ tự bị đăng xuất.
 */
authRouter.post("/login", async (req, res) => {
  try {
    const parsed = loginSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({
        code: "VALIDATION_ERROR",
        message: parsed.error.issues[0]?.message || "Thông tin đăng nhập chưa hợp lệ.",
      });
      return;
    }

    const username = parsed.data.username.toLowerCase();
    const { password, deviceId } = parsed.data;
    const userAgent = req.headers["user-agent"] || "Unknown Browser";
    const deviceName = parseDeviceName(userAgent);
    const ipAddress = getClientIp(req);

    const user = await prisma.user.findUnique({
      where: { username },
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

    // Kiểm tra Device Binding cho học sinh (Admin không bị chặn số thiết bị)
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
          res.status(403).json({
            code: "DEVICE_LIMIT_REACHED",
            message: `Tài khoản đã đăng nhập đủ ${user.maxDevices}/${user.maxDevices} thiết bị cho phép. Nếu em đổi máy mới, vui lòng nhắn Zalo Cô Thảo (0778 666 762) để Reset thiết bị nhé!`,
            registeredDevices: user.devices.map((d) => d.deviceName || "Thiết bị cũ"),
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

    // Cập nhật Single Session mới -> đá thiết bị cũ ngay ở lần gọi API kế tiếp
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
        fullName: user.fullName,
        phone: user.phone || "",
        role: user.role,
        gradeLabel:
          user.gradeLabel ||
          (user.role === "ADMIN" ? "Giáo viên Quản trị" : "Học viên 2T Chem"),
        enrolledCourseSlugs: user.enrollments.map((e) => e.course.slug),
        deviceLabel:
          user.role === "ADMIN"
            ? `Quản trị · ${deviceName}`
            : `${deviceName} (Thiết bị ${updatedDeviceCount}/${user.maxDevices})`,
      },
    });
  } catch (err) {
    console.error("Login error:", err);
    res.status(500).json({ message: "Có lỗi xảy ra khi đăng nhập." });
  }
});

/**
 * POST /api/auth/logout
 */
authRouter.post("/logout", async (req, res) => {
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
    const dbUser = await prisma.user.findUnique({
      where: { id: authUser.id },
      include: {
        devices: true,
        enrollments: {
          include: { course: { select: { slug: true } } },
        },
      },
    });

    if (!dbUser) {
      clearSessionCookie(res);
      res.status(401).json({ code: "UNAUTHORIZED", message: "Chưa đăng nhập." });
      return;
    }

    res.json({
      user: {
        id: dbUser.id,
        username: dbUser.username,
        fullName: dbUser.fullName,
        phone: dbUser.phone || "",
        role: dbUser.role,
        gradeLabel:
          dbUser.gradeLabel ||
          (dbUser.role === "ADMIN" ? "Giáo viên Quản trị" : "Học viên 2T Chem"),
        enrolledCourseSlugs: dbUser.enrollments.map((e) => e.course.slug),
        deviceLabel:
          dbUser.role === "ADMIN"
            ? `Quản trị · ${authUser.deviceName}`
            : `${authUser.deviceName} (Thiết bị ${dbUser.devices.length}/${dbUser.maxDevices})`,
      },
    });
  } catch (err) {
    console.error("/me error:", err);
    res.status(500).json({ message: "Lỗi lấy thông tin tài khoản." });
  }
});
