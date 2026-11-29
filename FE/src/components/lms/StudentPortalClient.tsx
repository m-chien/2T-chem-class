"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import {
  AlertTriangle,
  ArrowRight,
  Award,
  BookOpen,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  FileHeart,
  FlaskConical,
  Lock,
  MessageCircle,
  PlayCircle,
  QrCode,
  Sparkles,
  Ticket,
  UserCircle2,
} from "lucide-react";
import {
  DEMO_ACCOUNTS,
  DEMO_PROGRESS_STORAGE_KEY,
  DEMO_SESSION_STORAGE_KEY,
  LMS_COURSES,
  type DemoStudentSession,
  type LmsCourse,
} from "@/data/lms-mock-data";
import { BRAND_IMAGES, MAGIC_STATIONS } from "@/data/storybook-data";
import { ApiError, apiFetch } from "@/lib/api";
import type { VietQrConfig } from "@/lib/vietqr";
import { PortalHeader } from "@/components/lms/PortalHeader";
import { VietQrCard } from "@/components/lms/VietQrCard";
import { CourseCheckoutModal } from "@/components/lms/CourseCheckoutModal";

const DEFAULT_COMPLETED_LESSONS = [
  "ls-12-1-1",
  "ls-12-1-2",
  "ls-11-1-1",
];

interface ApiPortalCourse {
  id: string;
  slug: string;
  title: string;
  description?: string | null;
  grade: "GRADE_12" | "GRADE_11" | "GRADE_10" | "KHTN";
  cohortTag?: string | null;
  schedule?: string | null;
  thumbnailUrl?: string | null;
  expiresAt?: string | null;
  daysRemaining?: number | null;
  chapters: Array<{
    id: string;
    title: string;
    lessons: Array<{
      id: string;
      title: string;
      durationLabel?: string | null;
      durationSec?: number | null;
      isFreePreview?: boolean;
    }>;
  }>;
}

interface PortalCourseWithExpiry extends LmsCourse {
  expiresAt?: string | null;
  daysRemaining?: number | null;
}

interface QuizHistoryEntry {
  id: string;
  quizTitle: string;
  quizSlug: string;
  score: number;
  maxScore: number;
  submittedAt: string;
}

interface ParentReportBrief {
  id: string;
  shareToken: string;
  monthLabel: string;
  createdAt: string;
}

const GRADE_TAG_MAP: Record<ApiPortalCourse["grade"], string> = {
  GRADE_12: "Hóa 12",
  GRADE_11: "Hóa 11",
  GRADE_10: "Hóa 10",
  KHTN: "KHTN 8–9",
};

function mapApiCourseToLms(c: ApiPortalCourse): PortalCourseWithExpiry {
  const fallback = LMS_COURSES.find((m) => m.slug === c.slug);
  return {
    id: c.id,
    slug: c.slug,
    title: c.title,
    gradeTag: GRADE_TAG_MAP[c.grade] ?? "Hóa học",
    cohortTag: c.cohortTag || fallback?.cohortTag || "2T Chem",
    teacherName: "Cô Huỳnh Thị Thu Thảo",
    schedule: c.schedule || fallback?.schedule || "Lịch học linh hoạt + Video HD",
    thumbnailSrc:
      c.thumbnailUrl || fallback?.thumbnailSrc || BRAND_IMAGES.schedulePoster,
    description:
      c.description ||
      fallback?.description ||
      "Khóa học Hóa học cùng Cô Thu Thảo – 2T Chem Class.",
    expiresAt: c.expiresAt ?? null,
    daysRemaining: c.daysRemaining ?? null,
    chapters: c.chapters.map((ch) => ({
      id: ch.id,
      title: ch.title,
      lessons: ch.lessons.map((ls) => ({
        id: ls.id,
        title: ls.title,
        durationLabel: ls.durationLabel || "45:00",
        durationSec: ls.durationSec || 2700,
        bunnyVideoId: "",
        summary: "",
        keyFormulas: [],
        isFreePreview: Boolean(ls.isFreePreview),
      })),
    })),
  };
}

export function StudentPortalClient() {
  const router = useRouter();
  const [session, setSession] = useState<DemoStudentSession>(
    DEMO_ACCOUNTS.baouyen2k9.session,
  );
  const [completedIds, setCompletedIds] = useState<string[]>(
    DEFAULT_COMPLETED_LESSONS,
  );
  const [liveEnrolled, setLiveEnrolled] = useState<
    PortalCourseWithExpiry[] | null
  >(null);
  const [expiredCourses, setExpiredCourses] = useState<
    PortalCourseWithExpiry[]
  >([]);
  const [liveLocked, setLiveLocked] = useState<PortalCourseWithExpiry[] | null>(
    null,
  );
  const [vietQrConfig, setVietQrConfig] = useState<VietQrConfig | null>(null);
  const [quizHistory, setQuizHistory] = useState<QuizHistoryEntry[]>([]);
  const [parentReports, setParentReports] = useState<ParentReportBrief[]>([]);
  const [isLiveMode, setIsLiveMode] = useState(false);
  const [checkoutCourse, setCheckoutCourse] = useState<{
    id: string;
    title: string;
    slug: string;
  } | null>(null);
  const [voucherInput, setVoucherInput] = useState("");
  const [voucherMsg, setVoucherMsg] = useState<{
    ok: boolean;
    text: string;
  } | null>(null);
  const [redeemingVoucher, setRedeemingVoucher] = useState(false);
  const [refreshTick, setRefreshTick] = useState(0);

  useEffect(() => {
    let active = true;

    async function hydrateFromBackend() {
      try {
        const [meRes, coursesRes] = await Promise.all([
          apiFetch<{ user: DemoStudentSession }>("/api/auth/me"),
          apiFetch<{
            enrolledCourses: ApiPortalCourse[];
            expiredCourses?: ApiPortalCourse[];
            lockedCourses: ApiPortalCourse[];
            completedLessonIds: string[];
            vietQrConfig?: VietQrConfig;
            quizHistory?: QuizHistoryEntry[];
            parentReports?: ParentReportBrief[];
          }>("/api/student/courses"),
        ]);

        if (!active) return;

        setSession(meRes.user);
        setLiveEnrolled(coursesRes.enrolledCourses.map(mapApiCourseToLms));
        setExpiredCourses(
          (coursesRes.expiredCourses || []).map(mapApiCourseToLms),
        );
        setLiveLocked(coursesRes.lockedCourses.map(mapApiCourseToLms));
        setCompletedIds(coursesRes.completedLessonIds);
        if (coursesRes.vietQrConfig) setVietQrConfig(coursesRes.vietQrConfig);
        if (coursesRes.quizHistory) setQuizHistory(coursesRes.quizHistory);
        if (coursesRes.parentReports)
          setParentReports(coursesRes.parentReports);
        setIsLiveMode(true);

        try {
          localStorage.setItem(
            DEMO_SESSION_STORAGE_KEY,
            JSON.stringify(meRes.user),
          );
        } catch {
          // Ignore storage error
        }
      } catch (err) {
        if (!active) return;

        if (
          err instanceof ApiError &&
          (err.status === 401 || err.status === 403)
        ) {
          try {
            localStorage.removeItem(DEMO_SESSION_STORAGE_KEY);
          } catch {
            // Ignore
          }
          if (err.code === "SESSION_REPLACED") {
            router.replace("/login?reason=session_replaced");
            return;
          }
          if (err.code === "DEVICE_RESET") {
            router.replace("/login?reason=device_reset");
            return;
          }
          router.replace("/login");
          return;
        }

        // Backend đang tắt -> giữ chế độ Demo localStorage
        try {
          const savedSession = localStorage.getItem(DEMO_SESSION_STORAGE_KEY);
          if (savedSession) {
            const parsed = JSON.parse(savedSession) as DemoStudentSession;
            if (parsed && parsed.username) {
              setSession(parsed);
            }
          }
          const savedProgress = localStorage.getItem(DEMO_PROGRESS_STORAGE_KEY);
          if (savedProgress) {
            const parsedProgress = JSON.parse(savedProgress) as string[];
            if (Array.isArray(parsedProgress)) {
              setCompletedIds(parsedProgress);
            }
          }
        } catch {
          // Ignore storage error
        }
      }
    }

    void hydrateFromBackend();
    return () => {
      active = false;
    };
  }, [router, refreshTick]);

  async function handleQuickRedeemVoucher(e: React.FormEvent) {
    e.preventDefault();
    if (!voucherInput.trim() || redeemingVoucher) return;
    setRedeemingVoucher(true);
    setVoucherMsg(null);
    try {
      const res = await apiFetch<{ ok: boolean; message: string }>(
        "/api/payments/redeem-voucher",
        {
          method: "POST",
          body: JSON.stringify({ code: voucherInput.trim() }),
        },
      );
      setVoucherInput("");
      setVoucherMsg({ ok: true, text: res.message });
      setRefreshTick((t) => t + 1);
    } catch (err) {
      setVoucherMsg({
        ok: false,
        text:
          err instanceof Error ? err.message : "Mã kích hoạt chưa hợp lệ.",
      });
    } finally {
      setRedeemingVoucher(false);
    }
  }

  const { enrolledCourses, lockedCourses } = useMemo<{
    enrolledCourses: PortalCourseWithExpiry[];
    lockedCourses: PortalCourseWithExpiry[];
  }>(() => {
    if (liveEnrolled !== null && liveLocked !== null) {
      return { enrolledCourses: liveEnrolled, lockedCourses: liveLocked };
    }
    const enrolled: PortalCourseWithExpiry[] = LMS_COURSES.filter((c) =>
      session.enrolledCourseSlugs.includes(c.slug),
    );
    const locked: PortalCourseWithExpiry[] = LMS_COURSES.filter(
      (c) => !session.enrolledCourseSlugs.includes(c.slug),
    );
    return { enrolledCourses: enrolled, lockedCourses: locked };
  }, [liveEnrolled, liveLocked, session.enrolledCourseSlugs]);

  const expiringSoon = useMemo(
    () =>
      enrolledCourses.filter(
        (c) =>
          typeof c.daysRemaining === "number" &&
          c.daysRemaining > 0 &&
          c.daysRemaining <= 7,
      ),
    [enrolledCourses],
  );

  // Quick resume target: first uncompleted lesson of first enrolled course
  const resumeTarget = useMemo(() => {
    const firstCourse = enrolledCourses[0];
    if (!firstCourse) return null;
    const allLessons = firstCourse.chapters.flatMap((ch) =>
      ch.lessons.map((ls) => ({ ...ls, chapterTitle: ch.title })),
    );
    const nextLesson =
      allLessons.find((ls) => !completedIds.includes(ls.id)) ?? allLessons[0];
    return nextLesson ? { course: firstCourse, lesson: nextLesson } : null;
  }, [enrolledCourses, completedIds]);

  const chronologicalQuizHistory = useMemo(
    () => [...quizHistory].reverse().slice(-6),
    [quizHistory],
  );

  return (
    <div className="min-h-screen bg-[#FCF9F7] font-sans">
      <PortalHeader session={session} />

      <main className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-10 lg:px-8 lg:py-12">
        {/* Welcome Editorial Header */}
        <section className="flex flex-col justify-between gap-4 border-b border-[rgba(190,75,102,0.14)] pb-6 sm:pb-8 md:flex-row md:items-end">
          <div>
            <p className="text-[12.5px] font-bold text-[#A63A54] sm:text-[14px]">
              {session.gradeLabel} · {session.deviceLabel}
              {!isLiveMode ? " · Chế độ xem thử UI" : ""}
            </p>
            <h1 className="mt-1 font-serif text-[24px] leading-snug font-bold text-[#3B232B] sm:text-[36px]">
              Chào {session.fullName}, hôm nay mình học tiếp nhé!
            </h1>
            <p className="mt-1.5 text-[14px] font-medium text-[#593D46] sm:mt-2 sm:text-[15px]">
              Toàn bộ video bài giảng, tài liệu PDF và phòng luyện đề 3 phần của em đều nằm gọn tại đây.
            </p>
          </div>

          <div className="no-scrollbar -mx-4 flex flex-nowrap gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:gap-2.5 sm:px-0 sm:pb-0">
            <Link
              href="/luyen-de"
              className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-xl bg-[#FCEEF2] px-3.5 py-2 text-[13.5px] font-bold text-[#A63A54] transition-colors hover:bg-[#BE4B66] hover:text-[#FFFDFB] sm:px-4 sm:py-2.5 sm:text-[14px]"
            >
              <ClipboardCheck className="h-4 w-4" aria-hidden="true" />
              <span>Luyện đề 3 phần</span>
            </Link>
            <Link
              href="/cong-cu-hoa"
              className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-xl border border-[rgba(200,159,101,0.55)] bg-[#FAF3E3] px-3.5 py-2 text-[13.5px] font-bold text-[#3B232B] transition-colors hover:bg-[#F3E5C8] sm:px-4 sm:py-2.5 sm:text-[14px]"
            >
              <FlaskConical className="h-4 w-4 text-[#8C6530]" aria-hidden="true" />
              <span>Flashcard &amp; Tính M</span>
            </Link>
            <Link
              href="/ho-so"
              className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-xl border border-[rgba(190,75,102,0.22)] bg-[#FFFDFB] px-3.5 py-2 text-[13.5px] font-bold text-[#3B232B] transition-colors hover:bg-[#FDF2F5] sm:px-4 sm:py-2.5 sm:text-[14px]"
            >
              <UserCircle2 className="h-4 w-4 text-[#BE4B66]" aria-hidden="true" />
              <span>Hồ sơ cá nhân</span>
            </Link>
            <Link
              href="/tai-lieu"
              className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-xl border border-[rgba(190,75,102,0.22)] bg-[#FFFDFB] px-3.5 py-2 text-[13.5px] font-bold text-[#3B232B] transition-colors hover:bg-[#FDF2F5] sm:px-4 sm:py-2.5 sm:text-[14px]"
            >
              <BookOpen className="h-4 w-4 text-[#BE4B66]" aria-hidden="true" />
              <span>Kho đề PDF</span>
            </Link>
          </div>
        </section>

        {/* 7-Day Tuition Expiry Reminder Banner */}
        {expiringSoon.length > 0 ? (
          <section className="mt-6 rounded-2xl border border-amber-300 bg-amber-50/85 p-5">
            <div className="flex items-start gap-3">
              <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-700" />
              <div className="flex-1 text-[14px] font-medium text-amber-950">
                <p className="font-bold">
                  Nhắc nhẹ gia hạn học phí sắp đến hạn:
                </p>
                <p className="mt-1">
                  {expiringSoon
                    .map((c) => `${c.title} (còn ${c.daysRemaining} ngày)`)
                    .join(" · ")}
                  . Em có thể nhắn Zalo Cô Thảo để gia hạn liền mạch không gián đoạn việc học nhé!
                </p>
              </div>
            </div>
          </section>
        ) : null}

        {/* Expired Courses Renewal Section with VietQR */}
        {expiredCourses.length > 0 && vietQrConfig ? (
          <section className="mt-7 space-y-4">
            <h2 className="font-serif text-[22px] font-bold text-[#A63A54]">
              Khóa học cần gia hạn học phí ({expiredCourses.length})
            </h2>
            {expiredCourses.map((course) => (
              <VietQrCard
                key={course.id}
                config={vietQrConfig}
                studentUsername={session.username}
                courseTitle={course.title}
              />
            ))}
          </section>
        ) : null}

        {/* Quick Continue-Watching Strip */}
        {resumeTarget ? (
          <section className="mt-8">
            <div className="editorial-card flex flex-col justify-between gap-5 rounded-[22px] bg-gradient-to-r from-[#FDF2F5]/90 via-[#FFFDFB] to-[#FAF3E3]/65 p-6 sm:flex-row sm:items-center sm:px-8">
              <div className="min-w-0">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FFFDFB] px-3 py-0.5 text-[12px] font-bold text-[#A63A54] shadow-xs">
                  <Sparkles className="h-3.5 w-3.5 text-[#C89F65]" aria-hidden="true" />
                  <span>Bài học tiếp theo gợi ý cho em</span>
                </span>
                <p className="mt-2.5 text-[13.5px] font-bold text-[#593D46]">
                  {resumeTarget.course.title} · {resumeTarget.lesson.chapterTitle}
                </p>
                <h2 className="mt-1 font-sans text-[19px] leading-snug font-bold text-[#3B232B] sm:text-[21px]">
                  {resumeTarget.lesson.title}
                </h2>
              </div>

              <Link
                href={`/hoc-tap/${resumeTarget.course.slug}?lesson=${resumeTarget.lesson.id}`}
                className="btn-shimmer inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-[#BE4B66] px-6 py-3 text-[15px] font-bold text-[#FFFDFB] shadow-[0_10px_24px_-10px_rgba(190,75,102,0.45)] transition-colors hover:bg-[#A63A54]"
              >
                <PlayCircle className="h-4.5 w-4.5" aria-hidden="true" />
                <span>Học tiếp bài này</span>
              </Link>
            </div>
          </section>
        ) : null}

        {/* Quiz Score Trend & Parent Reports Strip */}
        {chronologicalQuizHistory.length > 0 || parentReports.length > 0 ? (
          <section className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-12">
            {chronologicalQuizHistory.length > 0 ? (
              <div className="editorial-card rounded-2xl bg-[#FFFDFB] p-6 lg:col-span-8">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h2 className="flex items-center gap-2 font-sans text-[17px] font-bold text-[#3B232B]">
                    <Award className="h-4.5 w-4.5 text-[#C89F65]" />
                    <span>Tiến bộ điểm luyện đề 3 phần của em</span>
                  </h2>
                  <Link
                    href="/luyen-de"
                    className="text-[13px] font-bold text-[#BE4B66] hover:underline"
                  >
                    Làm thêm đề mới →
                  </Link>
                </div>

                <div className="mt-5 grid grid-cols-3 gap-3 sm:grid-cols-6">
                  {chronologicalQuizHistory.map((item, idx) => {
                    const heightPct = Math.max(
                      18,
                      Math.min(100, Math.round((item.score / 10) * 100)),
                    );
                    return (
                      <Link
                        key={item.id}
                        href={`/luyen-de/${item.quizSlug}?attempt=${item.id}`}
                        title={`Xem lại chi tiết: ${item.quizTitle}`}
                        className="group flex flex-col items-center gap-1.5 rounded-xl bg-[#FCF9F7] p-2.5 text-center hover:bg-[#FDF2F5]"
                      >
                        <span className="font-serif text-[17px] font-bold text-[#BE4B66]">
                          {item.score}
                        </span>
                        <div className="flex h-20 w-8 items-end overflow-hidden rounded-lg bg-[#FCEEF2]">
                          <div
                            className="w-full rounded-t-md bg-gradient-to-t from-[#BE4B66] to-[#C89F65] transition-all"
                            style={{ height: `${heightPct}%` }}
                          />
                        </div>
                        <span className="line-clamp-1 text-[11px] font-semibold text-[#593D46]">
                          Lần {idx + 1}
                        </span>
                      </Link>
                    );
                  })}
                </div>
              </div>
            ) : null}

            {parentReports.length > 0 ? (
              <div className="editorial-card rounded-2xl bg-[#FFFDFB] p-6 lg:col-span-4">
                <h2 className="flex items-center gap-2 font-sans text-[17px] font-bold text-[#3B232B]">
                  <FileHeart className="h-4.5 w-4.5 text-[#BE4B66]" />
                  <span>Phiếu nhận xét từ Cô Thảo</span>
                </h2>
                <ul className="mt-4 space-y-2.5">
                  {parentReports.map((rep) => (
                    <li key={rep.id}>
                      <Link
                        href={`/bao-cao/${rep.shareToken}`}
                        className="flex items-center justify-between rounded-xl border border-[rgba(200,159,101,0.45)] bg-[#FAF3E3]/60 px-4 py-3 text-[13.5px] font-bold text-[#3B232B] hover:bg-[#FAF3E3]"
                      >
                        <span>{rep.monthLabel}</span>
                        <span className="text-[#A63A54]">Xem phiếu →</span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}
          </section>
        ) : null}

        {/* Enrolled Courses List */}
        <section className="mt-11">
          <h2 className="font-serif text-[24px] font-bold text-[#3B232B] sm:text-[26px]">
            Khóa học đã được Cô Thảo mở quyền ({enrolledCourses.length})
          </h2>

          {enrolledCourses.length === 0 ? (
            <div className="editorial-card mt-5 rounded-2xl bg-[#FFFDFB] p-8 text-center">
              <p className="text-[17px] font-bold text-[#3B232B]">
                Tài khoản chưa có khóa học đang hoạt động.
              </p>
              <p className="mt-1.5 text-[14.5px] font-medium text-[#593D46]">
                Em nhắn Zalo Cô Thảo ({MAGIC_STATIONS.direct.hotlineDisplay}) để cô mở khóa lớp em đã đăng ký nhé!
              </p>
            </div>
          ) : (
            <div className="mt-5 space-y-5">
              {enrolledCourses.map((course) => {
                const allLessons = course.chapters.flatMap((ch) => ch.lessons);
                const doneCount = allLessons.filter((ls) =>
                  completedIds.includes(ls.id),
                ).length;
                const pct =
                  allLessons.length > 0
                    ? Math.round((doneCount / allLessons.length) * 100)
                    : 0;

                return (
                  <article
                    key={course.id}
                    className="editorial-card group overflow-hidden rounded-[22px] bg-[#FFFDFB] transition-shadow hover:shadow-[0_16px_36px_-14px_rgba(190,75,102,0.18)]"
                  >
                    <div className="grid grid-cols-1 md:grid-cols-12">
                      <div className="relative aspect-[16/9] bg-[#FCEEF2] md:col-span-4 md:aspect-auto">
                        <Image
                          src={course.thumbnailSrc}
                          alt={course.title}
                          fill
                          sizes="(max-width: 768px) 94vw, 360px"
                          className="object-cover"
                        />
                        <span className="absolute top-3 left-3 rounded-full bg-[#FFFDFB]/94 px-3 py-1 text-[12px] font-bold text-[#A63A54] shadow-xs">
                          {course.gradeTag} · {course.cohortTag}
                        </span>
                      </div>

                      <div className="flex flex-col justify-between p-4.5 sm:p-7 md:col-span-8">
                        <div>
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <h3 className="font-sans text-[18.5px] leading-snug font-bold text-[#3B232B] sm:text-[21px]">
                              {course.title}
                            </h3>
                            <div className="flex flex-wrap items-center gap-2">
                              {typeof course.daysRemaining === "number" ? (
                                <span
                                  className={`rounded-full px-2.5 py-1 text-[12px] font-bold ${
                                    course.daysRemaining <= 7
                                      ? "bg-amber-100 text-amber-800"
                                      : "bg-[#FAF3E3] text-[#7C5725]"
                                  }`}
                                >
                                  Hạn còn {course.daysRemaining} ngày
                                </span>
                              ) : null}
                              <span className="inline-flex items-center gap-1 rounded-full bg-[#FCEEF2] px-3 py-1 text-[12.5px] font-bold text-[#A63A54]">
                                <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                                <span>
                                  {doneCount}/{allLessons.length} bài ({pct}%)
                                </span>
                              </span>
                            </div>
                          </div>

                          <p className="mt-2 text-[14.5px] leading-relaxed font-medium text-[#593D46]">
                            {course.description}
                          </p>

                          <p className="mt-3 inline-flex items-center gap-1.5 text-[13.5px] font-semibold text-[#593D46]">
                            <Clock className="h-4 w-4 text-[#BE4B66]" aria-hidden="true" />
                            <span>{course.schedule}</span>
                          </p>

                          <div className="mt-4 h-2 w-full overflow-hidden rounded-full bg-[#FCEEF2]">
                            <div
                              className="h-full rounded-full bg-gradient-to-r from-[#BE4B66] to-[#C89F65] transition-all duration-500"
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                        </div>

                        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-[rgba(190,75,102,0.12)] pt-4">
                          <span className="text-[13.5px] font-semibold text-[#593D46]">
                            Gồm {course.chapters.length} chương · {allLessons.length} video bài giảng + PDF
                          </span>

                          <div className="flex w-full flex-wrap items-center gap-2 sm:w-auto">
                            <button
                              type="button"
                              onClick={() =>
                                setCheckoutCourse({
                                  id: course.id,
                                  title: course.title,
                                  slug: course.slug,
                                })
                              }
                              className="inline-flex flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-[rgba(200,159,101,0.55)] bg-[#FAF3E3] px-4 py-2.5 text-[13.5px] font-bold text-[#7C5725] transition-colors hover:bg-[#F3E5C8] sm:flex-none"
                            >
                              <QrCode className="h-4 w-4" aria-hidden="true" />
                              <span>Gia hạn thêm</span>
                            </button>
                            <Link
                              href={`/hoc-tap/${course.slug}`}
                              className="btn-shimmer inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-[#BE4B66] px-5 py-2.5 text-[14.5px] font-bold text-[#FFFDFB] transition-colors hover:bg-[#A63A54] sm:flex-none"
                            >
                              <span>Vào xem bài giảng</span>
                              <ArrowRight className="h-4 w-4" aria-hidden="true" />
                            </Link>
                          </div>
                        </div>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>

        {/* Locked / Other Available Courses */}
        {lockedCourses.length > 0 ? (
          <section className="mt-14">
            <h2 className="font-serif text-[22px] font-bold text-[#3B232B]">
              Các khóa học khác tại 2T Chem Class
            </h2>
            <div className="mt-4 space-y-3">
              {lockedCourses.map((course) => (
                <div
                  key={course.id}
                  className="flex flex-col justify-between gap-4 rounded-2xl border border-[rgba(190,75,102,0.14)] bg-[#FFFDFB]/80 px-6 py-4.5 sm:flex-row sm:items-center"
                >
                  <div className="flex items-start gap-3">
                    <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#FAF3E3] text-[#8C6530]">
                      <Lock className="h-4 w-4" aria-hidden="true" />
                    </span>
                    <div>
                      <p className="text-[16px] font-bold text-[#3B232B]">
                        {course.title}
                      </p>
                      <p className="mt-0.5 text-[14px] font-medium text-[#593D46]">
                        {course.schedule}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    {course.chapters.some((ch) =>
                      ch.lessons.some((ls) => ls.isFreePreview),
                    ) ? (
                      <Link
                        href={`/hoc-tap/${course.slug}`}
                        className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-xl border border-emerald-300 bg-emerald-50 px-3.5 py-2 text-[13px] font-bold text-emerald-800 transition-colors hover:bg-emerald-100 sm:text-[13.5px]"
                      >
                        <PlayCircle className="h-4 w-4" aria-hidden="true" />
                        <span>Học thử miễn phí</span>
                      </Link>
                    ) : null}
                    <button
                      type="button"
                      onClick={() =>
                        setCheckoutCourse({
                          id: course.id,
                          title: course.title,
                          slug: course.slug,
                        })
                      }
                      className="btn-shimmer inline-flex shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-xl bg-[#BE4B66] px-4 py-2 text-[13px] font-bold text-[#FFFDFB] transition-colors hover:bg-[#A63A54] sm:text-[13.5px]"
                    >
                      <QrCode className="h-4 w-4" aria-hidden="true" />
                      <span>Mở khóa VietQR</span>
                    </button>
                    <a
                      href={MAGIC_STATIONS.direct.zalo}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-xl border border-[rgba(190,75,102,0.24)] bg-[#FCEEF2]/80 px-3.5 py-2 text-[13px] font-bold text-[#A63A54] transition-colors hover:bg-[#FCEEF2] sm:text-[13.5px]"
                    >
                      <MessageCircle className="h-4 w-4" aria-hidden="true" />
                      <span>Hỏi Cô Zalo</span>
                    </a>
                  </div>
                </div>
              ))}
            </div>
          </section>
        ) : null}

        {/* Quick Activation Voucher Card */}
        <section className="mt-8">
          <form
            onSubmit={handleQuickRedeemVoucher}
            className="editorial-card flex flex-col justify-between gap-4 rounded-2xl bg-gradient-to-r from-[#FAF3E3]/70 via-[#FFFDFB] to-[#FDF2F5]/60 p-5 sm:flex-row sm:items-center"
          >
            <div className="min-w-0">
              <p className="flex items-center gap-1.5 text-[15px] font-bold text-[#3B232B]">
                <Ticket className="h-4.5 w-4.5 text-[#8C6530]" />
                <span>Có mã kích hoạt khóa học (Voucher) từ Cô Thảo?</span>
              </p>
              <p className="mt-0.5 text-[13px] font-medium text-[#593D46]">
                Nhập mã kích hoạt (dành cho học sinh lớp trực tiếp Đà Nẵng hoặc học bổng) để mở khóa tức thì:
              </p>
              {voucherMsg ? (
                <p
                  className={`mt-1.5 text-[13px] font-bold ${
                    voucherMsg.ok ? "text-emerald-700" : "text-[#A63A54]"
                  }`}
                >
                  {voucherMsg.text}
                </p>
              ) : null}
            </div>
            <div className="flex shrink-0 gap-2">
              <input
                type="text"
                value={voucherInput}
                onChange={(e) => setVoucherInput(e.target.value.toUpperCase())}
                placeholder="VD: 2TCHEM-A1B2C3"
                className="w-44 rounded-xl border border-[rgba(200,159,101,0.5)] bg-[#FFFDFB] px-3 py-2 font-mono text-[13.5px] font-bold text-[#3B232B] uppercase sm:w-48"
              />
              <button
                type="submit"
                disabled={redeemingVoucher}
                className="cursor-pointer rounded-xl bg-[#3B232B] px-4 py-2 text-[13.5px] font-bold text-[#FFFDFB] hover:bg-[#BE4B66] disabled:opacity-60"
              >
                {redeemingVoucher ? "..." : "Kích hoạt"}
              </button>
            </div>
          </form>
        </section>
      </main>

      <CourseCheckoutModal
        course={checkoutCourse}
        onClose={() => setCheckoutCourse(null)}
        onPaidSuccess={() => setRefreshTick((t) => t + 1)}
      />
    </div>
  );
}
