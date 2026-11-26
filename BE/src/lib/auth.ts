import crypto from "crypto";
import type { NextFunction, Request, Response } from "express";
import type { UserRole } from "@prisma/client";
import { prisma } from "./prisma";

type JoseModule = typeof import("jose");
const dynamicImport = new Function(
  "specifier",
  "return import(specifier)",
) as <T>(specifier: string) => Promise<T>;

let josePromise: Promise<JoseModule> | null = null;
function getJose(): Promise<JoseModule> {
  if (!josePromise) {
    josePromise = dynamicImport<JoseModule>("jose");
  }
  return josePromise;
}

export const SESSION_COOKIE_NAME = "chem2t_session";
const SESSION_MAX_AGE_MS = 14 * 24 * 60 * 60 * 1000; // 14 days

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

function getJwtSecret(): Uint8Array {
  const secret =
    process.env.JWT_SECRET ||
    "2t-chem-class-dev-only-secret-please-set-env-jwt-secret";
  return new TextEncoder().encode(secret);
}

export function createSessionId(): string {
  return crypto.randomUUID();
}

export async function signSessionToken(
  payload: AuthTokenPayload,
): Promise<string> {
  const { SignJWT } = await getJose();
  return new SignJWT({
    role: payload.role,
    sessionId: payload.sessionId,
    deviceId: payload.deviceId,
  })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(payload.sub)
    .setIssuedAt()
    .setExpirationTime(process.env.JWT_EXPIRES_IN || "14d")
    .sign(getJwtSecret());
}

export async function verifySessionToken(
  token: string,
): Promise<AuthTokenPayload | null> {
  try {
    const { jwtVerify } = await getJose();
    const { payload } = await jwtVerify(token, getJwtSecret());
    if (
      typeof payload.sub !== "string" ||
      typeof payload.sessionId !== "string" ||
      typeof payload.deviceId !== "string" ||
      (payload.role !== "ADMIN" && payload.role !== "STUDENT")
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

export async function requireAdmin(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  await requireAuth(req, res, () => {
    if (req.authUser?.role !== "ADMIN") {
      res.status(403).json({
        code: "FORBIDDEN",
        message: "Chỉ tài khoản Quản trị (Cô Thảo) mới có quyền truy cập.",
      });
      return;
    }
    next();
  });
}
