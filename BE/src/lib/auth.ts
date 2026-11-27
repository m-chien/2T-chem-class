import crypto from "crypto";
import type { NextFunction, Request, Response } from "express";
import type { UserRole } from "@prisma/client";
import { prisma } from "./prisma";

export const SESSION_COOKIE_NAME = "chem2t_session";
const SESSION_MAX_AGE_MS = 14 * 24 * 60 * 60 * 1000; // 14 days
const SESSION_MAX_AGE_SEC = Math.floor(SESSION_MAX_AGE_MS / 1000);

export interface AuthTokenPayload {
  sub: string;
  role: UserRole;
  sessionId: string;
  deviceId: string;
}

export interface AuthenticatedUser {
  id: string;
  username: string;
  fullName: string;
  phone: string | null;
  role: UserRole;
  gradeLabel: string | null;
  maxDevices: number;
  deviceId: string;
  deviceName: string;
}

declare global {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace Express {
    interface Request {
      authUser?: AuthenticatedUser;
    }
  }
}

function getJwtSecret(): string {
  return (
    process.env.JWT_SECRET ||
    "2t-chem-class-dev-only-secret-please-set-env-jwt-secret"
  );
}

export function createSessionId(): string {
  return crypto.randomUUID();
}

function toBase64Url(input: string | Buffer): string {
  return Buffer.from(input)
    .toString("base64")
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/g, "");
}

function fromBase64Url(input: string): string {
  const padded = input.replace(/-/g, "+").replace(/_/g, "/");
  const padLen = (4 - (padded.length % 4)) % 4;
  return Buffer.from(padded + "=".repeat(padLen), "base64").toString("utf8");
}

export async function signSessionToken(
  payload: AuthTokenPayload,
): Promise<string> {
  const nowSec = Math.floor(Date.now() / 1000);
  const headerB64 = toBase64Url(JSON.stringify({ alg: "HS256", typ: "JWT" }));
  const bodyB64 = toBase64Url(
    JSON.stringify({
      sub: payload.sub,
      role: payload.role,
      sessionId: payload.sessionId,
      deviceId: payload.deviceId,
      iat: nowSec,
      exp: nowSec + SESSION_MAX_AGE_SEC,
    }),
  );
  const data = `${headerB64}.${bodyB64}`;
  const sig = toBase64Url(
    crypto.createHmac("sha256", getJwtSecret()).update(data).digest(),
  );
  return `${data}.${sig}`;
}

export async function verifySessionToken(
  token: string,
): Promise<AuthTokenPayload | null> {
  try {
    const parts = token.split(".");
    if (parts.length !== 3) return null;
    const [headerB64, bodyB64, sigB64] = parts;
    const data = `${headerB64}.${bodyB64}`;
    const expectedSig = toBase64Url(
      crypto.createHmac("sha256", getJwtSecret()).update(data).digest(),
    );

    const a = Buffer.from(sigB64);
    const b = Buffer.from(expectedSig);
    if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
      return null;
    }

    const payload = JSON.parse(fromBase64Url(bodyB64)) as Record<
      string,
      unknown
    >;
    const nowSec = Math.floor(Date.now() / 1000);
    if (typeof payload.exp === "number" && payload.exp < nowSec) {
      return null;
    }

    if (
      typeof payload.sub !== "string" ||
      typeof payload.sessionId !== "string" ||
      typeof payload.deviceId !== "string" ||
      (payload.role !== "ADMIN" &&
        payload.role !== "TEACHER_ASSISTANT" &&
        payload.role !== "STUDENT")
    ) {
      return null;
    }
    return {
      sub: payload.sub,
      role: payload.role,
      sessionId: payload.sessionId,
      deviceId: payload.deviceId,
    };
  } catch {
    return null;
  }
}

export function setSessionCookie(res: Response, token: string): void {
  const isProd = process.env.NODE_ENV === "production";
  res.cookie(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    secure: isProd,
    sameSite: "lax",
    path: "/",
    maxAge: SESSION_MAX_AGE_MS,
  });
}

export function clearSessionCookie(res: Response): void {
  const isProd = process.env.NODE_ENV === "production";
  res.clearCookie(SESSION_COOKIE_NAME, {
    httpOnly: true,
    secure: isProd,
    sameSite: "lax",
    path: "/",
  });
}

export function getClientIp(req: Request): string {
  const forwarded = req.headers["x-forwarded-for"];
  if (typeof forwarded === "string" && forwarded.length > 0) {
    return forwarded.split(",")[0].trim();
  }
  return req.ip || req.socket.remoteAddress || "unknown";
}

export function parseDeviceName(userAgent: string): string {
  const ua = userAgent || "";
  let browser = "Trình duyệt";
  if (/Edg\//i.test(ua)) browser = "Edge";
  else if (/OPR|Opera/i.test(ua)) browser = "Opera";
  else if (/Chrome\//i.test(ua) && !/Edg\//i.test(ua)) browser = "Chrome";
  else if (/Firefox\//i.test(ua)) browser = "Firefox";
  else if (/Safari\//i.test(ua) && !/Chrome\//i.test(ua)) browser = "Safari";

  let os = "Thiết bị";
  if (/iPhone/i.test(ua)) os = "iPhone";
  else if (/iPad/i.test(ua)) os = "iPad";
  else if (/Android/i.test(ua)) os = "Android";
  else if (/Windows/i.test(ua)) os = "Windows";
  else if (/Macintosh|Mac OS/i.test(ua)) os = "macOS";
  else if (/Linux/i.test(ua)) os = "Linux";

  return `${browser} · ${os}`;
}

/**
 * Middleware xác thực JWT HttpOnly Cookie + kiểm tra Single Session + kiểm tra Device Binding.
 */
export async function requireAuth(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const token = req.cookies?.[SESSION_COOKIE_NAME];
    if (!token || typeof token !== "string") {
      res.status(401).json({
        code: "UNAUTHORIZED",
        message: "Vui lòng đăng nhập để tiếp tục.",
      });
      return;
    }

    const payload = await verifySessionToken(token);
    if (!payload) {
      clearSessionCookie(res);
      res.status(401).json({
        code: "INVALID_TOKEN",
        message: "Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.",
      });
      return;
    }

    const user = await prisma.user.findUnique({
      where: { id: payload.sub },
      include: {
        devices: {
          where: { deviceId: payload.deviceId },
        },
      },
    });

    if (!user) {
      clearSessionCookie(res);
      res.status(401).json({
        code: "USER_NOT_FOUND",
        message: "Tài khoản không tồn tại.",
      });
      return;
    }

    if (!user.isActive) {
      clearSessionCookie(res);
      res.status(403).json({
        code: "ACCOUNT_LOCKED",
        message:
          "Tài khoản đang tạm khóa. Vui lòng nhắn Zalo Cô Thảo (0778 666 762) để được hỗ trợ.",
      });
      return;
    }

    // 1) SINGLE SESSION CHECK: Thiết bị khác vừa đăng nhập -> đá thiết bị cũ
    if (!user.currentSessionId || user.currentSessionId !== payload.sessionId) {
      clearSessionCookie(res);
      res.status(401).json({
        code: "SESSION_REPLACED",
        message:
          "Tài khoản của em vừa đăng nhập ở thiết bị khác nên phiên học này đã tự động đăng xuất.",
      });
      return;
    }

    // 2) DEVICE BINDING CHECK (Học sinh): Nếu Cô Thảo vừa bấm Reset thiết bị -> bắt đăng nhập lại
    if (user.role === "STUDENT" && user.devices.length === 0) {
      clearSessionCookie(res);
      res.status(401).json({
        code: "DEVICE_RESET",
        message:
          "Danh sách thiết bị của em vừa được Cô Thảo làm mới. Vui lòng đăng nhập lại nhé.",
      });
      return;
    }

    const activeDevice = user.devices[0];
    req.authUser = {
      id: user.id,
      username: user.username,
      fullName: user.fullName,
      phone: user.phone,
      role: user.role,
      gradeLabel: user.gradeLabel,
      maxDevices: user.maxDevices,
      deviceId: payload.deviceId,
      deviceName:
        activeDevice?.deviceName ||
        parseDeviceName(req.headers["user-agent"] || ""),
    };

    next();
  } catch (err) {
    console.error("requireAuth error:", err);
    res.status(500).json({ message: "Lỗi xác thực hệ thống." });
  }
}

export async function optionalAuth(
  req: Request,
  _res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const token = req.cookies?.[SESSION_COOKIE_NAME];
    if (!token || typeof token !== "string") {
      next();
      return;
    }
    const payload = await verifySessionToken(token);
    if (!payload) {
      next();
      return;
    }
    const user = await prisma.user.findUnique({
      where: { id: payload.sub },
    });
    if (
      user &&
      user.isActive &&
      user.currentSessionId &&
      user.currentSessionId === payload.sessionId
    ) {
      req.authUser = {
        id: user.id,
        username: user.username,
        fullName: user.fullName,
        phone: user.phone,
        role: user.role,
        gradeLabel: user.gradeLabel,
        maxDevices: user.maxDevices,
        deviceId: payload.deviceId,
        deviceName: parseDeviceName(req.headers["user-agent"] || ""),
      };
    }
  } catch {
    // Ignore optional auth failure
  }
  next();
}

export async function requireStaff(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  await requireAuth(req, res, () => {
    if (
      req.authUser?.role !== "ADMIN" &&
      req.authUser?.role !== "TEACHER_ASSISTANT"
    ) {
      res.status(403).json({
        code: "FORBIDDEN",
        message: "Chỉ Cô Thảo (Admin) hoặc Trợ giảng mới có quyền truy cập.",
      });
      return;
    }
    next();
  });
}

export async function requireAdmin(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  await requireAuth(req, res, () => {
    if (req.authUser?.role !== "ADMIN") {
      res.status(403).json({
        code: "FORBIDDEN",
        message: "Chỉ tài khoản Quản trị chính (Cô Thảo) mới có quyền thực hiện thao tác này.",
      });
      return;
    }
    next();
  });
}

export function requireAdminRoleOnly(
  req: Request,
  res: Response,
  next: NextFunction,
): void {
  if (req.authUser?.role !== "ADMIN") {
    res.status(403).json({
      code: "ADMIN_ONLY",
      message:
        "Tài khoản Trợ giảng không có quyền sửa tài chính, ngân hàng hoặc cấu hình hệ thống.",
    });
    return;
  }
  next();
}
