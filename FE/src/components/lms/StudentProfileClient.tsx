"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Award,
  BookOpen,
  CheckCircle2,
  CreditCard,
  KeyRound,
  Mail,
  MonitorSmartphone,
  Phone,
  RotateCcw,
  Save,
  School,
  ShieldCheck,
  Target,
  Ticket,
  UserCircle2,
  Users,
} from "lucide-react";
import { PortalHeader } from "@/components/lms/PortalHeader";
import type { DemoStudentSession } from "@/data/lms-mock-data";
import { ApiError, apiFetch } from "@/lib/api";

interface ProfileDevice {
  id: string;
  deviceId: string;
  deviceName?: string | null;
  ipAddress?: string | null;
  lastActiveAt?: string | null;
}

interface ProfileEnrollment {
  id: string;
  courseId: string;
  courseSlug: string;
  courseTitle: string;
  enrolledAt: string;
  expiresAt?: string | null;
}

interface ProfileOrder {
  id: string;
  orderCode: string;
  courseTitle: string;
  amount: number;
  durationDays: number;
  status: "PENDING" | "PAID" | "EXPIRED" | "CANCELLED";
  paidAt?: string | null;
  createdAt: string;
}

interface ProfileQuizAttempt {
  id: string;
  quizTitle: string;
  quizSlug: string;
  score: number;
  maxScore: number;
  durationSec: number;
  submittedAt: string;
}

interface StudentProfileData {
  id: string;
  username: string;
  email: string;
  fullName: string;
  phone: string;
  schoolName: string;
  parentName: string;
  parentPhone: string;
  targetGoal: string;
  grade: "GRADE_12" | "GRADE_11" | "GRADE_10" | "KHTN";
  gradeLabel: string;
  role: "STUDENT" | "ADMIN" | "TEACHER_ASSISTANT";
  maxDevices: number;
  currentDeviceId: string;
  canSelfReset: boolean;
  nextResetDays: number;
  lastSelfDeviceResetAt?: string | null;
  createdAt: string;
  devices: ProfileDevice[];
  enrollments: ProfileEnrollment[];
  stats: {
    completedLessonsCount: number;
    quizAttemptsCount: number;
    averageQuizScore: number | null;
  };
  recentQuizAttempts?: ProfileQuizAttempt[];
  recentOrders: ProfileOrder[];
}

function fmtDate(iso?: string | null) {
  if (!iso) return "—";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "—";
  return `${String(d.getDate()).padStart(2, "0")}/${String(d.getMonth() + 1).padStart(2, "0")}/${d.getFullYear()}`;
}

function fmtDateTime(iso?: string | null) {
  if (!iso) return "Gần đây";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "Gần đây";
  return `${String(d.getDate()).padStart(2, "0")}/${String(d.getMonth() + 1).padStart(2, "0")} · ${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
}

export function StudentProfileClient() {
  const router = useRouter();
  const [profile, setProfile] = useState<StudentProfileData | null>(null);
  const [loading, setLoading] = useState(true);
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  // Editable Profile Form
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [grade, setGrade] = useState<"GRADE_12" | "GRADE_11" | "GRADE_10" | "KHTN">("GRADE_12");
  const [gradeLabel, setGradeLabel] = useState("");
  const [schoolName, setSchoolName] = useState("");
  const [parentName, setParentName] = useState("");
  const [parentPhone, setParentPhone] = useState("");
  const [targetGoal, setTargetGoal] = useState("");
  const [savingProfile, setSavingProfile] = useState(false);

  // Change Password Form
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [savingPassword, setSavingPassword] = useState(false);

  // Device Reset & Voucher
  const [resettingDevices, setResettingDevices] = useState(false);
  const [voucherCode, setVoucherCode] = useState("");
  const [redeemingVoucher, setRedeemingVoucher] = useState(false);

  const showFeedback = (type: "success" | "error", text: string) => {
    setFeedback({ type, text });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const loadProfile = useCallback(async () => {
    try {
      const res = await apiFetch<{ profile: StudentProfileData }>(
        "/api/student/profile",
      );
      const p = res.profile;
      setProfile(p);
      setFullName(p.fullName || "");
      setEmail(p.email || "");
      setPhone(p.phone || "");
      setGrade(p.grade || "GRADE_12");
      setGradeLabel(p.gradeLabel || "");
      setSchoolName(p.schoolName || "");
      setParentName(p.parentName || "");
      setParentPhone(p.parentPhone || "");
      setTargetGoal(p.targetGoal || "");
      setLoading(false);
    } catch (err) {
      if (err instanceof ApiError && (err.status === 401 || err.status === 403)) {
        router.replace("/login?next=/ho-so");
        return;
      }
      setLoading(false);
    }
  }, [router]);

  useEffect(() => {
    void loadProfile();
  }, [loadProfile]);

  async function handleSaveProfile(e: React.FormEvent) {
    e.preventDefault();
    if (savingProfile) return;
    setSavingProfile(true);
    setFeedback(null);
    try {
      const res = await apiFetch<{ ok: boolean; message: string }>(
        "/api/student/profile",
        {
          method: "PATCH",
          body: JSON.stringify({
            fullName: fullName.trim(),
            email: email.trim(),
            phone: phone.trim(),
            grade,
            gradeLabel: gradeLabel.trim(),
            schoolName: schoolName.trim(),
            parentName: parentName.trim(),
            parentPhone: parentPhone.trim(),
            targetGoal: targetGoal.trim(),
          }),
        },
      );
      showFeedback("success", res.message || "Đã lưu thông tin cá nhân!");
      await loadProfile();
    } catch (err) {
      showFeedback(
        "error",
        err instanceof Error ? err.message : "Không thể lưu hồ sơ lúc này.",
      );
    } finally {
      setSavingProfile(false);
    }
  }

  async function handleChangePassword(e: React.FormEvent) {
    e.preventDefault();
    if (savingPassword) return;
    if (newPassword.length < 6) {
      showFeedback("error", "Mật khẩu mới cần tối thiểu 6 ký tự.");
      return;
    }
    if (newPassword !== confirmPassword) {
      showFeedback("error", "Mật khẩu xác nhận chưa khớp với mật khẩu mới.");
      return;
    }
    setSavingPassword(true);
    setFeedback(null);
    try {
      const res = await apiFetch<{ ok: boolean; message: string }>(
        "/api/student/change-password",
        {
          method: "POST",
          body: JSON.stringify({ currentPassword, newPassword }),
        },
      );
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      showFeedback("success", res.message || "Đã đổi mật khẩu thành công!");
    } catch (err) {
      showFeedback(
        "error",
        err instanceof Error ? err.message : "Không thể đổi mật khẩu.",
      );
    } finally {
      setSavingPassword(false);
    }
  }

  async function handleSelfResetDevices() {
    if (resettingDevices) return;
    setResettingDevices(true);
    setFeedback(null);
    try {
      const res = await apiFetch<{
        ok: boolean;
        devices: ProfileDevice[];
        message: string;
      }>("/api/student/self-reset-devices", { method: "POST" });
      showFeedback("success", res.message);
      await loadProfile();
    } catch (err) {
      showFeedback(
        "error",
        err instanceof Error ? err.message : "Không thể làm mới thiết bị.",
      );
    } finally {
      setResettingDevices(false);
    }
  }

  async function handleCancelOrder(orderCode: string) {
    try {
      const res = await apiFetch<{ message?: string }>(
        `/api/payments/orders/${encodeURIComponent(orderCode)}/cancel`,
        { method: "POST" },
      );
      showFeedback("success", res.message || `Đã hủy đơn ${orderCode}.`);
      await loadProfile();
    } catch (err) {
      showFeedback(
        "error",
        err instanceof Error ? err.message : "Không thể hủy đơn lúc này.",
      );
    }
  }

  async function handleRedeemVoucher(e: React.FormEvent) {
    e.preventDefault();
    const code = voucherCode.trim().toUpperCase();
    if (!code || redeemingVoucher) return;
    setRedeemingVoucher(true);
    setFeedback(null);
    try {
      const res = await apiFetch<{ ok: boolean; message: string }>(
        "/api/payments/redeem-voucher",
        {
          method: "POST",
          body: JSON.stringify({ code }),
        },
      );
      setVoucherCode("");
      showFeedback("success", res.message);
      await loadProfile();
    } catch (err) {
      showFeedback(
        "error",
        err instanceof Error ? err.message : "Mã kích hoạt không hợp lệ.",
      );
    } finally {
      setRedeemingVoucher(false);
    }
  }

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#FCF9F7] font-sans text-[15px] font-semibold text-[#593D46]">
        Đang tải hồ sơ học viên...
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-[#FCF9F7] px-4 text-center font-sans">
        <p className="text-[16px] font-bold text-[#3B232B]">
          Vui lòng đăng nhập để xem hồ sơ cá nhân của em nhé!
        </p>
        <Link
          href="/login?next=/ho-so"
          className="mt-4 rounded-xl bg-[#BE4B66] px-5 py-2.5 text-[14px] font-bold text-[#FFFDFB]"
        >
          Đến trang Đăng nhập
        </Link>
      </div>
    );
  }

  const headerSession: DemoStudentSession = {
    id: profile.id,
    username: profile.username,
    email: profile.email,
    fullName: profile.fullName,
    phone: profile.phone,
    role: profile.role,
    gradeLabel: profile.gradeLabel || "Học viên 2T Chem",
    enrolledCourseSlugs: profile.enrollments.map((e) => e.courseSlug),
    deviceLabel: `${profile.devices.length}/${profile.maxDevices} thiết bị`,
  };

  const initials = profile.fullName
    .split(" ")
    .filter(Boolean)
    .slice(-2)
    .map((w) => w[0]?.toUpperCase())
    .join("");

  return (
    <div className="min-h-screen bg-[#FCF9F7] pb-20 font-sans">
      <PortalHeader session={headerSession} />

      <main className="mx-auto max-w-6xl px-4 pt-6 sm:px-6 sm:pt-8 lg:px-8">
        {/* TOP PROFILE HERO CARD */}
        <section className="editorial-card relative overflow-hidden rounded-[26px] bg-gradient-to-br from-[#FDF2F5] via-[#FFFDFB] to-[#FAF3E3]/75 p-5 sm:p-7">
          <div className="flex flex-col justify-between gap-5 md:flex-row md:items-center">
            <div className="flex items-center gap-4">
              <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl border-2 border-[rgba(200,159,101,0.55)] bg-[#FFFDFB] font-serif text-[22px] font-bold text-[#BE4B66] shadow-xs sm:h-20 sm:w-20 sm:text-[26px]">
                {initials || "2T"}
              </div>
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-full bg-[#FCEEF2] px-2.5 py-0.5 text-[11.5px] font-bold text-[#A63A54]">
                    {profile.role === "ADMIN"
                      ? "Quản trị · Cô Thảo"
                      : profile.role === "TEACHER_ASSISTANT"
                        ? "Trợ giảng 2T Chem"
                        : "Học viên 2T Chem Class"}
                  </span>
                  <span className="rounded-md bg-[#FFFDFB] px-2 py-0.5 font-mono text-[12px] font-bold text-[#593D46]">
                    @{profile.username}
                  </span>
                </div>
                <h1 className="mt-1 truncate font-serif text-[24px] leading-snug font-bold text-[#3B232B] sm:text-[30px]">
                  {profile.fullName}
                </h1>
                <p className="mt-0.5 text-[13.5px] font-medium text-[#593D46]">
                  {profile.gradeLabel || "Chưa cập nhật khối lớp"}
                  {profile.schoolName ? ` · ${profile.schoolName}` : ""}
                  {profile.targetGoal ? ` · Mục tiêu: ${profile.targetGoal}` : ""}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2.5 text-center sm:gap-3">
              <div className="rounded-2xl border border-[rgba(190,75,102,0.16)] bg-[#FFFDFB] px-3 py-2.5 sm:px-4 sm:py-3">
                <p className="text-[11.5px] font-bold text-[#593D46]">Bài đã học</p>
                <p className="mt-0.5 font-serif text-[20px] font-bold text-[#BE4B66] sm:text-[22px]">
                  {profile.stats.completedLessonsCount}
                </p>
              </div>
              <div className="rounded-2xl border border-[rgba(190,75,102,0.16)] bg-[#FFFDFB] px-3 py-2.5 sm:px-4 sm:py-3">
                <p className="text-[11.5px] font-bold text-[#593D46]">Đề đã luyện</p>
                <p className="mt-0.5 font-serif text-[20px] font-bold text-[#3B232B] sm:text-[22px]">
                  {profile.stats.quizAttemptsCount}
                </p>
              </div>
              <div className="rounded-2xl border border-[rgba(200,159,101,0.45)] bg-[#FAF3E3]/70 px-3 py-2.5 sm:px-4 sm:py-3">
                <p className="text-[11.5px] font-bold text-[#7C5725]">Điểm TB</p>
                <p className="mt-0.5 font-serif text-[20px] font-bold text-[#3B232B] sm:text-[22px]">
                  {profile.stats.averageQuizScore !== null
                    ? profile.stats.averageQuizScore
                    : "—"}
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* FEEDBACK BANNER */}
        {feedback ? (
          <div
            role="status"
            className={`mt-5 flex items-center gap-2.5 rounded-2xl border px-4 py-3 text-[14px] font-bold ${
              feedback.type === "success"
                ? "border-emerald-200 bg-emerald-50 text-emerald-800"
                : "border-rose-200 bg-rose-50 text-[#A63A54]"
            }`}
          >
            <CheckCircle2 className="h-4.5 w-4.5 shrink-0" />
            <span>{feedback.text}</span>
          </div>
        ) : null}

        {/* MAIN 12-COL LAYOUT */}
        <div className="mt-6 grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
          {/* LEFT 7 COLS: PERSONAL INFO + PASSWORD + PAYMENT HISTORY */}
          <div className="space-y-6 lg:col-span-7">
            {/* Personal & Parent Info Form */}
            <form
              onSubmit={handleSaveProfile}
              className="editorial-card space-y-5 rounded-[24px] bg-[#FFFDFB] p-5 sm:p-6"
            >
              <div className="flex items-center justify-between gap-2 border-b border-[rgba(190,75,102,0.12)] pb-3.5">
                <div>
                  <h2 className="flex items-center gap-2 font-sans text-[17.5px] font-bold text-[#3B232B]">
                    <UserCircle2 className="h-5 w-5 text-[#BE4B66]" />
                    <span>Thông tin cá nhân &amp; Phụ huynh</span>
                  </h2>
                  <p className="mt-0.5 text-[13px] font-medium text-[#593D46]">
                    Điền Email để nhận mã OTP tự đặt lại mật khẩu khi cần nhé!
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="prof-name"
                    className="block text-[13px] font-bold text-[#3B232B]"
                  >
                    Họ và tên học sinh <span className="text-[#BE4B66]">*</span>
                  </label>
                  <input
                    id="prof-name"
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-[rgba(190,75,102,0.22)] bg-[#FCF9F7] px-3.5 py-2.5 text-[14px] font-medium text-[#3B232B]"
                  />
                </div>

                <div>
                  <label
                    htmlFor="prof-email"
                    className="flex items-center gap-1 text-[13px] font-bold text-[#3B232B]"
                  >
                    <Mail className="h-3.5 w-3.5 text-[#BE4B66]" />
                    <span>Email (dùng khôi phục mật khẩu)</span>
                  </label>
                  <input
                    id="prof-email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="hocsinh@gmail.com"
                    className="mt-1 w-full rounded-xl border border-[rgba(190,75,102,0.22)] bg-[#FCF9F7] px-3.5 py-2.5 text-[14px] font-medium text-[#3B232B]"
                  />
                </div>

                <div>
                  <label
                    htmlFor="prof-phone"
                    className="flex items-center gap-1 text-[13px] font-bold text-[#3B232B]"
                  >
                    <Phone className="h-3.5 w-3.5 text-[#BE4B66]" />
                    <span>Số điện thoại / Zalo</span>
                  </label>
                  <input
                    id="prof-phone"
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="0905 xxx xxx"
                    className="mt-1 w-full rounded-xl border border-[rgba(190,75,102,0.22)] bg-[#FCF9F7] px-3.5 py-2.5 text-[14px] font-medium text-[#3B232B]"
                  />
                </div>

                <div>
                  <label
                    htmlFor="prof-grade"
                    className="block text-[13px] font-bold text-[#3B232B]"
                  >
                    Khối lớp hiện tại
                  </label>
                  <select
                    id="prof-grade"
                    value={grade}
                    onChange={(e) =>
                      setGrade(
                        e.target.value as
                          | "GRADE_12"
                          | "GRADE_11"
                          | "GRADE_10"
                          | "KHTN",
                      )
                    }
                    className="mt-1 w-full rounded-xl border border-[rgba(190,75,102,0.22)] bg-[#FCF9F7] px-3.5 py-2.5 text-[14px] font-semibold text-[#3B232B]"
                  >
                    <option value="GRADE_12">Lớp 12 · Luyện thi THPT</option>
                    <option value="GRADE_11">Lớp 11</option>
                    <option value="GRADE_10">Lớp 10</option>
                    <option value="KHTN">Lớp 9 · KHTN</option>
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="prof-gradelabel"
                    className="block text-[13px] font-bold text-[#3B232B]"
                  >
                    Nhãn lớp / Khóa
                  </label>
                  <input
                    id="prof-gradelabel"
                    type="text"
                    value={gradeLabel}
                    onChange={(e) => setGradeLabel(e.target.value)}
                    placeholder="vd: Lớp 12 · 2K9 XPS"
                    className="mt-1 w-full rounded-xl border border-[rgba(190,75,102,0.22)] bg-[#FCF9F7] px-3.5 py-2.5 text-[14px] font-medium text-[#3B232B]"
                  />
                </div>

                <div>
                  <label
                    htmlFor="prof-school"
                    className="flex items-center gap-1 text-[13px] font-bold text-[#3B232B]"
                  >
                    <School className="h-3.5 w-3.5 text-[#BE4B66]" />
                    <span>Trường đang theo học</span>
                  </label>
                  <input
                    id="prof-school"
                    type="text"
                    value={schoolName}
                    onChange={(e) => setSchoolName(e.target.value)}
                    placeholder="vd: THPT Phan Châu Trinh, Đà Nẵng"
                    className="mt-1 w-full rounded-xl border border-[rgba(190,75,102,0.22)] bg-[#FCF9F7] px-3.5 py-2.5 text-[14px] font-medium text-[#3B232B]"
                  />
                </div>
              </div>

              <div className="rounded-2xl border border-[rgba(200,159,101,0.4)] bg-[#FAF3E3]/50 p-4">
                <p className="flex items-center gap-1.5 text-[13px] font-bold text-[#7C5725]">
                  <Users className="h-4 w-4" />
                  <span>Thông tin Phụ huynh &amp; Mục tiêu điểm số (để Cô Thảo gửi phiếu báo cáo)</span>
                </p>
                <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <input
                    type="text"
                    value={parentName}
                    onChange={(e) => setParentName(e.target.value)}
                    placeholder="Họ tên Phụ huynh"
                    className="rounded-xl border border-[rgba(190,75,102,0.18)] bg-[#FFFDFB] px-3.5 py-2 text-[13.5px] font-medium text-[#3B232B]"
                  />
                  <input
                    type="tel"
                    value={parentPhone}
                    onChange={(e) => setParentPhone(e.target.value)}
                    placeholder="SĐT / Zalo Phụ huynh"
                    className="rounded-xl border border-[rgba(190,75,102,0.18)] bg-[#FFFDFB] px-3.5 py-2 text-[13.5px] font-medium text-[#3B232B]"
                  />
                </div>
                <div className="mt-3">
                  <label
                    htmlFor="prof-goal"
                    className="flex items-center gap-1 text-[12.5px] font-bold text-[#593D46]"
                  >
                    <Target className="h-3.5 w-3.5 text-[#BE4B66]" />
                    <span>Mục tiêu môn Hóa của em</span>
                  </label>
                  <input
                    id="prof-goal"
                    type="text"
                    value={targetGoal}
                    onChange={(e) => setTargetGoal(e.target.value)}
                    placeholder="vd: Đạt 9+ Hóa thi THPT Quốc gia & đậu ĐH Bách Khoa"
                    className="mt-1 w-full rounded-xl border border-[rgba(190,75,102,0.18)] bg-[#FFFDFB] px-3.5 py-2 text-[13.5px] font-medium text-[#3B232B]"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={savingProfile}
                className="btn-shimmer inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#BE4B66] px-5 py-3 text-[14.5px] font-bold text-[#FFFDFB] hover:bg-[#A63A54] disabled:opacity-60 sm:w-auto"
              >
                <Save className="h-4 w-4" />
                <span>{savingProfile ? "Đang lưu..." : "Lưu hồ sơ cá nhân"}</span>
              </button>
            </form>

            {/* Change Password Card */}
            <form
              onSubmit={handleChangePassword}
              className="editorial-card space-y-4 rounded-[24px] bg-[#FFFDFB] p-5 sm:p-6"
            >
              <h2 className="flex items-center gap-2 font-sans text-[17px] font-bold text-[#3B232B]">
                <KeyRound className="h-4.5 w-4.5 text-[#BE4B66]" />
                <span>Đổi mật khẩu đăng nhập</span>
              </h2>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <input
                  type="password"
                  required
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  placeholder="Mật khẩu hiện tại"
                  className="rounded-xl border border-[rgba(190,75,102,0.22)] bg-[#FCF9F7] px-3.5 py-2.5 text-[14px] font-medium text-[#3B232B]"
                />
                <input
                  type="password"
                  required
                  minLength={6}
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="Mật khẩu mới (>= 6 ký tự)"
                  className="rounded-xl border border-[rgba(190,75,102,0.22)] bg-[#FCF9F7] px-3.5 py-2.5 text-[14px] font-medium text-[#3B232B]"
                />
                <input
                  type="password"
                  required
                  minLength={6}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Nhập lại mật khẩu mới"
                  className="rounded-xl border border-[rgba(190,75,102,0.22)] bg-[#FCF9F7] px-3.5 py-2.5 text-[14px] font-medium text-[#3B232B]"
                />
              </div>

              <button
                type="submit"
                disabled={savingPassword}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-[rgba(200,159,101,0.55)] bg-[#FAF3E3] px-4 py-2.5 text-[13.5px] font-bold text-[#3B232B] hover:bg-[#F3E5C8] disabled:opacity-60"
              >
                <ShieldCheck className="h-4 w-4 text-[#8C6530]" />
                <span>{savingPassword ? "Đang cập nhật..." : "Cập nhật mật khẩu"}</span>
              </button>
            </form>

            {/* Recent Quiz Attempts History */}
            <section className="editorial-card rounded-[24px] bg-[#FFFDFB] p-5 sm:p-6">
              <div className="flex items-center justify-between gap-2">
                <h2 className="flex items-center gap-2 font-sans text-[17px] font-bold text-[#3B232B]">
                  <Award className="h-4.5 w-4.5 text-[#C89F65]" />
                  <span>
                    Lịch sử luyện đề 3 phần ({profile.recentQuizAttempts?.length ?? 0})
                  </span>
                </h2>
                <Link
                  href="/luyen-de"
                  className="text-[13px] font-bold text-[#A63A54] hover:underline"
                >
                  Luyện đề ngay →
                </Link>
              </div>

              {!profile.recentQuizAttempts ||
              profile.recentQuizAttempts.length === 0 ? (
                <p className="mt-3 rounded-xl bg-[#FCF9F7] px-4 py-3 text-[13.5px] font-medium text-[#593D46]">
                  Em chưa nộp bài luyện đề nào. Hãy vào{" "}
                  <Link href="/luyen-de" className="font-bold text-[#A63A54] underline">
                    Phòng luyện đề 3 phần
                  </Link>{" "}
                  để thi thử và lưu điểm tự động vào hồ sơ nhé!
                </p>
              ) : (
                <ul className="mt-3 divide-y divide-[rgba(190,75,102,0.12)]">
                  {profile.recentQuizAttempts.map((att) => (
                    <li
                      key={att.id}
                      className="flex flex-wrap items-center justify-between gap-2 py-3 text-[13.5px]"
                    >
                      <div className="min-w-0">
                        <Link
                          href={`/luyen-de/${att.quizSlug}?attempt=${att.id}`}
                          className="font-bold text-[#3B232B] hover:text-[#BE4B66]"
                        >
                          {att.quizTitle}
                        </Link>
                        <p className="text-[12.5px] font-medium text-[#593D46]">
                          Nộp lúc {fmtDateTime(att.submittedAt)}
                          {att.durationSec > 0
                            ? ` · ${Math.max(1, Math.round(att.durationSec / 60))} phút`
                            : ""}
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <span
                          className={`rounded-full px-3 py-1 font-mono text-[13px] font-bold ${
                            att.score >= 8
                              ? "bg-emerald-50 text-emerald-700"
                              : att.score >= 5
                                ? "bg-[#FAF3E3] text-[#7C5725]"
                                : "bg-rose-50 text-[#A63A54]"
                          }`}
                        >
                          {att.score}/{att.maxScore}đ
                        </span>
                        <Link
                          href={`/luyen-de/${att.quizSlug}?attempt=${att.id}`}
                          className="rounded-lg border border-[rgba(190,75,102,0.22)] bg-[#FCEEF2] px-2.5 py-1 text-[12px] font-bold text-[#A63A54] hover:bg-[#BE4B66] hover:text-white"
                        >
                          Xem lại
                        </Link>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </section>

            {/* Payment Order History */}
            <section className="editorial-card rounded-[24px] bg-[#FFFDFB] p-5 sm:p-6">
              <div className="flex items-center justify-between gap-2">
                <h2 className="flex items-center gap-2 font-sans text-[17px] font-bold text-[#3B232B]">
                  <CreditCard className="h-4.5 w-4.5 text-[#BE4B66]" />
                  <span>Lịch sử thanh toán VietQR ({profile.recentOrders.length})</span>
                </h2>
                <Link
                  href="/hoc-tap"
                  className="text-[13px] font-bold text-[#A63A54] hover:underline"
                >
                  Đăng ký khóa →
                </Link>
              </div>

              {profile.recentOrders.length === 0 ? (
                <p className="mt-3 rounded-xl bg-[#FCF9F7] px-4 py-3 text-[13.5px] font-medium text-[#593D46]">
                  Chưa có giao dịch VietQR nào. Khi em đăng ký hoặc gia hạn khóa học qua VietQR, lịch sử sẽ lưu tại đây.
                </p>
              ) : (
                <ul className="mt-3 divide-y divide-[rgba(190,75,102,0.12)]">
                  {profile.recentOrders.map((ord) => (
                    <li
                      key={ord.id}
                      className="flex flex-wrap items-center justify-between gap-2 py-3 text-[13.5px]"
                    >
                      <div className="min-w-0">
                        <p className="font-bold text-[#3B232B]">
                          {ord.courseTitle}{" "}
                          <span className="font-mono text-[12px] text-[#A63A54]">
                            ({ord.orderCode})
                          </span>
                        </p>
                        <p className="text-[12.5px] font-medium text-[#593D46]">
                          Gói +{ord.durationDays} ngày · Tạo lúc {fmtDateTime(ord.createdAt)}
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-[14px] font-bold text-[#3B232B]">
                          {ord.amount.toLocaleString("vi-VN")}đ
                        </span>
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-[11.5px] font-bold ${
                            ord.status === "PAID"
                              ? "bg-emerald-50 text-emerald-700"
                              : ord.status === "PENDING"
                                ? "bg-[#FAF3E3] text-[#7C5725]"
                                : "bg-slate-100 text-slate-600"
                          }`}
                        >
                          {ord.status === "PAID"
                            ? "Đã thanh toán"
                            : ord.status === "PENDING"
                              ? "Chờ xác nhận"
                              : ord.status === "EXPIRED"
                                ? "Hết hạn (24h)"
                                : "Đã hủy"}
                        </span>
                        {ord.status === "PENDING" ? (
                          <button
                            type="button"
                            onClick={() => void handleCancelOrder(ord.orderCode)}
                            className="cursor-pointer rounded-lg border border-rose-200 px-2 py-0.5 text-[11.5px] font-bold text-[#A63A54] hover:bg-rose-50"
                          >
                            Hủy
                          </button>
                        ) : null}
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          </div>

          {/* RIGHT 5 COLS: DEVICES + VOUCHER + ENROLLED COURSES */}
          <div className="space-y-6 lg:col-span-5">
            {/* Device Security & 30-day Self-Reset */}
            <section className="editorial-card rounded-[24px] bg-[#FFFDFB] p-5 sm:p-6">
              <div className="flex items-center justify-between gap-2">
                <h2 className="flex items-center gap-2 font-sans text-[17px] font-bold text-[#3B232B]">
                  <MonitorSmartphone className="h-4.5 w-4.5 text-[#BE4B66]" />
                  <span>
                    Thiết bị đang gắn ({profile.devices.length}/{profile.maxDevices})
                  </span>
                </h2>
              </div>

              <p className="mt-1.5 text-[13px] leading-relaxed font-medium text-[#593D46]">
                Mỗi tài khoản học trên tối đa {profile.maxDevices} thiết bị. Nếu lỡ xóa Safari/Chrome hoặc đổi điện thoại, em được{" "}
                <strong className="text-[#3B232B]">tự làm mới thiết bị 1 lần mỗi 30 ngày</strong>{" "}
                mà không cần chờ Cô mở khóa.
              </p>

              <ul className="mt-3.5 space-y-2">
                {profile.devices.length === 0 ? (
                  <li className="rounded-xl border border-dashed border-[rgba(190,75,102,0.2)] bg-[#FCF9F7] px-3.5 py-2.5 text-[13px] font-medium text-[#593D46]">
                    Chưa có thiết bị nào được lưu.
                  </li>
                ) : (
                  profile.devices.map((dev) => {
                    const isCurrent = dev.deviceId === profile.currentDeviceId;
                    return (
                      <li
                        key={dev.id}
                        className={`flex items-center justify-between gap-2 rounded-xl border px-3.5 py-2.5 text-[13px] ${
                          isCurrent
                            ? "border-[#BE4B66]/35 bg-[#FCEEF2]/50"
                            : "border-[rgba(190,75,102,0.14)] bg-[#FCF9F7]"
                        }`}
                      >
                        <div className="min-w-0">
                          <p className="truncate font-bold text-[#3B232B]">
                            {dev.deviceName || "Trình duyệt học viên"}
                            {isCurrent ? (
                              <span className="ml-1.5 rounded-full bg-[#BE4B66] px-2 py-0.5 text-[10.5px] font-bold text-white">
                                Máy này
                              </span>
                            ) : null}
                          </p>
                          <p className="text-[12px] font-medium text-[#593D46]">
                            Hoạt động: {fmtDateTime(dev.lastActiveAt)}
                          </p>
                        </div>
                      </li>
                    );
                  })
                )}
              </ul>

              <div className="mt-4">
                <button
                  type="button"
                  disabled={!profile.canSelfReset || resettingDevices || profile.devices.length <= 1}
                  onClick={() => void handleSelfResetDevices()}
                  className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl border border-[rgba(200,159,101,0.55)] bg-[#FAF3E3] px-4 py-2.5 text-[13.5px] font-bold text-[#7C5725] transition-colors hover:bg-[#F3E5C8] disabled:cursor-not-allowed disabled:opacity-55"
                >
                  <RotateCcw className="h-4 w-4" />
                  <span>
                    {resettingDevices
                      ? "Đang gỡ thiết bị cũ..."
                      : !profile.canSelfReset
                        ? `Còn ${profile.nextResetDays} ngày mới tự reset lại được`
                        : profile.devices.length <= 1
                          ? "Chỉ đang gắn 1 máy hiện tại"
                          : "Gỡ thiết bị cũ (chỉ giữ máy này)"}
                  </span>
                </button>
              </div>
            </section>

            {/* Offline Activation Voucher Redemption */}
            <form
              onSubmit={handleRedeemVoucher}
              className="editorial-card space-y-3 rounded-[24px] bg-[#FFFDFB] p-5 sm:p-6"
            >
              <h2 className="flex items-center gap-2 font-sans text-[17px] font-bold text-[#3B232B]">
                <Ticket className="h-4.5 w-4.5 text-[#BE4B66]" />
                <span>Nhập mã kích hoạt khóa học</span>
              </h2>
              <p className="text-[13px] font-medium text-[#593D46]">
                Dành cho học sinh lớp trực tiếp tại Đà Nẵng hoặc có mã ưu đãi Cô Thảo phát.
              </p>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={voucherCode}
                  onChange={(e) => setVoucherCode(e.target.value.toUpperCase())}
                  placeholder="VD: 2TCHEM-A1B2C3"
                  className="min-w-0 flex-1 rounded-xl border border-[rgba(190,75,102,0.25)] bg-[#FCF9F7] px-3.5 py-2.5 font-mono text-[14px] font-bold uppercase text-[#3B232B]"
                />
                <button
                  type="submit"
                  disabled={redeemingVoucher || !voucherCode.trim()}
                  className="btn-shimmer shrink-0 cursor-pointer rounded-xl bg-[#BE4B66] px-4 py-2.5 text-[13.5px] font-bold text-[#FFFDFB] hover:bg-[#A63A54] disabled:opacity-55"
                >
                  {redeemingVoucher ? "..." : "Kích hoạt"}
                </button>
              </div>
            </form>

            {/* Enrolled Courses & Tuition Expiry */}
            <section className="editorial-card rounded-[24px] bg-[#FFFDFB] p-5 sm:p-6">
              <div className="flex items-center justify-between gap-2">
                <h2 className="flex items-center gap-2 font-sans text-[17px] font-bold text-[#3B232B]">
                  <BookOpen className="h-4.5 w-4.5 text-[#BE4B66]" />
                  <span>Khóa học của em ({profile.enrollments.length})</span>
                </h2>
                <Link
                  href="/hoc-tap"
                  className="text-[12.5px] font-bold text-[#A63A54] hover:underline"
                >
                  Vào học →
                </Link>
              </div>

              {profile.enrollments.length === 0 ? (
                <div className="mt-3 rounded-xl bg-[#FCF9F7] p-4 text-[13.5px] font-medium text-[#593D46]">
                  Em chưa đăng ký khóa học trả phí nào. Em vẫn có thể vào{" "}
                  <Link href="/luyen-de" className="font-bold text-[#A63A54] underline">
                    Phòng Luyện đề miễn phí
                  </Link>{" "}
                  hoặc mở khóa nhanh bằng VietQR tại{" "}
                  <Link href="/hoc-tap" className="font-bold text-[#A63A54] underline">
                    Lớp học
                  </Link>
                  .
                </div>
              ) : (
                <ul className="mt-3 space-y-2.5">
                  {profile.enrollments.map((en) => {
                    const expDate = en.expiresAt ? new Date(en.expiresAt) : null;
                    const isExpired =
                      expDate !== null && expDate.getTime() < Date.now();
                    return (
                      <li
                        key={en.id}
                        className="flex items-center justify-between gap-3 rounded-xl border border-[rgba(190,75,102,0.14)] bg-[#FCF9F7] p-3.5"
                      >
                        <div className="min-w-0">
                          <Link
                            href={`/hoc-tap/${en.courseSlug}`}
                            className="block truncate text-[14px] font-bold text-[#3B232B] hover:text-[#BE4B66]"
                          >
                            {en.courseTitle}
                          </Link>
                          <p className="mt-0.5 text-[12px] font-semibold text-[#593D46]">
                            {expDate
                              ? isExpired
                                ? `Đã hết hạn ngày ${fmtDate(en.expiresAt)}`
                                : `Hạn đến ${fmtDate(en.expiresAt)}`
                              : "Quyền học không giới hạn"}
                          </p>
                        </div>
                        <span
                          className={`inline-flex shrink-0 items-center gap-1 rounded-full px-2.5 py-0.5 text-[11.5px] font-bold ${
                            isExpired
                              ? "bg-rose-100 text-[#A63A54]"
                              : "bg-emerald-50 text-emerald-700"
                          }`}
                        >
                          <Award className="h-3 w-3" />
                          <span>{isExpired ? "Cần gia hạn" : "Đang mở"}</span>
                        </span>
                      </li>
                    );
                  })}
                </ul>
              )}
            </section>
          </div>
        </div>
      </main>
    </div>
  );
}
