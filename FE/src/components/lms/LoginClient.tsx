"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { motion } from "framer-motion";
import {
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
  Eye,
  EyeOff,
  KeyRound,
  LogIn,
  Mail,
  MessageCircle,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  UserCheck,
  UserPlus,
} from "lucide-react";
import {
  DEMO_ACCOUNTS,
  DEMO_SESSION_STORAGE_KEY,
  type DemoStudentSession,
} from "@/data/lms-mock-data";
import { MAGIC_STATIONS } from "@/data/storybook-data";
import { EDITORIAL_EASE } from "@/components/motion/StorybookMotion";
import { ApiError, apiFetch, getOrCreateDeviceId } from "@/lib/api";

type AuthMode = "login" | "register" | "forgot";

export function LoginClient() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const reason = searchParams.get("reason");
  const nextPath = searchParams.get("next");

  const [mode, setMode] = useState<AuthMode>("login");

  // Login state
  const [username, setUsername] = useState("baouyen2k9");
  const [password, setPassword] = useState("123456");
  const [showPassword, setShowPassword] = useState(false);

  // Register state
  const [regFullName, setRegFullName] = useState("");
  const [regUsername, setRegUsername] = useState("");
  const [regEmail, setRegEmail] = useState("");
  const [regPhone, setRegPhone] = useState("");
  const [regGrade, setRegGrade] = useState<
    "GRADE_12" | "GRADE_11" | "GRADE_10" | "KHTN"
  >("GRADE_12");
  const [regPassword, setRegPassword] = useState("");

  // Forgot Password OTP state
  const [forgotIdentifier, setForgotIdentifier] = useState("");
  const [forgotStep, setForgotStep] = useState<"request" | "verify">("request");
  const [otpCode, setOtpCode] = useState("");
  const [resetNewPass, setResetNewPass] = useState("");

  // Alerts & Device Self-Reset
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [blockedMessage, setBlockedMessage] = useState<string | null>(null);
  const [blockedDevices, setBlockedDevices] = useState<string[]>([]);
  const [canSelfResetDevice, setCanSelfResetDevice] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (reason === "session_replaced") {
      setErrorMsg(
        "Tài khoản của em vừa đăng nhập trên thiết bị khác nên phiên học này đã tự động đăng xuất.",
      );
    } else if (reason === "device_reset") {
      setErrorMsg(
        "Danh sách thiết bị của em vừa được làm mới. Vui lòng đăng nhập lại nhé!",
      );
    } else if (reason === "admin_required") {
      setErrorMsg(
        "Trang Quản trị (/admin) chỉ dành cho Cô Thảo (Admin) hoặc Trợ giảng.",
      );
    }
  }, [reason]);

  function switchMode(next: AuthMode) {
    setMode(next);
    setErrorMsg(null);
    setSuccessMsg(null);
    setBlockedMessage(null);
  }

  function redirectAfterLogin(user: DemoStudentSession) {
    try {
      localStorage.setItem(DEMO_SESSION_STORAGE_KEY, JSON.stringify(user));
    } catch {
      // Ignore storage error
    }
    if (
      nextPath &&
      nextPath.startsWith("/") &&
      !nextPath.startsWith("//") &&
      nextPath !== "/login"
    ) {
      router.push(nextPath);
      return;
    }
    router.push(
      user.role === "ADMIN" || user.role === "TEACHER_ASSISTANT"
        ? "/admin"
        : "/hoc-tap",
    );
  }

  async function signInWithAccount(
    targetUsername: string,
    targetPassword: string,
  ) {
    setErrorMsg(null);
    setSuccessMsg(null);
    setBlockedMessage(null);
    setBlockedDevices([]);
    setCanSelfResetDevice(false);
    setSubmitting(true);

    const normalized = targetUsername.trim().toLowerCase();
    const deviceId = getOrCreateDeviceId();

    try {
      const data = await apiFetch<{ user: DemoStudentSession }>(
        "/api/auth/login",
        {
          method: "POST",
          body: JSON.stringify({
            username: normalized,
            password: targetPassword,
            deviceId,
          }),
        },
      );
      redirectAfterLogin(data.user);
    } catch (err) {
      if (err instanceof ApiError && err.status < 500) {
        if (err.code === "DEVICE_LIMIT_REACHED") {
          setBlockedMessage(err.message);
          const payload = err.data as {
            registeredDevices?: string[];
            canSelfReset?: boolean;
          } | null;
          setBlockedDevices(payload?.registeredDevices || []);
          setCanSelfResetDevice(Boolean(payload?.canSelfReset));
        } else {
          setErrorMsg(err.message);
        }
        setSubmitting(false);
        return;
      }

      const demo = DEMO_ACCOUNTS[normalized];
      if (demo && demo.password === targetPassword) {
        redirectAfterLogin(demo.session);
        return;
      }

      setErrorMsg(
        "Không kết nối được máy chủ hoặc sai tài khoản. Vui lòng thử lại nhé.",
      );
      setSubmitting(false);
    }
  }

  async function handleSelfResetAndLogin() {
    setSubmitting(true);
    setErrorMsg(null);
    try {
      const deviceId = getOrCreateDeviceId();
      const data = await apiFetch<{ user: DemoStudentSession; message: string }>(
        "/api/auth/self-reset-device",
        {
          method: "POST",
          body: JSON.stringify({
            username: username.trim().toLowerCase(),
            password,
            deviceId,
          }),
        },
      );
      redirectAfterLogin(data.user);
    } catch (err) {
      setErrorMsg(
        err instanceof Error
          ? err.message
          : "Không thể tự làm mới thiết bị lúc này.",
      );
      setSubmitting(false);
    }
  }

  async function handleRegister(e: React.FormEvent) {
    e.preventDefault();
    if (submitting) return;
    setErrorMsg(null);
    setSuccessMsg(null);
    setSubmitting(true);
    try {
      const deviceId = getOrCreateDeviceId();
      const data = await apiFetch<{ user: DemoStudentSession }>(
        "/api/auth/register",
        {
          method: "POST",
          body: JSON.stringify({
            fullName: regFullName.trim(),
            username: regUsername.trim().toLowerCase(),
            email: regEmail.trim().toLowerCase(),
            phone: regPhone.trim(),
            grade: regGrade,
            password: regPassword,
            deviceId,
          }),
        },
      );
      redirectAfterLogin(data.user);
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : "Không thể đăng ký tài khoản.",
      );
      setSubmitting(false);
    }
  }

  async function handleRequestOtp(e: React.FormEvent) {
    e.preventDefault();
    if (submitting) return;
    setErrorMsg(null);
    setSuccessMsg(null);
    setSubmitting(true);
    try {
      const res = await apiFetch<{ message: string }>(
        "/api/auth/forgot-password",
        {
          method: "POST",
          body: JSON.stringify({ identifier: forgotIdentifier.trim() }),
        },
      );
      setSuccessMsg(res.message);
      setForgotStep("verify");
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : "Không thể gửi mã xác thực.",
      );
    } finally {
      setSubmitting(false);
    }
  }

  async function handleConfirmReset(e: React.FormEvent) {
    e.preventDefault();
    if (submitting) return;
    setErrorMsg(null);
    setSuccessMsg(null);
    setSubmitting(true);
    try {
      const res = await apiFetch<{ message: string }>(
        "/api/auth/reset-password",
        {
          method: "POST",
          body: JSON.stringify({
            identifier: forgotIdentifier.trim(),
            otp: otpCode.trim(),
            newPassword: resetNewPass,
          }),
        },
      );
      setSuccessMsg(res.message);
      setUsername(forgotIdentifier.trim());
      setPassword(resetNewPass);
      setOtpCode("");
      setResetNewPass("");
      setForgotStep("request");
      setMode("login");
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : "Không thể đặt lại mật khẩu.",
      );
    } finally {
      setSubmitting(false);
    }
  }

  function handleLoginSubmit(e: React.FormEvent) {
    e.preventDefault();
    void signInWithAccount(username, password);
  }

  return (
    <div className="editorial-storybook-bg flex min-h-screen flex-col justify-between px-4 py-5 font-sans sm:py-8">
      <div className="mx-auto flex w-full max-w-5xl items-center justify-between gap-2">
        <Link
          href="/"
          className="inline-flex items-center gap-2 font-sans text-[15.5px] font-bold whitespace-nowrap text-[#3B232B] sm:gap-2.5 sm:text-[18px]"
        >
          <span className="flex h-8.5 w-8.5 items-center justify-center rounded-full border border-[rgba(200,159,101,0.5)] bg-[#FFFDFB] text-[13px] text-[#BE4B66] sm:h-9 sm:w-9">
            2T
          </span>
          <span>
            2T <span className="text-[#BE4B66]">CHEM CLASS</span>
          </span>
        </Link>
        <Link
          href="/"
          className="inline-flex shrink-0 items-center gap-1.5 text-[13.5px] font-bold whitespace-nowrap text-[#593D46] transition-colors hover:text-[#BE4B66] sm:text-[14.5px]"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Về Trang chủ</span>
        </Link>
      </div>

      <motion.main
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.55, ease: EDITORIAL_EASE }}
        className="mx-auto my-5 grid w-full max-w-4xl grid-cols-1 overflow-hidden rounded-[22px] border border-[rgba(190,75,102,0.18)] bg-[#FFFDFB] shadow-[0_18px_46px_-18px_rgba(59,35,43,0.14)] sm:my-8 sm:rounded-[26px] lg:grid-cols-12"
      >
        {/* Left: 3-Mode Auth Form (Login / Register / Forgot Password) */}
        <div className="p-5 sm:p-10 lg:col-span-7">
          {/* 3-Mode Segmented Switcher */}
          <div className="grid grid-cols-3 gap-1 rounded-2xl bg-[#F8E9EE] p-1">
            <button
              type="button"
              onClick={() => switchMode("login")}
              className={`cursor-pointer rounded-xl px-2 py-2 text-[12.5px] font-bold transition-all sm:text-[13.5px] ${
                mode === "login"
                  ? "bg-[#BE4B66] text-[#FFFDFB] shadow-xs"
                  : "text-[#593D46] hover:text-[#3B232B]"
              }`}
            >
              Đăng nhập
            </button>
            <button
              type="button"
              onClick={() => switchMode("register")}
              className={`cursor-pointer rounded-xl px-2 py-2 text-[12.5px] font-bold transition-all sm:text-[13.5px] ${
                mode === "register"
                  ? "bg-[#BE4B66] text-[#FFFDFB] shadow-xs"
                  : "text-[#593D46] hover:text-[#3B232B]"
              }`}
            >
              Đăng ký mới
            </button>
            <button
              type="button"
              onClick={() => switchMode("forgot")}
              className={`cursor-pointer rounded-xl px-2 py-2 text-[12.5px] font-bold transition-all sm:text-[13.5px] ${
                mode === "forgot"
                  ? "bg-[#BE4B66] text-[#FFFDFB] shadow-xs"
                  : "text-[#593D46] hover:text-[#3B232B]"
              }`}
            >
              Quên MK
            </button>
          </div>

          {successMsg ? (
            <div className="mt-4 flex items-start gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-[13.5px] font-semibold text-emerald-800">
              <CheckCircle2 className="mt-0.5 h-4.5 w-4.5 shrink-0" />
              <span>{successMsg}</span>
            </div>
          ) : null}

          {errorMsg ? (
            <div className="mt-4 rounded-xl border border-[#BE4B66]/35 bg-[#FDF2F5] px-4 py-3 text-[13.5px] font-semibold text-[#A63A54]">
              {errorMsg}
            </div>
          ) : null}

          {/* MODE 1: LOGIN */}
          {mode === "login" ? (
            <>
              <h1 className="mt-4 font-serif text-[24px] leading-snug font-bold text-[#3B232B] sm:text-[30px]">
                Đăng nhập vào lớp học
              </h1>
              <p className="mt-1 text-[14px] leading-relaxed font-medium text-[#593D46] sm:text-[15px]">
                Dùng <strong>Tên đăng nhập</strong> hoặc <strong>Email</strong> để vào xem video bài giảng và lưu lịch sử luyện đề 3 phần.
              </p>

              {/* 3rd-Device Block Alert + 1-Click Self-Reset (1x/30 days) */}
              {blockedMessage ? (
                <div className="mt-4 rounded-2xl border border-[#BE4B66]/40 bg-[#FDF2F5] p-4">
                  <div className="flex items-start gap-2.5">
                    <AlertTriangle
                      className="mt-0.5 h-5 w-5 shrink-0 text-[#BE4B66]"
                      aria-hidden="true"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="text-[14px] font-bold text-[#3B232B]">
                        Thiết bị thứ 3 bị chặn (Bảo vệ tài khoản)
                      </p>
                      <p className="mt-1 text-[13px] leading-relaxed font-medium text-[#593D46]">
                        {blockedMessage}
                      </p>
                      {blockedDevices.length > 0 ? (
                        <p className="mt-1.5 text-[12px] font-semibold text-[#593D46]">
                          Thiết bị đã đăng ký: {blockedDevices.join(" · ")}
                        </p>
                      ) : null}

                      <div className="mt-3 flex flex-wrap items-center gap-2">
                        {canSelfResetDevice ? (
                          <button
                            type="button"
                            disabled={submitting}
                            onClick={() => void handleSelfResetAndLogin()}
                            className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-[#BE4B66] px-3.5 py-2 text-[12.5px] font-bold text-[#FFFDFB] hover:bg-[#A63A54] disabled:opacity-60"
                          >
                            <RotateCcw className="h-3.5 w-3.5" />
                            <span>Tự làm mới thiết bị &amp; Đăng nhập (1 lần/30 ngày)</span>
                          </button>
                        ) : null}
                        <a
                          href={MAGIC_STATIONS.direct.zalo}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 text-[13px] font-bold text-[#BE4B66] hover:underline"
                        >
                          <MessageCircle className="h-4 w-4" aria-hidden="true" />
                          <span>Nhắn Zalo Cô Thảo</span>
                        </a>
                      </div>
                    </div>
                  </div>
                </div>
              ) : null}

              <form onSubmit={handleLoginSubmit} className="mt-5 space-y-4">
                <div>
                  <label
                    htmlFor="login-username"
                    className="block text-[13.5px] font-bold text-[#3B232B]"
                  >
                    Tên đăng nhập hoặc Email
                  </label>
                  <input
                    id="login-username"
                    type="text"
                    required
                    autoComplete="username"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    placeholder="Ví dụ: baouyen2k9 hoặc email@gmail.com"
                    className="mt-1.5 w-full rounded-xl border border-[rgba(190,75,102,0.24)] bg-[#FCF9F7] px-4 py-3 text-[15px] font-medium text-[#3B232B] placeholder:text-[#7A5C66]"
                  />
                </div>

                <div>
                  <div className="flex items-center justify-between">
                    <label
                      htmlFor="login-password"
                      className="block text-[13.5px] font-bold text-[#3B232B]"
                    >
                      Mật khẩu
                    </label>
                    <button
                      type="button"
                      onClick={() => switchMode("forgot")}
                      className="cursor-pointer text-[12.5px] font-bold text-[#A63A54] hover:underline"
                    >
                      Quên mật khẩu?
                    </button>
                  </div>
                  <div className="relative mt-1.5">
                    <input
                      id="login-password"
                      type={showPassword ? "text" : "password"}
                      required
                      autoComplete="current-password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Nhập mật khẩu"
                      className="w-full rounded-xl border border-[rgba(190,75,102,0.24)] bg-[#FCF9F7] py-3 pr-11 pl-4 text-[15px] font-medium text-[#3B232B] placeholder:text-[#7A5C66]"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((prev) => !prev)}
                      aria-label={showPassword ? "Ẩn mật khẩu" : "Hiện mật khẩu"}
                      className="absolute top-1/2 right-3 -translate-y-1/2 cursor-pointer rounded-lg p-1.5 text-[#593D46] hover:text-[#BE4B66]"
                    >
                      {showPassword ? (
                        <EyeOff className="h-4.5 w-4.5" />
                      ) : (
                        <Eye className="h-4.5 w-4.5" />
                      )}
                    </button>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="btn-shimmer inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#BE4B66] px-5 py-3.5 text-[15px] font-bold text-[#FFFDFB] shadow-[0_12px_26px_-10px_rgba(190,75,102,0.48)] transition-colors hover:bg-[#A63A54] disabled:opacity-65"
                >
                  <LogIn className="h-4.5 w-4.5" aria-hidden="true" />
                  <span>
                    {submitting
                      ? "Đang xác thực thiết bị..."
                      : "Đăng nhập vào lớp học"}
                  </span>
                </button>
              </form>

              <div className="mt-5 flex items-start gap-2.5 rounded-2xl border border-[rgba(190,75,102,0.16)] bg-[#FDF2F5]/65 p-3.5 text-[13px] leading-relaxed font-medium text-[#593D46]">
                <ShieldCheck
                  className="mt-0.5 h-4.5 w-4.5 shrink-0 text-[#BE4B66]"
                  aria-hidden="true"
                />
                <p>
                  <strong className="font-bold text-[#3B232B]">
                    Chống share tài khoản thông minh:
                  </strong>{" "}
                  Tối đa <strong>2 thiết bị</strong>. Đổi máy mới em được tự làm mới miễn phí <strong>1 lần/30 ngày</strong> ngay trên web!
                </p>
              </div>
            </>
          ) : null}

          {/* MODE 2: SELF-REGISTRATION */}
          {mode === "register" ? (
            <>
              <h1 className="mt-4 font-serif text-[24px] leading-snug font-bold text-[#3B232B] sm:text-[29px]">
                Tạo tài khoản học viên miễn phí
              </h1>
              <p className="mt-1 text-[13.5px] leading-relaxed font-medium text-[#593D46]">
                Đăng ký 30 giây để lưu bảng điểm luyện đề 3 phần, tải kho đề PDF và mở khóa bài giảng tự động qua VietQR / Mã kích hoạt.
              </p>

              <form onSubmit={handleRegister} className="mt-4 space-y-3.5">
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <label className="block text-[13px] font-bold text-[#3B232B]">
                      Họ tên học sinh *
                    </label>
                    <input
                      type="text"
                      required
                      value={regFullName}
                      onChange={(e) => setRegFullName(e.target.value)}
                      placeholder="Vd: Trần Minh Anh"
                      className="mt-1 w-full rounded-xl border border-[rgba(190,75,102,0.24)] bg-[#FCF9F7] px-3.5 py-2.5 text-[14.5px] text-[#3B232B]"
                    />
                  </div>
                  <div>
                    <label className="block text-[13px] font-bold text-[#3B232B]">
                      Tên đăng nhập (không dấu) *
                    </label>
                    <input
                      type="text"
                      required
                      minLength={4}
                      value={regUsername}
                      onChange={(e) => setRegUsername(e.target.value)}
                      placeholder="vd: minhanh2k9"
                      className="mt-1 w-full rounded-xl border border-[rgba(190,75,102,0.24)] bg-[#FCF9F7] px-3.5 py-2.5 text-[14.5px] text-[#3B232B]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <label className="block text-[13px] font-bold text-[#3B232B]">
                      Email (để khôi phục mật khẩu) *
                    </label>
                    <input
                      type="email"
                      required
                      value={regEmail}
                      onChange={(e) => setRegEmail(e.target.value)}
                      placeholder="minhanh@gmail.com"
                      className="mt-1 w-full rounded-xl border border-[rgba(190,75,102,0.24)] bg-[#FCF9F7] px-3.5 py-2.5 text-[14.5px] text-[#3B232B]"
                    />
                  </div>
                  <div>
                    <label className="block text-[13px] font-bold text-[#3B232B]">
                      SĐT / Zalo *
                    </label>
                    <input
                      type="tel"
                      required
                      value={regPhone}
                      onChange={(e) => setRegPhone(e.target.value)}
                      placeholder="09xx xxx xxx"
                      className="mt-1 w-full rounded-xl border border-[rgba(190,75,102,0.24)] bg-[#FCF9F7] px-3.5 py-2.5 text-[14.5px] text-[#3B232B]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <label className="block text-[13px] font-bold text-[#3B232B]">
                      Khối lớp hiện tại
                    </label>
                    <select
                      value={regGrade}
                      onChange={(e) =>
                        setRegGrade(
                          e.target.value as
                            | "GRADE_12"
                            | "GRADE_11"
                            | "GRADE_10"
                            | "KHTN",
                        )
                      }
                      className="mt-1 w-full rounded-xl border border-[rgba(190,75,102,0.24)] bg-[#FCF9F7] px-3.5 py-2.5 text-[14.5px] font-semibold text-[#3B232B]"
                    >
                      <option value="GRADE_12">Lớp 12 · 2K9 XPS</option>
                      <option value="GRADE_11">Lớp 11 · 2K10</option>
                      <option value="GRADE_10">Lớp 10 · 2K11</option>
                      <option value="KHTN">Lớp 8 – 9 · KHTN</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-[13px] font-bold text-[#3B232B]">
                      Mật khẩu (tối thiểu 6 ký tự) *
                    </label>
                    <input
                      type="password"
                      required
                      minLength={6}
                      value={regPassword}
                      onChange={(e) => setRegPassword(e.target.value)}
                      placeholder="••••••••"
                      className="mt-1 w-full rounded-xl border border-[rgba(190,75,102,0.24)] bg-[#FCF9F7] px-3.5 py-2.5 text-[14.5px] text-[#3B232B]"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="btn-shimmer mt-1 inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#BE4B66] px-5 py-3 text-[15px] font-bold text-[#FFFDFB] hover:bg-[#A63A54] disabled:opacity-65"
                >
                  <UserPlus className="h-4.5 w-4.5" />
                  <span>
                    {submitting
                      ? "Đang tạo tài khoản..."
                      : "Đăng ký miễn phí & Vào học ngay"}
                  </span>
                </button>
              </form>
            </>
          ) : null}

          {/* MODE 3: FORGOT PASSWORD OTP */}
          {mode === "forgot" ? (
            <>
              <h1 className="mt-4 font-serif text-[24px] leading-snug font-bold text-[#3B232B] sm:text-[29px]">
                Khôi phục mật khẩu qua Email
              </h1>
              <p className="mt-1 text-[13.5px] leading-relaxed font-medium text-[#593D46]">
                Hệ thống gửi mã xác thực 6 số (OTP) tới Email đã gắn với tài khoản của em.
              </p>

              {forgotStep === "request" ? (
                <form onSubmit={handleRequestOtp} className="mt-5 space-y-4">
                  <div>
                    <label className="block text-[13.5px] font-bold text-[#3B232B]">
                      Nhập Email hoặc Tên đăng nhập
                    </label>
                    <input
                      type="text"
                      required
                      value={forgotIdentifier}
                      onChange={(e) => setForgotIdentifier(e.target.value)}
                      placeholder="vd: minhanh@gmail.com hoặc baouyen2k9"
                      className="mt-1.5 w-full rounded-xl border border-[rgba(190,75,102,0.24)] bg-[#FCF9F7] px-4 py-3 text-[15px] text-[#3B232B]"
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="btn-shimmer inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#BE4B66] px-5 py-3 text-[14.5px] font-bold text-[#FFFDFB] hover:bg-[#A63A54] disabled:opacity-65"
                  >
                    <Mail className="h-4 w-4" />
                    <span>{submitting ? "Đang gửi mã..." : "Gửi mã xác thực 6 số"}</span>
                  </button>
                </form>
              ) : (
                <form onSubmit={handleConfirmReset} className="mt-5 space-y-4">
                  <div>
                    <label className="block text-[13.5px] font-bold text-[#3B232B]">
                      Mã OTP 6 chữ số (trong Email)
                    </label>
                    <input
                      type="text"
                      required
                      maxLength={6}
                      value={otpCode}
                      onChange={(e) => setOtpCode(e.target.value)}
                      placeholder="123456"
                      className="mt-1.5 w-full rounded-xl border border-[rgba(190,75,102,0.24)] bg-[#FCF9F7] px-4 py-3 text-center font-mono text-[20px] font-bold tracking-[0.3em] text-[#3B232B]"
                    />
                  </div>
                  <div>
                    <label className="block text-[13.5px] font-bold text-[#3B232B]">
                      Mật khẩu mới (tối thiểu 6 ký tự)
                    </label>
                    <input
                      type="password"
                      required
                      minLength={6}
                      value={resetNewPass}
                      onChange={(e) => setResetNewPass(e.target.value)}
                      placeholder="Nhập mật khẩu mới"
                      className="mt-1.5 w-full rounded-xl border border-[rgba(190,75,102,0.24)] bg-[#FCF9F7] px-4 py-3 text-[15px] text-[#3B232B]"
                    />
                  </div>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => setForgotStep("request")}
                      className="cursor-pointer rounded-xl border border-[rgba(190,75,102,0.22)] px-4 py-3 text-[13.5px] font-bold text-[#593D46]"
                    >
                      Gửi lại
                    </button>
                    <button
                      type="submit"
                      disabled={submitting}
                      className="btn-shimmer flex-1 cursor-pointer rounded-xl bg-[#BE4B66] px-5 py-3 text-[14.5px] font-bold text-[#FFFDFB] hover:bg-[#A63A54] disabled:opacity-65"
                    >
                      {submitting ? "Đang cập nhật..." : "Đặt lại mật khẩu"}
                    </button>
                  </div>
                </form>
              )}
            </>
          ) : null}
        </div>

        {/* Right: Quick Access Demo Panel */}
        <div className="flex flex-col justify-between border-t border-[rgba(190,75,102,0.14)] bg-[#FDF6F8]/80 p-5 sm:p-9 lg:col-span-5 lg:border-t-0 lg:border-l">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FFFDFB] px-3 py-1 text-[12px] font-bold text-[#A63A54] shadow-xs">
              <Sparkles
                className="h-3.5 w-3.5 text-[#C89F65]"
                aria-hidden="true"
              />
              <span>Tài khoản mẫu xem nhanh</span>
            </span>

            <h2 className="mt-3 font-serif text-[20px] font-bold text-[#3B232B] sm:text-[22px]">
              Vào thử ngay với 1 chạm
            </h2>
            <p className="mt-1.5 text-[13.5px] leading-relaxed font-medium text-[#593D46] sm:text-[14.5px]">
              Bấm nhanh để trải nghiệm giao diện Học sinh hoặc Trang quản trị Cô Thảo:
            </p>

            <div className="mt-4 space-y-3">
              <button
                type="button"
                onClick={() => {
                  setMode("login");
                  setUsername("baouyen2k9");
                  setPassword("123456");
                  void signInWithAccount("baouyen2k9", "123456");
                }}
                className="group flex w-full cursor-pointer items-center justify-between gap-3 rounded-2xl border border-[rgba(190,75,102,0.22)] bg-[#FFFDFB] p-3.5 text-left transition-all hover:border-[#BE4B66] hover:shadow-sm sm:p-4"
              >
                <div>
                  <p className="flex items-center gap-1.5 text-[14.5px] font-bold text-[#3B232B] group-hover:text-[#BE4B66]">
                    <UserCheck
                      className="h-4 w-4 text-[#BE4B66]"
                      aria-hidden="true"
                    />
                    <span>Học viên: Nguyễn Bảo Uyên</span>
                  </p>
                  <p className="mt-0.5 text-[12.5px] font-medium text-[#593D46]">
                    Tài khoản: <code>baouyen2k9</code> / <code>123456</code>
                  </p>
                  <p className="mt-1 text-[12px] font-semibold text-[#A63A54]">
                    Vào Cổng học tập &amp; Hồ sơ cá nhân
                  </p>
                </div>
              </button>

              <button
                type="button"
                onClick={() => {
                  setMode("login");
                  setUsername("cothao_admin");
                  setPassword("admin123");
                  void signInWithAccount("cothao_admin", "admin123");
                }}
                className="group flex w-full cursor-pointer items-center justify-between gap-3 rounded-2xl border border-[rgba(200,159,101,0.45)] bg-[#FAF3E3]/75 p-3.5 text-left transition-all hover:border-[#C89F65] hover:bg-[#FAF3E3] sm:p-4"
              >
                <div>
                  <p className="flex items-center gap-1.5 text-[14.5px] font-bold text-[#3B232B]">
                    <KeyRound
                      className="h-4 w-4 text-[#8C6530]"
                      aria-hidden="true"
                    />
                    <span>Quản trị: Cô Huỳnh Thị Thu Thảo</span>
                  </p>
                  <p className="mt-0.5 text-[12.5px] font-medium text-[#593D46]">
                    Tài khoản: <code>cothao_admin</code> / <code>admin123</code>
                  </p>
                  <p className="mt-1 text-[12px] font-semibold text-[#7C5725]">
                    Quản lý HS, VietQR, Voucher, Trợ giảng → /admin
                  </p>
                </div>
              </button>
            </div>
          </div>

          <div className="mt-6 border-t border-[rgba(190,75,102,0.14)] pt-4 text-[13px] font-medium text-[#593D46]">
            Cần Cô hỗ trợ trực tiếp?{" "}
            <a
              href={MAGIC_STATIONS.direct.zalo}
              target="_blank"
              rel="noopener noreferrer"
              className="font-bold text-[#BE4B66] hover:underline"
            >
              Nhắn Zalo Cô Thảo ({MAGIC_STATIONS.direct.hotlineDisplay})
            </a>
          </div>
        </div>
      </motion.main>

      <p className="text-center text-[12.5px] font-semibold text-[#593D46] sm:text-[13.5px]">
        2T Chem Class – GV. Huỳnh Thị Thu Thảo · 391/40 Trần Cao Vân, Đà Nẵng
      </p>
    </div>
  );
}
