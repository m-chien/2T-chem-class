"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  ArrowLeft,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Download,
  FileText,
  ImagePlus,
  Lock,
  MessageCircle,
  NotebookPen,
  PlayCircle,
  QrCode,
  RotateCcw,
  Save,
  Search,
  Send,
} from "lucide-react";
import {
  DEMO_ACCOUNTS,
  DEMO_NOTES_STORAGE_KEY,
  DEMO_PROGRESS_STORAGE_KEY,
  DEMO_SESSION_STORAGE_KEY,
  type DemoStudentSession,
  type LmsCourse,
} from "@/data/lms-mock-data";
import { BRAND_IMAGES, MAGIC_STATIONS } from "@/data/storybook-data";
import { ApiError, apiFetch } from "@/lib/api";
import type { VietQrConfig } from "@/lib/vietqr";
import { PortalHeader } from "@/components/lms/PortalHeader";
import { BunnyWatermarkPlayer } from "@/components/lms/BunnyWatermarkPlayer";
import { VietQrCard } from "@/components/lms/VietQrCard";
import { CourseCheckoutModal } from "@/components/lms/CourseCheckoutModal";
import { ChemText } from "@/components/quiz/ChemText";

interface LessonQaItem {
  id: string;
  videoTimestamp?: string | null;
  content: string;
  imageUrl?: string | null;
  teacherReply?: string | null;
  replyImageUrl?: string | null;
  repliedBy?: string | null;
  repliedAt?: string | null;
  createdAt: string;
  user: {
    id: string;
    fullName: string;
    gradeLabel?: string | null;
  };
}

interface CourseClassroomClientProps {
  slug: string;
  fallbackCourse: LmsCourse | null;
}

type LessonTab = "summary" | "notes" | "ask";

interface ClassroomApiResponse {
  course: {
    id: string;
    slug: string;
    title: string;
    grade: string;
    cohortTag?: string | null;
    schedule?: string | null;
    isPreviewOnly?: boolean;
    chapters: Array<{
      id: string;
      title: string;
      lessons: Array<{
        id: string;
        title: string;
        description?: string | null;
        keyFormulas?: string[];
        durationSec?: number | null;
        durationLabel?: string | null;
        bunnyVideoId?: string | null;
        embedUrl?: string | null;
        attachmentUrl?: string | null;
        attachmentName?: string | null;
        isFreePreview?: boolean;
        isLocked?: boolean;
      }>;
    }>;
  };
  completedLessonIds: string[];
  personalNotesMap: Record<string, string>;
  watchedSecMap?: Record<string, number>;
  watermark: {
    fullName: string;
    phone: string;
    username: string;
  };
}

const WATCHED_STORAGE_KEY = "2tchem_watched_sec_v1";

function formatClockMmSs(totalSec: number): string {
  const safe = Math.max(0, Math.floor(totalSec));
  const hrs = Math.floor(safe / 3600);
  const mins = Math.floor((safe % 3600) / 60);
  const secs = safe % 60;
  if (hrs > 0) {
    return `${hrs}:${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
  }
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

function parseTimestampToSec(raw?: string | null): number | null {
  if (!raw) return null;
  const cleaned = raw.trim().replace(/[^\d:]/g, "");
  if (!cleaned) return null;
  const parts = cleaned.split(":").map((n) => Number(n));
  if (parts.some((n) => Number.isNaN(n))) return null;
  if (parts.length === 2) return parts[0] * 60 + parts[1];
  if (parts.length === 3) return parts[0] * 3600 + parts[1] * 60 + parts[2];
  if (parts.length === 1 && parts[0] > 0) return parts[0] * 60;
  return null;
}

export function CourseClassroomClient({
  slug,
  fallbackCourse,
}: CourseClassroomClientProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const requestedLessonId = searchParams.get("lesson");
  const requestedTab = searchParams.get("tab");

  const [course, setCourse] = useState<LmsCourse | null>(fallbackCourse);
  const [isPreviewOnly, setIsPreviewOnly] = useState(false);
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [reloadTick, setReloadTick] = useState(0);
  const [loadingCourse, setLoadingCourse] = useState(!fallbackCourse);
  const [notEnrolledMessage, setNotEnrolledMessage] = useState<string | null>(
    null,
  );
  const [expiredPayload, setExpiredPayload] = useState<{
    message: string;
    courseTitle: string;
    vietQrConfig: VietQrConfig;
  } | null>(null);
  const [isLiveMode, setIsLiveMode] = useState(false);

  // Lesson Q&A state (Hỏi bài kèm ảnh chụp vở ngay dưới video)
  const [qaList, setQaList] = useState<LessonQaItem[]>([]);
  const [qaContent, setQaContent] = useState("");
  const [qaTimestamp, setQaTimestamp] = useState("");
  const [qaImageUrl, setQaImageUrl] = useState("");
  const [qaUploading, setQaUploading] = useState(false);
  const [qaSubmitting, setQaSubmitting] = useState(false);
  const [qaToast, setQaToast] = useState<string | null>(null);

  const [session, setSession] = useState<DemoStudentSession>(
    DEMO_ACCOUNTS.baouyen2k9.session,
  );
  const [activeLessonId, setActiveLessonId] = useState<string>("");
  const [openChapters, setOpenChapters] = useState<Record<string, boolean>>({});
  const [completedIds, setCompletedIds] = useState<string[]>([
    "ls-12-1-1",
    "ls-12-1-2",
    "ls-11-1-1",
  ]);
  const [activeTab, setActiveTab] = useState<LessonTab>("summary");
  const [notesMap, setNotesMap] = useState<Record<string, string>>({});
  const [watchedSecMap, setWatchedSecMap] = useState<Record<string, number>>({});
  const [seekRequest, setSeekRequest] = useState<{
    sec: number;
    nonce: number;
  } | null>(null);
  const [lessonSearch, setLessonSearch] = useState("");
  const [qaOnlyMine, setQaOnlyMine] = useState(false);
  const [noteSavedToast, setNoteSavedToast] = useState(false);
  const [pdfNotice, setPdfNotice] = useState(false);

  const handleAuthRedirect = useCallback(
    (err: ApiError) => {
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
    },
    [router],
  );

  // Hydrate course, Bunny signed embed URLs, progress & personal notes from BE
  useEffect(() => {
    let active = true;

    async function hydrateClassroom() {
      try {
        const [meRes, data] = await Promise.all([
          apiFetch<{ user: DemoStudentSession }>("/api/auth/me"),
          apiFetch<ClassroomApiResponse>(
            `/api/student/courses/${encodeURIComponent(slug)}`,
          ),
        ]);

        if (!active) return;

        const mappedCourse: LmsCourse = {
          id: data.course.id,
          slug: data.course.slug,
          title: data.course.title,
          gradeTag: data.course.grade,
          cohortTag: data.course.cohortTag || "2T Chem",
          teacherName: "Cô Huỳnh Thị Thu Thảo",
          schedule: data.course.schedule || "Video bài giảng HD",
          thumbnailSrc: BRAND_IMAGES.schedulePoster,
          description: "",
          chapters: data.course.chapters.map((ch) => ({
            id: ch.id,
            title: ch.title,
            lessons: ch.lessons.map((ls) => ({
              id: ls.id,
              title: ls.title,
              durationLabel: ls.durationLabel || "45:00",
              durationSec: ls.durationSec || 2700,
              bunnyVideoId: ls.bunnyVideoId || "",
              embedUrl: ls.embedUrl ?? null,
              summary:
                ls.description ||
                "Bài giảng chi tiết giúp học sinh hiểu sâu bản chất và tránh bẫy thường gặp.",
              keyFormulas: Array.isArray(ls.keyFormulas) ? ls.keyFormulas : [],
              attachmentUrl: ls.attachmentUrl ?? null,
              attachmentName: ls.attachmentName || undefined,
              isFreePreview: Boolean(ls.isFreePreview),
              isLocked: Boolean(ls.isLocked),
            })),
          })),
        };

        setSession({
          ...meRes.user,
          fullName: data.watermark.fullName || meRes.user.fullName,
          phone: data.watermark.phone || meRes.user.phone,
          username: data.watermark.username || meRes.user.username,
        });
        setCourse(mappedCourse);
        setIsPreviewOnly(Boolean(data.course.isPreviewOnly));
        setCompletedIds(data.completedLessonIds);
        setNotesMap(data.personalNotesMap);
        if (data.watchedSecMap) {
          setWatchedSecMap(data.watchedSecMap);
        }
        setOpenChapters(
          Object.fromEntries(mappedCourse.chapters.map((ch) => [ch.id, true])),
        );
        setIsLiveMode(true);
        setNotEnrolledMessage(null);
        setLoadingCourse(false);
      } catch (err) {
        if (!active) return;

        if (err instanceof ApiError) {
          if (err.status === 401) {
            handleAuthRedirect(err);
            return;
          }
          if (err.status === 403 && err.code === "ENROLLMENT_EXPIRED") {
            const payload = err.data as {
              courseTitle?: string;
              vietQrConfig?: VietQrConfig;
            } | null;
            if (payload?.vietQrConfig) {
              setExpiredPayload({
                message: err.message,
                courseTitle: payload.courseTitle || slug,
                vietQrConfig: payload.vietQrConfig,
              });
            } else {
              setNotEnrolledMessage(err.message);
            }
            setLoadingCourse(false);
            return;
          }
          if (err.status === 403 && err.code === "NOT_ENROLLED") {
            setNotEnrolledMessage(err.message);
            setLoadingCourse(false);
            return;
          }
          if (err.status === 404) {
            setCourse(null);
            setLoadingCourse(false);
            return;
          }
        }

        // BE offline -> fallback về chế độ Demo localStorage
        setLoadingCourse(false);
        if (fallbackCourse) {
          setOpenChapters(
            Object.fromEntries(
              fallbackCourse.chapters.map((ch) => [ch.id, true]),
            ),
          );
        }
        try {
          const savedSession = localStorage.getItem(DEMO_SESSION_STORAGE_KEY);
          if (savedSession) {
            const parsed = JSON.parse(savedSession) as DemoStudentSession;
            if (parsed?.username) setSession(parsed);
          }
          const savedProgress = localStorage.getItem(DEMO_PROGRESS_STORAGE_KEY);
          if (savedProgress) {
            const parsed = JSON.parse(savedProgress) as string[];
            if (Array.isArray(parsed)) setCompletedIds(parsed);
          }
          const savedNotes = localStorage.getItem(DEMO_NOTES_STORAGE_KEY);
          if (savedNotes) {
            setNotesMap(JSON.parse(savedNotes) as Record<string, string>);
          }
          const savedWatched = localStorage.getItem(WATCHED_STORAGE_KEY);
          if (savedWatched) {
            setWatchedSecMap(JSON.parse(savedWatched) as Record<string, number>);
          }
        } catch {
          // Ignore storage restrictions
        }
      }
    }

    hydrateClassroom();
    return () => {
      active = false;
    };
  }, [slug, fallbackCourse, handleAuthRedirect, reloadTick]);

  const flatLessons = useMemo(
    () =>
      course
        ? course.chapters.flatMap((chapter) =>
            chapter.lessons.map((lesson) => ({
              ...lesson,
              chapterId: chapter.id,
              chapterTitle: chapter.title,
            })),
          )
        : [],
    [course],
  );

  useEffect(() => {
    if (flatLessons.length === 0) return;
    if (requestedLessonId) {
      const fromUrl = flatLessons.find((l) => l.id === requestedLessonId);
      if (fromUrl) {
        setActiveLessonId(fromUrl.id);
        if (requestedTab === "ask" || requestedTab === "notes" || requestedTab === "summary") {
          setActiveTab(requestedTab);
        }
        return;
      }
    }
    setActiveLessonId((prev) => {
      if (prev && flatLessons.some((l) => l.id === prev)) return prev;
      const firstUnlocked =
        flatLessons.find((l) => !l.isLocked) ?? flatLessons[0];
      return firstUnlocked.id;
    });
  }, [flatLessons, requestedLessonId, requestedTab]);

  useEffect(() => {
    setPdfNotice(false);
    setNoteSavedToast(false);
    setQaToast(null);
    if (!isLiveMode || !activeLessonId) return;
    let active = true;
    apiFetch<{ questions: LessonQaItem[] }>(
      `/api/student/lessons/${encodeURIComponent(activeLessonId)}/questions`,
    )
      .then((res) => {
        if (active && Array.isArray(res.questions)) {
          setQaList(res.questions);
        }
      })
      .catch(() => null);
    return () => {
      active = false;
    };
  }, [activeLessonId, isLiveMode]);

  async function handleUploadQaImage(file?: File) {
    if (!file) return;
    setQaUploading(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      const uploaded = await apiFetch<{ url: string }>(
        "/api/student/upload-question-image",
        {
          method: "POST",
          body: fd,
        },
      );
      setQaImageUrl(uploaded.url);
    } catch (err) {
      setQaToast(
        err instanceof Error ? err.message : "Không thể tải ảnh chụp vở.",
      );
    } finally {
      setQaUploading(false);
    }
  }

  async function handleSubmitQuestion(e: React.FormEvent) {
    e.preventDefault();
    if (!qaContent.trim() || !activeLessonId || qaSubmitting) return;
    setQaSubmitting(true);
    setQaToast(null);
    try {
      if (isLiveMode) {
        const res = await apiFetch<{ question: LessonQaItem }>(
          `/api/student/lessons/${encodeURIComponent(activeLessonId)}/questions`,
          {
            method: "POST",
            body: JSON.stringify({
              content: qaContent.trim(),
              videoTimestamp: qaTimestamp.trim() || undefined,
              imageUrl: qaImageUrl || undefined,
            }),
          },
        );
        setQaList((prev) => [res.question, ...prev]);
      } else {
        setQaList((prev) => [
          {
            id: `qa-${Date.now()}`,
            content: qaContent.trim(),
            videoTimestamp: qaTimestamp.trim() || null,
            imageUrl: qaImageUrl || null,
            createdAt: new Date().toISOString(),
            user: {
              id: session.id,
              fullName: session.fullName,
              gradeLabel: session.gradeLabel,
            },
          },
          ...prev,
        ]);
      }
      setQaContent("");
      setQaTimestamp("");
      setQaImageUrl("");
      setQaToast("Đã gửi câu hỏi tới Cô Thảo! Cô sẽ vào giải đáp sớm nhất nhé.");
    } catch (err) {
      if (err instanceof ApiError && err.status === 401) {
        handleAuthRedirect(err);
        return;
      }
      setQaToast(err instanceof Error ? err.message : "Lỗi gửi câu hỏi.");
    } finally {
      setQaSubmitting(false);
    }
  }

  if (loadingCourse) {
    return (
      <div className="min-h-screen bg-[#FCF9F7] font-sans">
        <PortalHeader session={session} />
        <div className="flex min-h-[60vh] items-center justify-center text-[15px] font-semibold text-[#593D46]">
          Đang mở phòng học &amp; xác thực tài khoản...
        </div>
      </div>
    );
  }

  if (expiredPayload) {
    return (
      <div className="min-h-screen bg-[#FCF9F7] font-sans">
        <PortalHeader session={session} />
        <main className="mx-auto max-w-2xl px-4 py-14">
          <div className="editorial-card space-y-5 rounded-[24px] bg-[#FFFDFB] p-7">
            <div className="text-center">
              <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-amber-100 text-amber-800">
                <Lock className="h-6 w-6" aria-hidden="true" />
              </span>
              <h1 className="mt-3 font-serif text-[25px] font-bold text-[#3B232B]">
                Khóa học cần gia hạn học phí
              </h1>
              <p className="mt-1.5 text-[15px] font-medium text-[#593D46]">
                {expiredPayload.message}
              </p>
            </div>
            <VietQrCard
              config={expiredPayload.vietQrConfig}
              studentUsername={session.username}
              courseTitle={expiredPayload.courseTitle}
            />
            <div className="text-center">
              <Link
                href="/hoc-tap"
                className="inline-flex items-center gap-1.5 text-[14px] font-bold text-[#A63A54] hover:underline"
              >
                <ArrowLeft className="h-4 w-4" />
                <span>Quay lại danh sách khóa học</span>
              </Link>
            </div>
          </div>
        </main>
      </div>
    );
  }

  if (notEnrolledMessage) {
    return (
      <div className="min-h-screen bg-[#FCF9F7] font-sans">
        <PortalHeader session={session} />
        <main className="mx-auto max-w-xl px-4 py-16 text-center">
          <div className="editorial-card rounded-[24px] bg-[#FFFDFB] p-8">
            <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#FAF3E3] text-[#8C6530]">
              <Lock className="h-6 w-6" aria-hidden="true" />
            </span>
            <h1 className="mt-4 font-serif text-[24px] font-bold text-[#3B232B]">
              Khóa học chưa được mở quyền
            </h1>
            <p className="mt-2.5 text-[15px] leading-relaxed font-medium text-[#593D46]">
              {notEnrolledMessage}
            </p>
            <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
              <a
                href={MAGIC_STATIONS.direct.zalo}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-shimmer inline-flex items-center justify-center gap-2 rounded-xl bg-[#BE4B66] px-5 py-2.5 text-[14.5px] font-bold text-[#FFFDFB] hover:bg-[#A63A54]"
              >
                <MessageCircle className="h-4 w-4" aria-hidden="true" />
                <span>Nhắn Zalo Cô Thảo</span>
              </a>
              <Link
                href="/hoc-tap"
                className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-[rgba(190,75,102,0.24)] bg-[#FCF9F7] px-5 py-2.5 text-[14.5px] font-bold text-[#3B232B] hover:bg-[#FCEEF2]"
              >
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                <span>Về danh sách khóa học</span>
              </Link>
            </div>
          </div>
        </main>
      </div>
    );
  }

  if (!course || flatLessons.length === 0) {
    return (
      <div className="min-h-screen bg-[#FCF9F7] font-sans">
        <PortalHeader session={session} />
        <main className="mx-auto max-w-xl px-4 py-16 text-center">
          <div className="editorial-card rounded-[24px] bg-[#FFFDFB] p-8">
            <h1 className="font-serif text-[24px] font-bold text-[#3B232B]">
              Khóa học hiện chưa có bài giảng
            </h1>
            <p className="mt-2 text-[15px] font-medium text-[#593D46]">
              Cô Thảo đang cập nhật video bài giảng cho lớp này. Em quay lại sau nhé!
            </p>
            <Link
              href="/hoc-tap"
              className="mt-6 inline-flex items-center gap-1.5 rounded-xl bg-[#BE4B66] px-5 py-2.5 text-[14.5px] font-bold text-[#FFFDFB] hover:bg-[#A63A54]"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              <span>Quay lại cổng học tập</span>
            </Link>
          </div>
        </main>
      </div>
    );
  }

  const activeIndex = Math.max(
    0,
    flatLessons.findIndex((l) => l.id === activeLessonId),
  );
  const activeLesson = flatLessons[activeIndex] ?? flatLessons[0];
  const prevLesson = activeIndex > 0 ? flatLessons[activeIndex - 1] : null;
  const nextLesson =
    activeIndex < flatLessons.length - 1 ? flatLessons[activeIndex + 1] : null;

  const isCompleted = completedIds.includes(activeLesson.id);
  const completedCount = flatLessons.filter((l) =>
    completedIds.includes(l.id),
  ).length;
  const progressPct = Math.round(
    (completedCount / Math.max(1, flatLessons.length)) * 100,
  );

  async function toggleComplete() {
    const nextCompleted = !completedIds.includes(activeLesson.id);
    const nextList = nextCompleted
      ? [...completedIds, activeLesson.id]
      : completedIds.filter((id) => id !== activeLesson.id);

    setCompletedIds(nextList);

    if (isLiveMode) {
      try {
        await apiFetch(
          `/api/student/lessons/${encodeURIComponent(activeLesson.id)}/progress`,
          {
            method: "POST",
            body: JSON.stringify({ isCompleted: nextCompleted }),
          },
        );
      } catch (err) {
        if (err instanceof ApiError && err.status === 401) {
          handleAuthRedirect(err);
        }
      }
      return;
    }

    try {
      localStorage.setItem(DEMO_PROGRESS_STORAGE_KEY, JSON.stringify(nextList));
    } catch {
      // Ignore storage error
    }
  }

  async function saveCurrentNote() {
    const content = notesMap[activeLesson.id] ?? "";

    if (isLiveMode) {
      try {
        await apiFetch(
          `/api/student/lessons/${encodeURIComponent(activeLesson.id)}/progress`,
          {
            method: "POST",
            body: JSON.stringify({ personalNote: content }),
          },
        );
      } catch (err) {
        if (err instanceof ApiError && err.status === 401) {
          handleAuthRedirect(err);
          return;
        }
      }
    } else {
      try {
        localStorage.setItem(DEMO_NOTES_STORAGE_KEY, JSON.stringify(notesMap));
      } catch {
        // Ignore storage error
      }
    }

    setNoteSavedToast(true);
    window.setTimeout(() => setNoteSavedToast(false), 2200);
  }

  function toggleChapter(chapterId: string) {
    setOpenChapters((prev) => ({ ...prev, [chapterId]: !prev[chapterId] }));
  }

  function handleSaveWatchedSec(sec: number) {
    if (!activeLesson || activeLesson.isLocked || sec < 5) return;
    setWatchedSecMap((prev) => {
      const next = { ...prev, [activeLesson.id]: sec };
      try {
        localStorage.setItem(WATCHED_STORAGE_KEY, JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
    if (isLiveMode) {
      void apiFetch(
        `/api/student/lessons/${encodeURIComponent(activeLesson.id)}/progress`,
        {
          method: "POST",
          body: JSON.stringify({ watchedSec: sec }),
        },
      ).catch(() => null);
    }
  }

  function jumpToVideoSecond(sec: number) {
    setSeekRequest({ sec, nonce: Date.now() });
    const el = document.getElementById("classroom-player");
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "center" });
    }
  }

  const savedSecForActive = watchedSecMap[activeLesson.id] ?? 0;
  const visibleQaList = qaOnlyMine
    ? qaList.filter((item) => item.user.id === session.id)
    : qaList;
  const normalizedLessonQuery = lessonSearch.trim().toLowerCase();
  const filteredChapters = course.chapters
    .map((ch) => ({
      ...ch,
      lessons: normalizedLessonQuery
        ? ch.lessons.filter(
            (ls) =>
              ls.title.toLowerCase().includes(normalizedLessonQuery) ||
              ch.title.toLowerCase().includes(normalizedLessonQuery),
          )
        : ch.lessons,
    }))
    .filter((ch) => !normalizedLessonQuery || ch.lessons.length > 0);

  return (
    <div className="min-h-screen bg-[#FCF9F7] font-sans">
      <PortalHeader session={session} />

      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
        {/* Top Breadcrumb Bar */}
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2 text-[14px] font-semibold text-[#593D46]">
            <Link
              href="/hoc-tap"
              className="inline-flex items-center gap-1.5 text-[#A63A54] hover:text-[#BE4B66]"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              <span>Danh sách khóa học</span>
            </Link>
            <span>/</span>
            <span className="font-bold text-[#3B232B]">{course.title}</span>
          </div>

          <span className="rounded-full bg-[#FCEEF2] px-3 py-1 text-[12.5px] font-bold text-[#A63A54]">
            Tiến độ: {completedCount}/{flatLessons.length} bài ({progressPct}%)
          </span>
        </div>

        {/* Free Preview Banner when student is trying out free lessons */}
        {isPreviewOnly ? (
          <div className="mb-5 flex flex-col justify-between gap-3 rounded-2xl border border-[rgba(200,159,101,0.55)] bg-gradient-to-r from-[#FAF3E3] via-[#FFFDFB] to-[#FDF2F5] px-5 py-3.5 sm:flex-row sm:items-center">
            <p className="text-[13.5px] font-medium text-[#3B232B]">
              <strong className="font-bold text-[#A63A54]">
                Chế độ Học thử miễn phí:
              </strong>{" "}
              Em đang xem trước các bài học thử của khóa này. Mở khóa toàn bộ video HD, PDF &amp; Hỏi bài 1–1 ngay bằng VietQR!
            </p>
            <button
              type="button"
              onClick={() => setCheckoutOpen(true)}
              className="btn-shimmer inline-flex shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-xl bg-[#BE4B66] px-4 py-2 text-[13.5px] font-bold text-[#FFFDFB] hover:bg-[#A63A54]"
            >
              <QrCode className="h-4 w-4" aria-hidden="true" />
              <span>Mở khóa toàn bộ</span>
            </button>
          </div>
        ) : null}

        {/* MAIN 8 : 4 THEATER CLASSROOM LAYOUT */}
        <div className="grid grid-cols-1 items-start gap-7 lg:grid-cols-12">
          {/* LEFT STAGE (8 cols): Watermarked Video Player + Lesson Details */}
          <div id="classroom-player" className="scroll-mt-24 lg:col-span-8">
            {activeLesson.isLocked ? (
              <div className="flex aspect-video w-full flex-col items-center justify-center rounded-[22px] border border-[rgba(190,75,102,0.22)] bg-gradient-to-br from-[#2B171E] via-[#1C1216] to-[#26161C] p-6 text-center text-[#FFFDFB] shadow-[0_18px_44px_-16px_rgba(59,35,43,0.3)]">
                <span className="flex h-14 w-14 items-center justify-center rounded-full bg-white/10 text-[#FAF3E3]">
                  <Lock className="h-7 w-7" aria-hidden="true" />
                </span>
                <h2 className="mt-4 font-serif text-[20px] font-bold sm:text-[24px]">
                  Bài giảng dành cho học viên chính thức
                </h2>
                <p className="mt-2 max-w-md text-[13.5px] leading-relaxed text-[#F3DFE5] sm:text-[14.5px]">
                  Bài &ldquo;{activeLesson.title}&rdquo; cần kích hoạt khóa học để mở xem video HD 1080p, tải phiếu bài tập PDF và hỏi bài Cô Thảo.
                </p>
                <div className="mt-5 flex flex-wrap justify-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => setCheckoutOpen(true)}
                    className="btn-shimmer inline-flex cursor-pointer items-center gap-2 rounded-xl bg-[#BE4B66] px-5 py-2.5 text-[14px] font-bold text-white hover:bg-[#A63A54]"
                  >
                    <QrCode className="h-4 w-4" />
                    <span>Mở khóa VietQR ngay</span>
                  </button>
                  <a
                    href={MAGIC_STATIONS.direct.zalo}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-xl border border-white/20 bg-white/10 px-4 py-2.5 text-[14px] font-bold text-[#FAF3E3] hover:bg-white/15"
                  >
                    <MessageCircle className="h-4 w-4" />
                    <span>Nhắn Zalo Cô Thảo</span>
                  </a>
                </div>
              </div>
            ) : (
              <>
                <BunnyWatermarkPlayer
                  lesson={activeLesson}
                  student={session}
                  bunnyEmbedUrl={activeLesson.embedUrl ?? undefined}
                  initialSec={savedSecForActive}
                  seekRequest={seekRequest}
                  onSaveProgressSec={handleSaveWatchedSec}
                />
                {savedSecForActive >= 5 ? (
                  <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[rgba(200,159,101,0.45)] bg-[#FAF3E3]/70 px-4 py-2.5 text-[13px]">
                    <span className="font-semibold text-[#593D46]">
                      Lần trước em đã xem đến mốc{" "}
                      <strong className="font-mono text-[#A63A54]">
                        {formatClockMmSs(savedSecForActive)}
                      </strong>
                    </span>
                    <button
                      type="button"
                      onClick={() => jumpToVideoSecond(savedSecForActive)}
                      className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-[#BE4B66] px-3 py-1.5 text-[12.5px] font-bold text-white hover:bg-[#A63A54]"
                    >
                      <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>
                        Tiếp tục từ phút {formatClockMmSs(savedSecForActive)}
                      </span>
                    </button>
                  </div>
                ) : null}
              </>
            )}

            {/* Lesson Title + Complete Button + Prev/Next */}
            <div className="mt-5 flex flex-col justify-between gap-4 border-b border-[rgba(190,75,102,0.14)] pb-5 sm:flex-row sm:items-start">
              <div>
                <p className="text-[13.5px] font-bold text-[#A63A54]">
                  {activeLesson.chapterTitle} · Thời lượng {activeLesson.durationLabel}
                </p>
                <h1 className="mt-1 font-serif text-[24px] leading-snug font-bold text-[#3B232B] sm:text-[28px]">
                  {activeLesson.title}
                </h1>
              </div>

              <button
                type="button"
                onClick={toggleComplete}
                className={`inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-[14px] font-bold transition-colors ${
                  isCompleted
                    ? "border border-emerald-300 bg-emerald-50 text-emerald-800 hover:bg-emerald-100"
                    : "border border-[rgba(190,75,102,0.28)] bg-[#FFFDFB] text-[#3B232B] hover:border-[#BE4B66] hover:bg-[#FCEEF2] hover:text-[#A63A54]"
                }`}
              >
                <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                <span>
                  {isCompleted ? "Đã hoàn thành bài này" : "Đánh dấu hoàn thành"}
                </span>
              </button>
            </div>

            {/* Study Tabs below Video */}
            <div className="mt-4 sm:mt-5">
              <div
                role="tablist"
                aria-label="Nội dung hỗ trợ bài giảng"
                className="no-scrollbar -mx-4 flex flex-nowrap gap-2 overflow-x-auto border-b border-[rgba(190,75,102,0.12)] px-4 pb-3 sm:mx-0 sm:flex-wrap sm:px-0"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={activeTab === "summary"}
                  onClick={() => setActiveTab("summary")}
                  className={`inline-flex shrink-0 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-full px-3.5 py-2 text-[13.5px] font-bold transition-colors sm:px-4 sm:text-[14px] ${
                    activeTab === "summary"
                      ? "bg-[#BE4B66] text-[#FFFDFB]"
                      : "bg-[#FFFDFB] text-[#593D46] hover:bg-[#FCEEF2]"
                  }`}
                >
                  <FileText className="h-4 w-4" aria-hidden="true" />
                  <span>Tóm tắt &amp; PDF</span>
                </button>

                <button
                  type="button"
                  role="tab"
                  aria-selected={activeTab === "notes"}
                  onClick={() => setActiveTab("notes")}
                  className={`inline-flex shrink-0 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-full px-3.5 py-2 text-[13.5px] font-bold transition-colors sm:px-4 sm:text-[14px] ${
                    activeTab === "notes"
                      ? "bg-[#BE4B66] text-[#FFFDFB]"
                      : "bg-[#FFFDFB] text-[#593D46] hover:bg-[#FCEEF2]"
                  }`}
                >
                  <NotebookPen className="h-4 w-4" aria-hidden="true" />
                  <span>Ghi chú</span>
                </button>

                <button
                  type="button"
                  role="tab"
                  aria-selected={activeTab === "ask"}
                  onClick={() => setActiveTab("ask")}
                  className={`inline-flex shrink-0 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-full px-3.5 py-2 text-[13.5px] font-bold transition-colors sm:px-4 sm:text-[14px] ${
                    activeTab === "ask"
                      ? "bg-[#BE4B66] text-[#FFFDFB]"
                      : "bg-[#FFFDFB] text-[#593D46] hover:bg-[#FCEEF2]"
                  }`}
                >
                  <MessageCircle className="h-4 w-4" aria-hidden="true" />
                  <span>Hỏi bài Cô Thảo</span>
                </button>
              </div>

              {/* Tab Content Panel */}
              <div className="editorial-card mt-4 rounded-2xl bg-[#FFFDFB] p-4 sm:p-6">
                {activeTab === "summary" ? (
                  <div className="space-y-5">
                    <div>
                      <h2 className="font-sans text-[16.5px] font-bold text-[#3B232B]">
                        Nội dung trọng tâm bài giảng
                      </h2>
                      <p className="mt-2 text-[15px] leading-relaxed font-medium text-[#593D46]">
                        {activeLesson.summary}
                      </p>
                    </div>

                    {activeLesson.keyFormulas.length > 0 ? (
                      <div className="rounded-2xl border border-[rgba(200,159,101,0.35)] bg-[#FAF3E3]/55 p-4">
                        <p className="text-[14.5px] font-bold text-[#3B232B]">
                          Công thức &amp; phương trình cần nhớ:
                        </p>
                        <ul className="mt-2.5 space-y-2">
                          {activeLesson.keyFormulas.map((formula) => (
                            <li
                              key={formula}
                              className="text-[14.5px] leading-relaxed font-semibold text-[#3B232B]"
                            >
                              ✦ <ChemText text={formula} />
                            </li>
                          ))}
                        </ul>
                      </div>
                    ) : null}

                    {activeLesson.attachmentName || activeLesson.attachmentUrl ? (
                      <div className="flex flex-col justify-between gap-3 rounded-2xl border border-[rgba(190,75,102,0.18)] bg-[#FDF2F5]/65 p-4 sm:flex-row sm:items-center">
                        <div className="flex items-center gap-3">
                          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#FFFDFB] text-[#BE4B66]">
                            <FileText className="h-5 w-5" aria-hidden="true" />
                          </span>
                          <div>
                            <p className="text-[14.5px] font-bold text-[#3B232B]">
                              {activeLesson.attachmentName || "Tài liệu PDF bài giảng"}
                            </p>
                            <p className="text-[13px] font-medium text-[#593D46]">
                              Tài liệu bài giảng &amp; phiếu bài tập kèm theo
                              {activeLesson.attachmentSize
                                ? ` (${activeLesson.attachmentSize})`
                                : ""}
                            </p>
                          </div>
                        </div>

                        {activeLesson.attachmentUrl ? (
                          <a
                            href={activeLesson.attachmentUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            download
                            className="btn-shimmer inline-flex shrink-0 items-center justify-center gap-1.5 rounded-xl bg-[#BE4B66] px-4 py-2.5 text-[14px] font-bold text-[#FFFDFB] hover:bg-[#A63A54]"
                          >
                            <Download className="h-4 w-4" aria-hidden="true" />
                            <span>Tải PDF bài học</span>
                          </a>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setPdfNotice(true)}
                            className="btn-shimmer inline-flex shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-xl bg-[#BE4B66] px-4 py-2.5 text-[14px] font-bold text-[#FFFDFB] hover:bg-[#A63A54]"
                          >
                            <Download className="h-4 w-4" aria-hidden="true" />
                            <span>Tải PDF bài học</span>
                          </button>
                        )}
                      </div>
                    ) : null}

                    {pdfNotice ? (
                      <p className="rounded-xl bg-[#FAF3E3] px-4 py-2.5 text-[13.5px] font-semibold text-[#7C5725]">
                        File PDF thật của bài học sẽ hiển thị ngay khi Cô Thảo tải file lên trong trang Quản trị (/admin).
                      </p>
                    ) : null}
                  </div>
                ) : null}

                {activeTab === "notes" ? (
                  <div>
                    <label
                      htmlFor="lesson-personal-note"
                      className="block text-[15px] font-bold text-[#3B232B]"
                    >
                      Sổ tay ghi chú cho &ldquo;{activeLesson.title}&rdquo;
                    </label>
                    <p className="mt-1 text-[13.5px] font-medium text-[#593D46]">
                      Ghi lại các lỗi hay sai hoặc phút video cần xem lại — ghi chú được lưu vào tài khoản học viên của em.
                    </p>
                    <textarea
                      id="lesson-personal-note"
                      rows={5}
                      value={notesMap[activeLesson.id] ?? ""}
                      onChange={(e) =>
                        setNotesMap((prev) => ({
                          ...prev,
                          [activeLesson.id]: e.target.value,
                        }))
                      }
                      placeholder="Ví dụ: Phút 18:30 cô nhắc bẫy Ester của phenol tác dụng với 2 NaOH..."
                      className="mt-3 w-full rounded-xl border border-[rgba(190,75,102,0.22)] bg-[#FCF9F7] p-4 text-[15px] font-medium text-[#3B232B] placeholder:text-[#7A5C66]"
                    />
                    <div className="mt-3 flex items-center justify-between gap-3">
                      <button
                        type="button"
                        onClick={saveCurrentNote}
                        className="btn-shimmer inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-[#BE4B66] px-5 py-2.5 text-[14px] font-bold text-[#FFFDFB] hover:bg-[#A63A54]"
                      >
                        <Save className="h-4 w-4" aria-hidden="true" />
                        <span>Lưu ghi chú</span>
                      </button>
                      {noteSavedToast ? (
                        <span className="text-[13.5px] font-bold text-emerald-700">
                          Đã lưu ghi chú bài này!
                        </span>
                      ) : null}
                    </div>
                  </div>
                ) : null}

                {activeTab === "ask" ? (
                  <div className="space-y-6">
                    <div>
                      <h2 className="font-sans text-[17px] font-bold text-[#3B232B]">
                        Góc Hỏi Bài &amp; Chữa Bài Tập ngay dưới video
                      </h2>
                      <p className="mt-1 text-[14px] font-medium text-[#593D46]">
                        Đặt câu hỏi kèm mốc phút video hoặc tải ảnh chụp trang vở bài tập đang bí — Cô Thảo giải đáp ngay tại đây để cả lớp cùng học nhé!
                      </p>

                      <form
                        onSubmit={handleSubmitQuestion}
                        className="mt-4 space-y-3 rounded-2xl border border-[rgba(190,75,102,0.16)] bg-[#FCF9F7] p-4"
                      >
                        <textarea
                          rows={3}
                          required
                          value={qaContent}
                          onChange={(e) => setQaContent(e.target.value)}
                          placeholder={`Hỏi cô về bài "${activeLesson.title}" (vd: Phút 18:30 tại sao Ester của phenol tác dụng tỉ lệ 1:2 với NaOH ạ?)`}
                          className="w-full rounded-xl border border-[rgba(190,75,102,0.22)] bg-[#FFFDFB] p-3 text-[14.5px] font-medium text-[#3B232B]"
                        />

                        <div className="flex flex-wrap items-center justify-between gap-2.5">
                          <div className="flex flex-wrap items-center gap-2">
                            <input
                              type="text"
                              value={qaTimestamp}
                              onChange={(e) => setQaTimestamp(e.target.value)}
                              placeholder="Mốc phút (vd: 18:30)"
                              className="w-36 rounded-xl border border-[rgba(190,75,102,0.22)] bg-[#FFFDFB] px-3 py-2 text-[13px] font-semibold text-[#3B232B]"
                            />

                            <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-[rgba(200,159,101,0.55)] bg-[#FAF3E3] px-3 py-2 text-[13px] font-bold text-[#7C5725] hover:bg-[#F3E5C8]">
                              <ImagePlus className="h-4 w-4" aria-hidden="true" />
                              <span>
                                {qaUploading
                                  ? "Đang tải ảnh..."
                                  : qaImageUrl
                                    ? "✓ Đã gắn ảnh vở"
                                    : "Đính kèm ảnh chụp vở"}
                              </span>
                              <input
                                type="file"
                                accept="image/*"
                                className="hidden"
                                onChange={(e) => {
                                  void handleUploadQaImage(e.target.files?.[0]);
                                  e.target.value = "";
                                }}
                              />
                            </label>
                          </div>

                          <button
                            type="submit"
                            disabled={qaSubmitting || qaUploading}
                            className="btn-shimmer inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-[#BE4B66] px-4 py-2 text-[13.5px] font-bold text-[#FFFDFB] hover:bg-[#A63A54] disabled:opacity-60"
                          >
                            <Send className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>
                              {qaSubmitting ? "Đang gửi..." : "Gửi câu hỏi cho Cô"}
                            </span>
                          </button>
                        </div>

                        {qaToast ? (
                          <p className="text-[13.5px] font-bold text-emerald-700">
                            {qaToast}
                          </p>
                        ) : null}
                      </form>
                    </div>

                    {/* Q&A Feed Filter + List for this Lesson */}
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => setQaOnlyMine(false)}
                          className={`cursor-pointer rounded-full px-3 py-1 text-[12.5px] font-bold transition-colors ${
                            !qaOnlyMine
                              ? "bg-[#3B232B] text-[#FFFDFB]"
                              : "border border-[rgba(190,75,102,0.2)] bg-[#FFFDFB] text-[#593D46] hover:bg-[#FCEEF2]"
                          }`}
                        >
                          Tất cả câu hỏi lớp ({qaList.length})
                        </button>
                        <button
                          type="button"
                          onClick={() => setQaOnlyMine(true)}
                          className={`cursor-pointer rounded-full px-3 py-1 text-[12.5px] font-bold transition-colors ${
                            qaOnlyMine
                              ? "bg-[#BE4B66] text-[#FFFDFB]"
                              : "border border-[rgba(190,75,102,0.2)] bg-[#FFFDFB] text-[#593D46] hover:bg-[#FCEEF2]"
                          }`}
                        >
                          Chỉ câu hỏi của em (
                          {qaList.filter((q) => q.user.id === session.id).length})
                        </button>
                      </div>
                      <span className="text-[12px] font-medium text-[#8C5A68]">
                        Bấm vào mốc phút để tua thẳng video tới đúng đoạn đó!
                      </span>
                    </div>

                    <div className="space-y-3.5">
                      {visibleQaList.length === 0 ? (
                        <p className="rounded-xl border border-dashed border-[rgba(190,75,102,0.2)] bg-[#FCF9F7] px-4 py-4 text-[14px] font-medium text-[#593D46]">
                          {qaOnlyMine
                            ? "Em chưa đặt câu hỏi nào cho bài giảng này."
                            : "Chưa có câu hỏi nào cho bài giảng này. Em là người đầu tiên đặt câu hỏi nhé!"}
                        </p>
                      ) : (
                        visibleQaList.map((item) => {
                          const tsSec = parseTimestampToSec(item.videoTimestamp);
                          return (
                          <div
                            key={item.id}
                            className="rounded-2xl border border-[rgba(190,75,102,0.14)] bg-[#FCF9F7] p-4"
                          >
                            <div className="flex flex-wrap items-center gap-2 text-[13px]">
                              <strong className="text-[#3B232B]">
                                {item.user.fullName}
                              </strong>
                              {item.videoTimestamp ? (
                                tsSec !== null && !activeLesson.isLocked ? (
                                  <button
                                    type="button"
                                    onClick={() => jumpToVideoSecond(tsSec)}
                                    title={`Tua video tới phút ${item.videoTimestamp}`}
                                    className="inline-flex cursor-pointer items-center gap-1 rounded-full bg-[#FCEEF2] px-2.5 py-0.5 text-[11.5px] font-bold text-[#A63A54] transition-colors hover:bg-[#BE4B66] hover:text-white"
                                  >
                                    <PlayCircle className="h-3 w-3" aria-hidden="true" />
                                    <span>Phút {item.videoTimestamp}</span>
                                  </button>
                                ) : (
                                  <span className="rounded-full bg-[#FCEEF2] px-2 py-0.5 text-[11.5px] font-bold text-[#A63A54]">
                                    Phút {item.videoTimestamp}
                                  </span>
                                )
                              ) : null}
                            </div>
                            <p className="mt-1.5 text-[14.5px] leading-relaxed font-medium text-[#3B232B]">
                              {item.content}
                            </p>
                            {item.imageUrl ? (
                              <a
                                href={item.imageUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="mt-2 inline-block overflow-hidden rounded-xl border border-[rgba(190,75,102,0.18)]"
                              >
                                {/* eslint-disable-next-line @next/next/no-img-element */}
                                <img
                                  src={item.imageUrl}
                                  alt="Ảnh chụp bài tập"
                                  className="max-h-48 w-auto object-contain"
                                />
                              </a>
                            ) : null}

                            {item.teacherReply ? (
                              <div className="mt-3 rounded-xl border border-[rgba(200,159,101,0.45)] bg-[#FAF3E3]/70 p-3.5">
                                <p className="text-[12.5px] font-bold text-[#7C5725]">
                                  ✦ Giải đáp từ {item.repliedBy || "Cô Huỳnh Thị Thu Thảo"}:
                                </p>
                                <p className="mt-1 whitespace-pre-line text-[14px] leading-relaxed font-medium text-[#3B232B]">
                                  {item.teacherReply}
                                </p>
                                {item.replyImageUrl ? (
                                  <a
                                    href={item.replyImageUrl}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="mt-2 inline-block overflow-hidden rounded-lg border border-[rgba(200,159,101,0.5)]"
                                  >
                                    {/* eslint-disable-next-line @next/next/no-img-element */}
                                    <img
                                      src={item.replyImageUrl}
                                      alt="Ảnh giải tay của Cô Thảo"
                                      className="max-h-56 w-auto object-contain"
                                    />
                                  </a>
                                ) : null}
                              </div>
                            ) : (
                              <p className="mt-2 text-[12.5px] font-semibold text-[#8C5A68]">
                                Đang chờ Cô Thảo vào giải đáp...
                              </p>
                            )}
                          </div>
                          );
                        })
                      )}
                    </div>

                    {/* Direct Zalo / Messenger quick contact */}
                    <div className="flex flex-wrap items-center gap-3 border-t border-[rgba(190,75,102,0.12)] pt-4">
                      <span className="text-[13.5px] font-semibold text-[#593D46]">
                        Cần hỏi gấp?
                      </span>
                      <a
                        href={MAGIC_STATIONS.direct.zalo}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 rounded-xl border border-[rgba(190,75,102,0.28)] bg-[#FCEEF2] px-4 py-2 text-[13.5px] font-bold text-[#A63A54] hover:bg-[#BE4B66] hover:text-[#FFFDFB]"
                      >
                        <MessageCircle className="h-4 w-4" aria-hidden="true" />
                        <span>Zalo Cô Thảo ({MAGIC_STATIONS.direct.hotlineDisplay})</span>
                      </a>
                      <a
                        href={MAGIC_STATIONS.direct.messenger}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 rounded-xl border border-[rgba(200,159,101,0.55)] bg-[#FAF3E3] px-4 py-2 text-[13.5px] font-bold text-[#3B232B] hover:bg-[#F3E5C8]"
                      >
                        <span>Messenger 2T Chem</span>
                      </a>
                    </div>
                  </div>
                ) : null}
              </div>
            </div>

            {/* Bottom Prev / Next Lesson Bar */}
            <div className="mt-5 flex items-center justify-between gap-3">
              {prevLesson ? (
                <button
                  type="button"
                  onClick={() => setActiveLessonId(prevLesson.id)}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-[rgba(190,75,102,0.2)] bg-[#FFFDFB] px-4 py-2.5 text-[14px] font-bold text-[#3B232B] hover:bg-[#FCEEF2] hover:text-[#A63A54]"
                >
                  <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                  <span>Bài trước</span>
                </button>
              ) : (
                <span />
              )}

              {nextLesson ? (
                <button
                  type="button"
                  onClick={() => setActiveLessonId(nextLesson.id)}
                  className="btn-shimmer inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-[#BE4B66] px-5 py-2.5 text-[14px] font-bold text-[#FFFDFB] hover:bg-[#A63A54]"
                >
                  <span>Bài tiếp theo</span>
                  <ChevronRight className="h-4 w-4" aria-hidden="true" />
                </button>
              ) : null}
            </div>
          </div>

          {/* RIGHT SIDEBAR (4 cols): Course Chapters & Lessons Accordion */}
          <aside className="lg:sticky lg:top-24 lg:col-span-4">
            <div className="editorial-card overflow-hidden rounded-[22px] bg-[#FFFDFB]">
              <div className="border-b border-[rgba(190,75,102,0.14)] bg-[#FDF2F5]/75 px-5 py-4">
                <h2 className="font-sans text-[16.5px] font-bold text-[#3B232B]">
                  Nội dung khóa học
                </h2>
                <div className="mt-2 flex items-center justify-between text-[13px] font-semibold text-[#593D46]">
                  <span>
                    Hoàn thành {completedCount}/{flatLessons.length} bài giảng
                  </span>
                  <span className="font-bold text-[#A63A54]">{progressPct}%</span>
                </div>
                <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-white">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-[#BE4B66] to-[#C89F65] transition-all duration-300"
                    style={{ width: `${progressPct}%` }}
                  />
                </div>
                <div className="relative mt-3">
                  <Search
                    className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-[#A63A54]"
                    aria-hidden="true"
                  />
                  <input
                    type="search"
                    value={lessonSearch}
                    onChange={(e) => setLessonSearch(e.target.value)}
                    placeholder="Tìm nhanh bài giảng hoặc chương..."
                    className="w-full rounded-xl border border-[rgba(190,75,102,0.22)] bg-[#FFFDFB] py-1.5 pr-3 pl-8.5 text-[13px] font-medium text-[#3B232B] placeholder:text-[#8C5A68]"
                  />
                </div>
              </div>

              <div className="max-h-[68vh] divide-y divide-[rgba(190,75,102,0.12)] overflow-y-auto">
                {filteredChapters.length === 0 ? (
                  <p className="px-5 py-6 text-center text-[13px] font-medium text-[#593D46]">
                    Không tìm thấy bài giảng khớp &ldquo;{lessonSearch}&rdquo;.
                  </p>
                ) : null}
                {filteredChapters.map((chapter) => {
                  const isOpen =
                    Boolean(normalizedLessonQuery) ||
                    (openChapters[chapter.id] ?? true);
                  return (
                    <div key={chapter.id}>
                      <button
                        type="button"
                        onClick={() => toggleChapter(chapter.id)}
                        className="flex w-full cursor-pointer items-center justify-between gap-2 bg-[#FCF9F7] px-5 py-3.5 text-left transition-colors hover:bg-[#FDF2F5]"
                      >
                        <span className="text-[14.5px] font-bold text-[#3B232B]">
                          {chapter.title}
                        </span>
                        <ChevronDown
                          className={`h-4 w-4 shrink-0 text-[#593D46] transition-transform ${
                            isOpen ? "rotate-180" : ""
                          }`}
                          aria-hidden="true"
                        />
                      </button>

                      {isOpen ? (
                        <ul className="divide-y divide-[rgba(190,75,102,0.08)]">
                          {chapter.lessons.map((lesson) => {
                            const selected = lesson.id === activeLesson.id;
                            const done = completedIds.includes(lesson.id);
                            return (
                              <li key={lesson.id}>
                                <button
                                  type="button"
                                  onClick={() => setActiveLessonId(lesson.id)}
                                  className={`flex w-full cursor-pointer items-start gap-3 px-5 py-3.5 text-left transition-colors ${
                                    selected
                                      ? "bg-[#FCEEF2]/85 text-[#3B232B]"
                                      : "bg-[#FFFDFB] text-[#593D46] hover:bg-[#FDF6F8]"
                                  }`}
                                >
                                  {lesson.isLocked ? (
                                    <Lock
                                      className="mt-0.5 h-4 w-4 shrink-0 text-[#8C5A68]/65"
                                      aria-hidden="true"
                                    />
                                  ) : done ? (
                                    <CheckCircle2
                                      className="mt-0.5 h-4.5 w-4.5 shrink-0 text-emerald-600"
                                      aria-hidden="true"
                                    />
                                  ) : (
                                    <PlayCircle
                                      className={`mt-0.5 h-4.5 w-4.5 shrink-0 ${
                                        selected
                                          ? "text-[#BE4B66]"
                                          : "text-[#8C5A68]/70"
                                      }`}
                                      aria-hidden="true"
                                    />
                                  )}

                                  <div className="min-w-0 flex-1">
                                    <p
                                      className={`text-[14px] leading-snug ${
                                        selected
                                          ? "font-bold text-[#A63A54]"
                                          : "font-semibold text-[#3B232B]"
                                      }`}
                                    >
                                      {lesson.title}
                                    </p>
                                    <div className="mt-1 flex flex-wrap items-center gap-1.5 text-[12px] font-medium text-[#593D46]">
                                      <span>{lesson.durationLabel}</span>
                                      {lesson.isFreePreview ? (
                                        <span className="rounded bg-emerald-50 px-1.5 py-0.5 text-[10.5px] font-bold text-emerald-700">
                                          Học thử
                                        </span>
                                      ) : null}
                                      {lesson.attachmentName || lesson.attachmentUrl ? (
                                        <span className="rounded bg-[#FAF3E3] px-1.5 py-0.5 text-[11px] font-bold text-[#7C5725]">
                                          Có PDF
                                        </span>
                                      ) : null}
                                    </div>
                                  </div>
                                </button>
                              </li>
                            );
                          })}
                        </ul>
                      ) : null}
                    </div>
                  );
                })}
              </div>
            </div>
          </aside>
        </div>
      </main>

      <CourseCheckoutModal
        course={
          checkoutOpen && course
            ? { id: course.id, title: course.title, slug: course.slug }
            : null
        }
        onClose={() => setCheckoutOpen(false)}
        onPaidSuccess={() => {
          setCheckoutOpen(false);
          setReloadTick((t) => t + 1);
        }}
      />
    </div>
  );
}
