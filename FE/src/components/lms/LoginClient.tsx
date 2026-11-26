"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { motion } from "framer-motion";
import {
  AlertTriangle,
  ArrowLeft,
  Eye,
  EyeOff,
  KeyRound,
  LogIn,
  MessageCircle,
  ShieldCheck,
  Sparkles,
  UserCheck,
} from "lucide-react";
import {
  DEMO_ACCOUNTS,
  DEMO_SESSION_STORAGE_KEY,
  type DemoStudentSession,
} from "@/data/lms-mock-data";
import { MAGIC_STATIONS } from "@/data/storybook-data";
import { EDITORIAL_EASE } from "@/components/motion/StorybookMotion";
import { ApiError, apiFetch, getOrCreateDeviceId } from "@/lib/api";

export function LoginClient() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const reason = searchParams.get("reason");

  const [username, setUsername] = useState("baouyen2k9");
  const [password, setPassword] = useState("123456");
  const [showPassword, setShowPassword] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [blockedMessage, setBlockedMessage] = useState<string | null>(null);
  const [blockedDevices, setBlockedDevices] = useState<string[]>([]);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (reason === "session_replaced") {
      setErrorMsg(
        "Tài khoản của em vừa đăng nhập trên thiết bị khác nên phiên học này đã tự động đăng xuất.",
      );
    } else if (reason === "device_reset") {
      setErrorMsg(
        "Cô Thảo vừa reset thiết bị cho tài khoản của em. Vui lòng đăng nhập lại nhé!",
      );
    } else if (reason === "admin_required") {
      setErrorMsg(
        "Trang Quản trị (/admin) chỉ dành cho tài khoản Cô Thảo (Admin). Vui lòng đăng nhập bằng tài khoản cothao_admin!",
      );
    }
  }, [reason]);

  async function signInWithAccount(
    targetUsername: string,
    targetPassword: string,
  ) {
    setErrorMsg(null);
    setBlockedMessage(null);
    setBlockedDevices([]);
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

      try {
        localStorage.setItem(
          DEMO_SESSION_STORAGE_KEY,
          JSON.stringify(data.user),
        );
      } catch {
        // Ignore storage error
      }

      router.push(data.user.role === "ADMIN" ? "/admin" : "/hoc-tap");
    } catch (err) {
      // Nếu BE thực sự trả lỗi nghiệp vụ (401/403/400) -> hiện đúng thông báo từ BE
      if (err instanceof ApiError && err.status < 500) {
        if (err.code === "DEVICE_LIMIT_REACHED") {
          setBlockedMessage(err.message);
          const payload = err.data as { registeredDevices?: string[] } | null;
          setBlockedDevices(payload?.registeredDevices || []);
        } else {
          setErrorMsg(err.message);
        }
        setSubmitting(false);
        return;
      }

      // Fallback sang chế độ Demo UI khi người dùng chỉ chạy FE chưa bật BE/PostgreSQL
      const demo = DEMO_ACCOUNTS[normalized];
      if (demo && demo.password === targetPassword) {
        try {
          localStorage.setItem(
            DEMO_SESSION_STORAGE_KEY,
            JSON.stringify(demo.session),
          );
        } catch {
          // Ignore storage error
        }
        router.push(demo.session.role === "ADMIN" ? "/admin" : "/hoc-tap");
        return;
      }

      setErrorMsg(
        "Không kết nối được máy chủ BE hoặc sai tài khoản. Hãy chắc chắn BE đã chạy hoặc dùng tài khoản Demo bên cạnh.",
      );
      setSubmitting(false);
    }
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    void signInWithAccount(username, password);
  }

  return (
    <div className="editorial-storybook-bg flex min-h-screen flex-col justify-between px-3.5 py-5 font-sans sm:px-4 sm:py-8">
      <div className="mx-auto flex w-full max-w-5xl items-center justify-between gap-2">
        <Link
          href="/"
          className="inline-flex items-center gap-2 font-sans text-[16px] font-bold whitespace-nowrap text-[#3B232B] sm:gap-2.5 sm:text-[18px]"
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
          className="inline-flex items-center gap-1 text-[13.5px] font-bold whitespace-nowrap text-[#593D46] transition-colors hover:text-[#BE4B66] sm:gap-1.5 sm:text-[14.5px]"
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
        {/* Left: Login Form */}
        <div className="p-5 sm:p-10 lg:col-span-7">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[rgba(200,159,101,0.45)] bg-[#FAF3E3] px-3 py-1 text-[12px] font-bold text-[#7C5725] sm:text-[12.5px]">
            <KeyRound
              className="h-3.5 w-3.5 text-[#8C6530]"
              aria-hidden="true"
            />
            <span>Khu vực học viên nội bộ</span>
          </span>

          <h1 className="mt-2.5 font-serif text-[25px] leading-snug font-bold text-[#3B232B] sm:mt-3 sm:text-[30px]">
            Đăng nhập vào lớp học
          </h1>
          <p className="mt-1.5 text-[14px] leading-relaxed font-medium text-[#593D46] sm:text-[15px]">
            Nhập <strong>tên đăng nhập</strong> và <strong>mật khẩu</strong> do Cô Thảo cấp sau khi đăng ký khóa học để xem video bài giảng.
          </p>

          {/* Real or Preview 3rd-Device Block Alert */}
          {blockedMessage ? (
            <div className="mt-5 rounded-2xl border border-[#BE4B66]/40 bg-[#FDF2F5] p-4">
              <div className="flex items-start gap-2.5">
                <AlertTriangle
                  className="mt-0.5 h-5 w-5 shrink-0 text-[#BE4B66]"
                  aria-hidden="true"
                />
                <div>
                  <p className="text-[14.5px] font-bold text-[#3B232B]">
                    Thiết bị thứ 3 bị chặn (Bảo vệ tài khoản)
                  </p>
                  <p className="mt-1 text-[13.5px] leading-relaxed font-medium text-[#593D46]">
                    {blockedMessage}
                  </p>
                  {blockedDevices.length > 0 ? (
                    <p className="mt-1.5 text-[12.5px] font-semibold text-[#593D46]">
                      Thiết bị đã đăng ký: {blockedDevices.join(" · ")}
                    </p>
                  ) : null}
                  <a
                    href={MAGIC_STATIONS.direct.zalo}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-2.5 inline-flex items-center gap-1.5 text-[13.5px] font-bold text-[#BE4B66] hover:underline"
                  >
                    <MessageCircle className="h-4 w-4" aria-hidden="true" />
                    <span>
                      Nhắn Zalo Cô Thảo ({MAGIC_STATIONS.direct.hotlineDisplay})
                    </span>
                  </a>
                </div>
              </div>
            </div>
          ) : null}

          {errorMsg ? (
            <div className="mt-5 rounded-xl border border-[#BE4B66]/35 bg-[#FDF2F5] px-4 py-3 text-[14px] font-semibold text-[#A63A54]">
              {errorMsg}
            </div>
          ) : null}

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div>
              <label
                htmlFor="login-username"
                className="block text-[14px] font-bold text-[#3B232B]"
              >
                Tên đăng nhập (Username)
              </label>
              <input
                id="login-username"
                type="text"
                required
                autoComplete="username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="Ví dụ: baouyen2k9"
                className="mt-1.5 w-full rounded-xl border border-[rgba(190,75,102,0.24)] bg-[#FCF9F7] px-4 py-3 text-[15px] font-medium text-[#3B232B] placeholder:text-[#7A5C66]"
              />
            </div>

            <div>
              <label
                htmlFor="login-password"
                className="block text-[14px] font-bold text-[#3B232B]"
              >
                Mật khẩu
              </label>
              <div className="relative mt-1.5">
                <input
                  id="login-password"
                  type={showPassword ? "text" : "password"}
                  required
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Nhập mật khẩu được cấp"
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
                {submitting ? "Đang xác thực thiết bị..." : "Đăng nhập vào lớp học"}
              </span>
            </button>
          </form>

          <div className="mt-6 flex items-start gap-2.5 rounded-2xl border border-[rgba(190,75,102,0.16)] bg-[#FDF2F5]/65 p-4 text-[13.5px] leading-relaxed font-medium text-[#593D46]">
            <ShieldCheck
              className="mt-0.5 h-4.5 w-4.5 shrink-0 text-[#BE4B66]"
              aria-hidden="true"
            />
            <p>
              <strong className="font-bold text-[#3B232B]">
                Quy định bảo vệ tài khoản:
              </strong>{" "}
              Mỗi tài khoản chỉ dùng tối đa trên <strong>2 thiết bị</strong> và không xem bài giảng cùng lúc trên nhiều máy. Cần đổi máy, nhắn Zalo Cô Thảo reset ngay.
            </p>
          </div>
        </div>

        {/* Right: Quick Access Panel */}
        <div className="flex flex-col justify-between border-t border-[rgba(190,75,102,0.14)] bg-[#FDF6F8]/80 p-5 sm:p-9 lg:col-span-5 lg:border-t-0 lg:border-l">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FFFDFB] px-3 py-1 text-[12px] font-bold text-[#A63A54] shadow-xs">
              <Sparkles
                className="h-3.5 w-3.5 text-[#C89F65]"
                aria-hidden="true"
              />
              <span>Tài khoản mẫu (Khớp với BE Seed)</span>
            </span>

            <h2 className="mt-3 font-serif text-[22px] font-bold text-[#3B232B]">
              Vào thử ngay với 1 chạm
            </h2>
            <p className="mt-1.5 text-[14.5px] leading-relaxed font-medium text-[#593D46]">
              Khi chạy BE + PostgreSQL sẽ đăng nhập bằng JWT HttpOnly Cookie thật; nếu chưa bật DB vẫn tự chuyển sang bản xem trước giao diện:
            </p>

            <div className="mt-5 space-y-3">
              <button
                type="button"
                onClick={() => {
                  setUsername("baouyen2k9");
                  setPassword("123456");
                  void signInWithAccount("baouyen2k9", "123456");
                }}
                className="group flex w-full cursor-pointer items-center justify-between gap-3 rounded-2xl border border-[rgba(190,75,102,0.22)] bg-[#FFFDFB] p-4 text-left transition-all hover:border-[#BE4B66] hover:shadow-sm"
              >
                <div>
                  <p className="flex items-center gap-1.5 text-[15px] font-bold text-[#3B232B] group-hover:text-[#BE4B66]">
                    <UserCheck
                      className="h-4 w-4 text-[#BE4B66]"
                      aria-hidden="true"
                    />
                    <span>Học viên: Nguyễn Bảo Uyên</span>
                  </p>
                  <p className="mt-0.5 text-[13px] font-medium text-[#593D46]">
                    Tài khoản: <code>baouyen2k9</code> / <code>123456</code>
                  </p>
                  <p className="mt-1 text-[12.5px] font-semibold text-[#A63A54]">
                    Đã mở khóa: 2K9 XPS + Hóa 11 → Vào /hoc-tap
                  </p>
                </div>
              </button>

              <button
                type="button"
                onClick={() => {
                  setUsername("cothao_admin");
                  setPassword("admin123");
                  void signInWithAccount("cothao_admin", "admin123");
                }}
                className="group flex w-full cursor-pointer items-center justify-between gap-3 rounded-2xl border border-[rgba(200,159,101,0.45)] bg-[#FAF3E3]/75 p-4 text-left transition-all hover:border-[#C89F65] hover:bg-[#FAF3E3]"
              >
                <div>
                  <p className="flex items-center gap-1.5 text-[15px] font-bold text-[#3B232B]">
                    <KeyRound
                      className="h-4 w-4 text-[#8C6530]"
                      aria-hidden="true"
                    />
                    <span>Quản trị: Cô Huỳnh Thị Thu Thảo</span>
                  </p>
                  <p className="mt-0.5 text-[13px] font-medium text-[#593D46]">
                    Tài khoản: <code>cothao_admin</code> / <code>admin123</code>
                  </p>
                  <p className="mt-1 text-[12.5px] font-semibold text-[#7C5725]">
                    Quản lý HS, Reset thiết bị, Đổi ảnh/Poster năm học → /admin
                  </p>
                </div>
              </button>

              <button
                type="button"
                onClick={() => {
                  setErrorMsg(null);
                  if (blockedMessage) {
                    setBlockedMessage(null);
                    setBlockedDevices([]);
                  } else {
                    setBlockedMessage(
                      "Tài khoản đã đăng nhập đủ 2/2 thiết bị cho phép. Nếu em đổi máy mới, vui lòng nhắn Zalo Cô Thảo (0778 666 762) để Reset thiết bị nhé!",
                    );
                    setBlockedDevices(["Chrome · Windows", "Safari · iPhone"]);
                  }
                }}
                className="w-full cursor-pointer rounded-xl border border-dashed border-[rgba(190,75,102,0.3)] bg-transparent px-4 py-2.5 text-center text-[13.5px] font-bold text-[#593D46] transition-colors hover:bg-[#FCEEF2] hover:text-[#BE4B66]"
              >
                {blockedMessage
                  ? "Ẩn cảnh báo thử chặn thiết bị thứ 3"
                  : "Xem thử cảnh báo chặn thiết bị thứ 3"}
              </button>
            </div>
          </div>

          <div className="mt-6 border-t border-[rgba(190,75,102,0.14)] pt-4 text-[13.5px] font-medium text-[#593D46]">
            Chưa có tài khoản học?{" "}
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

      <p className="text-center text-[13.5px] font-semibold text-[#593D46]">
        2T Chem Class – GV. Huỳnh Thị Thu Thảo · 391/40 Trần Cao Vân, Đà Nẵng
      </p>
    </div>
  );
}
