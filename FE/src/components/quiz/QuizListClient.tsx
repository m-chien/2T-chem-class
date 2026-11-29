"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  Award,
  CheckCircle2,
  Clock,
  ClipboardCheck,
  Search,
  Sparkles,
} from "lucide-react";
import { apiFetch } from "@/lib/api";
import {
  FALLBACK_QUIZZES,
  type QuizSummaryItem,
} from "@/data/quiz-fallback-data";
import type { GradeFilter } from "@/data/storybook-data";

const GRADE_TABS: { value: GradeFilter; label: string }[] = [
  { value: "ALL", label: "Tất cả đề luyện" },
  { value: "GRADE_12", label: "Hóa 12 · THPT" },
  { value: "GRADE_11", label: "Hóa 11" },
  { value: "GRADE_10", label: "Hóa 10" },
  { value: "KHTN", label: "KHTN 9" },
];

const GRADE_LABELS: Record<QuizSummaryItem["grade"], string> = {
  GRADE_12: "Hóa 12",
  GRADE_11: "Hóa 11",
  GRADE_10: "Hóa 10",
  KHTN: "KHTN 9",
};

interface RecentQuizAttemptItem {
  id: string;
  quizId: string;
  quizTitle: string;
  quizSlug: string;
  score: number;
  maxScore: number;
  durationSec: number;
  submittedAt: string;
}

const QUIZZES_PER_PAGE = 12;

export function QuizListClient() {
  const [quizzes, setQuizzes] = useState<QuizSummaryItem[]>(FALLBACK_QUIZZES);
  const [recentAttempts, setRecentAttempts] = useState<RecentQuizAttemptItem[]>(
    [],
  );
  const [grade, setGrade] = useState<GradeFilter>("ALL");
  const [statusFilter, setStatusFilter] = useState<"ALL" | "TODO" | "DONE">(
    "ALL",
  );
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);

  useEffect(() => {
    let active = true;
    apiFetch<{
      quizzes: QuizSummaryItem[];
      recentAttempts?: RecentQuizAttemptItem[];
    }>("/api/quizzes")
      .then((res) => {
        if (!active) return;
        if (res.quizzes && res.quizzes.length > 0) setQuizzes(res.quizzes);
        if (Array.isArray(res.recentAttempts)) {
          setRecentAttempts(res.recentAttempts);
        }
      })
      .catch(() => {
        // Fallback giữ bộ đề mẫu chuẩn 3 phần khi BE chưa bật
      });
    return () => {
      active = false;
    };
  }, []);

  const doneCount = useMemo(
    () => quizzes.filter((q) => (q.attemptCount ?? 0) > 0).length,
    [quizzes],
  );
  const donePct = useMemo(
    () => Math.round((doneCount / Math.max(1, quizzes.length)) * 100),
    [doneCount, quizzes.length],
  );
  const avgBestScore = useMemo(() => {
    const scored = quizzes.filter(
      (q) => typeof q.bestScore === "number" && q.bestScore !== null,
    );
    if (scored.length === 0) return null;
    const sum = scored.reduce((acc, q) => acc + (q.bestScore ?? 0), 0);
    return Math.round((sum / scored.length) * 100) / 100;
  }, [quizzes]);

  const visible = useMemo(() => {
    const qNorm = query.trim().toLowerCase();
    return quizzes.filter((item) => {
      if (grade !== "ALL" && item.grade !== grade) return false;
      const attempted = (item.attemptCount ?? 0) > 0;
      if (statusFilter === "TODO" && attempted) return false;
      if (statusFilter === "DONE" && !attempted) return false;
      if (
        qNorm &&
        !item.title.toLowerCase().includes(qNorm) &&
        !(item.description || "").toLowerCase().includes(qNorm)
      ) {
        return false;
      }
      return true;
    });
  }, [quizzes, grade, statusFilter, query]);

  const totalPages = Math.max(1, Math.ceil(visible.length / QUIZZES_PER_PAGE));
  const safePage = Math.min(page, totalPages);
  const pagedQuizzes = useMemo(
    () =>
      visible.slice(
        (safePage - 1) * QUIZZES_PER_PAGE,
        safePage * QUIZZES_PER_PAGE,
      ),
    [visible, safePage],
  );

  return (
    <main className="editorial-storybook-bg min-h-[72vh] pb-16 font-sans sm:pb-20">
      <section className="relative overflow-hidden border-b border-[rgba(190,75,102,0.16)] bg-gradient-to-br from-[#FDF0F4] via-[#FFFDFB] to-[#FAF3E3]/70 py-6 sm:py-10 lg:py-12">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <nav
            aria-label="Breadcrumb"
            className="flex items-center gap-1.5 text-[12.5px] font-semibold text-[#8C5A68] sm:text-[13.5px]"
          >
            <Link
              href="/"
              className="inline-flex items-center gap-1 font-bold text-[#A63A54] transition-colors hover:text-[#BE4B66]"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Trang chủ</span>
            </Link>
            <span aria-hidden="true">/</span>
            <span className="text-[#3B232B]">Phòng Luyện Đề 3 Phần</span>
          </nav>

          <div className="mt-3 flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
            <div>
              <p className="flex items-center gap-1.5 text-[12.5px] font-bold text-[#A63A54] sm:text-[14px]">
                <ClipboardCheck className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>Thi thử Online · Chấm điểm &amp; Lời giải tức thì</span>
              </p>
              <h1 className="mt-1 text-balance font-serif text-[24px] leading-[1.22] font-bold text-[#3B232B] sm:text-[36px]">
                Luyện đề Hóa chuẩn 3 phần Bộ GD&amp;ĐT
              </h1>
              <p className="mt-2 max-w-2xl text-[13.5px] leading-relaxed font-medium text-[#593D46] sm:text-[15px]">
                Đầy đủ <strong>Phần I (Trắc nghiệm)</strong>,{" "}
                <strong>Phần II (Đúng/Sai 4 ý)</strong> và{" "}
                <strong>Phần III (Trả lời ngắn)</strong>. Tự lưu nháp, trộn đề &amp; xem lại từng câu sai.
              </p>
            </div>

            {/* Compact Progress Strip for Grinding 30-60+ Exams */}
            <div className="editorial-card shrink-0 rounded-2xl bg-[#FFFDFB]/95 px-4 py-3 sm:min-w-[260px]">
              <div className="flex items-center justify-between gap-3 text-[12.5px] font-bold text-[#593D46]">
                <span>Tiến độ cày bộ đề</span>
                <span className="text-[#A63A54]">
                  {doneCount}/{quizzes.length} đề ({donePct}%)
                </span>
              </div>
              <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-[#FCEEF2]">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-[#BE4B66] to-[#C89F65] transition-all duration-300"
                  style={{ width: `${donePct}%` }}
                />
              </div>
              {avgBestScore !== null ? (
                <p className="mt-1.5 text-[12px] font-semibold text-[#7C5725]">
                  Điểm TB cao nhất: <strong>{avgBestScore}/10</strong>
                </p>
              ) : (
                <p className="mt-1.5 text-[11.5px] font-medium text-[#8C5A68]">
                  Hiện có <strong>{quizzes.length}</strong> đề ôn tập trực tuyến
                </p>
              )}
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 pt-5 sm:px-6 sm:pt-8 lg:px-8">
        {/* Filter Row: Grade Tabs + Search */}
        <div className="flex flex-col justify-between gap-3 lg:flex-row lg:items-center">
          <div
            role="tablist"
            aria-label="Lọc đề luyện theo khối lớp"
            className="no-scrollbar -mx-4 flex flex-nowrap gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:px-0 sm:pb-0"
          >
            {GRADE_TABS.map((tab) => {
              const active = grade === tab.value;
              const count =
                tab.value === "ALL"
                  ? quizzes.length
                  : quizzes.filter((q) => q.grade === tab.value).length;
              return (
                <button
                  key={tab.value}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => {
                    setGrade(tab.value);
                    setPage(1);
                  }}
                  className={`shrink-0 cursor-pointer whitespace-nowrap rounded-full px-3.5 py-1.5 text-[13px] font-bold transition-colors sm:px-4 sm:py-2 sm:text-[13.5px] ${
                    active
                      ? "bg-[#BE4B66] text-[#FFFDFB]"
                      : "border border-[rgba(190,75,102,0.22)] bg-[#FFFDFB] text-[#593D46] hover:bg-[#FCEEF2] hover:text-[#A63A54]"
                  }`}
                >
                  {tab.label} ({count})
                </button>
              );
            })}
          </div>

          <div className="relative w-full lg:w-72">
            <Search
              className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#A63A54]"
              aria-hidden="true"
            />
            <input
              type="search"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setPage(1);
              }}
              placeholder="Tìm tên đề, số đề, chuyên đề..."
              className="w-full rounded-full border border-[rgba(190,75,102,0.24)] bg-[#FFFDFB] py-2 pr-4 pl-10 text-[13.5px] font-medium text-[#3B232B] placeholder:text-[#7A5C66]"
            />
          </div>
        </div>

        {/* Status Filter Pills + Result Count */}
        <div className="mt-3.5 flex flex-wrap items-center justify-between gap-2.5">
          <div className="flex flex-wrap items-center gap-1.5">
            {(
              [
                { id: "ALL", label: "Tất cả trạng thái" },
                { id: "TODO", label: "Chưa làm" },
                { id: "DONE", label: "Đã làm" },
              ] as const
            ).map((st) => (
              <button
                key={st.id}
                type="button"
                onClick={() => {
                  setStatusFilter(st.id);
                  setPage(1);
                }}
                className={`cursor-pointer rounded-full px-3 py-1 text-[12px] font-bold transition-colors ${
                  statusFilter === st.id
                    ? "bg-[#3B232B] text-[#FFFDFB]"
                    : "border border-[rgba(190,75,102,0.18)] bg-[#FFFDFB] text-[#593D46] hover:bg-[#FCEEF2]"
                }`}
              >
                {st.label}
              </button>
            ))}
          </div>
          <p className="text-[13px] font-semibold text-[#593D46]">
            Hiển thị <strong className="text-[#3B232B]">{visible.length}</strong> đề phù hợp
          </p>
        </div>

        {pagedQuizzes.length === 0 ? (
          <div className="editorial-card mt-6 rounded-2xl bg-[#FFFDFB] p-8 text-center sm:mt-8 sm:p-10">
            <p className="text-[16px] font-bold text-[#3B232B] sm:text-[17px]">
              Chưa tìm thấy đề luyện phù hợp với bộ lọc hiện tại.
            </p>
            <button
              type="button"
              onClick={() => {
                setGrade("ALL");
                setStatusFilter("ALL");
                setQuery("");
                setPage(1);
              }}
              className="mt-4 cursor-pointer rounded-full bg-[#BE4B66] px-5 py-2 text-[14px] font-bold text-[#FFFDFB]"
            >
              Xem tất cả đề luyện
            </button>
          </div>
        ) : (
          <>
            {/* 2-Column Compact Responsive Grid (Ideal for 30-100+ Exams!) */}
            <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-2 sm:gap-5">
              {pagedQuizzes.map((quiz) => {
                const attempted = (quiz.attemptCount ?? 0) > 0;
                return (
                  <article
                    key={quiz.id}
                    className="editorial-card flex flex-col justify-between gap-4 rounded-[20px] bg-[#FFFDFB] p-4.5 transition-shadow hover:shadow-[0_14px_32px_-16px_rgba(190,75,102,0.22)] sm:p-5.5"
                  >
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="rounded-full bg-[#FCEEF2] px-2.5 py-0.5 text-[11.5px] font-bold text-[#A63A54]">
                          {GRADE_LABELS[quiz.grade]}
                        </span>
                        <span className="inline-flex items-center gap-1 rounded-full bg-[#FAF3E3] px-2.5 py-0.5 text-[11.5px] font-bold text-[#7C5725]">
                          <Clock className="h-3 w-3" aria-hidden="true" />
                          <span>{quiz.durationMin} phút</span>
                        </span>
                        {quiz.bestScore !== null ? (
                          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11.5px] font-bold text-emerald-700">
                            <Award className="h-3 w-3" aria-hidden="true" />
                            <span>Cao nhất: {quiz.bestScore}/10</span>
                          </span>
                        ) : null}
                      </div>

                      <h2 className="mt-2 line-clamp-2 font-sans text-[17px] leading-snug font-bold text-[#3B232B] sm:text-[18.5px]">
                        {quiz.title}
                      </h2>
                      {quiz.description ? (
                        <p className="mt-1 line-clamp-2 text-[13.5px] leading-relaxed font-medium text-[#593D46]">
                          {quiz.description}
                        </p>
                      ) : null}
                    </div>

                    <div className="space-y-3 border-t border-[rgba(190,75,102,0.1)] pt-3">
                      <div className="flex flex-wrap items-center justify-between gap-2 text-[12px] font-semibold text-[#593D46]">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="inline-flex items-center gap-1 rounded-lg bg-[#FCF9F7] px-2 py-0.5">
                            <CheckCircle2 className="h-3 w-3 text-[#BE4B66]" />
                            P.I: {quiz.questionCounts.part1}
                          </span>
                          <span className="rounded-lg bg-[#FCF9F7] px-2 py-0.5">
                            P.II: {quiz.questionCounts.part2} Đ/S
                          </span>
                          <span className="rounded-lg bg-[#FCF9F7] px-2 py-0.5">
                            P.III: {quiz.questionCounts.part3} TLN
                          </span>
                        </div>
                        {attempted ? (
                          <span className="text-[11.5px] font-bold text-emerald-700">
                            ✓ Đã làm {quiz.attemptCount} lần
                          </span>
                        ) : null}
                      </div>

                      <Link
                        href={`/luyen-de/${quiz.slug}`}
                        className="btn-shimmer inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#BE4B66] px-4 py-2.5 text-[14px] font-bold text-[#FFFDFB] shadow-[0_8px_20px_-10px_rgba(190,75,102,0.45)] transition-colors hover:bg-[#A63A54]"
                      >
                        <Sparkles
                          className="h-4 w-4 text-[#FAF3E3]"
                          aria-hidden="true"
                        />
                        <span>
                          {attempted ? "Làm lại để nâng điểm" : "Bắt đầu làm bài"}
                        </span>
                        <ArrowRight className="h-4 w-4" aria-hidden="true" />
                      </Link>
                    </div>
                  </article>
                );
              })}
            </div>

            {/* Pagination Bar */}
            {totalPages > 1 ? (
              <div className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[rgba(190,75,102,0.14)] bg-[#FFFDFB] px-5 py-3 text-[13.5px] font-semibold text-[#593D46]">
                <span>
                  Trang <strong className="text-[#A63A54]">{safePage}</strong> /{" "}
                  {totalPages} ({visible.length} đề)
                </span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    disabled={safePage <= 1}
                    onClick={() => {
                      setPage((p) => Math.max(1, p - 1));
                      window.scrollTo({ top: 0, behavior: "smooth" });
                    }}
                    className="cursor-pointer rounded-xl border border-[rgba(190,75,102,0.22)] px-3.5 py-1.5 font-bold text-[#3B232B] hover:bg-[#FCEEF2] disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    ← Trước
                  </button>
                  <button
                    type="button"
                    disabled={safePage >= totalPages}
                    onClick={() => {
                      setPage((p) => Math.min(totalPages, p + 1));
                      window.scrollTo({ top: 0, behavior: "smooth" });
                    }}
                    className="cursor-pointer rounded-xl border border-[rgba(190,75,102,0.22)] px-3.5 py-1.5 font-bold text-[#3B232B] hover:bg-[#FCEEF2] disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    Sau →
                  </button>
                </div>
              </div>
            ) : null}
          </>
        )}

        {/* Recent Attempt History with Direct Detailed Review Links */}
        {recentAttempts.length > 0 ? (
          <div className="editorial-card mt-8 rounded-[22px] bg-[#FFFDFB] p-5 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[rgba(190,75,102,0.12)] pb-3">
              <h2 className="flex items-center gap-2 font-serif text-[20px] font-bold text-[#3B232B]">
                <Award className="h-5 w-5 text-[#C89F65]" aria-hidden="true" />
                <span>Lịch sử bài đã nộp gần đây ({recentAttempts.length})</span>
              </h2>
              <span className="text-[12.5px] font-semibold text-[#8C5A68]">
                Bấm vào từng lần làm để xem lại câu sai &amp; lời giải chi tiết
              </span>
            </div>
            <ul className="mt-3 divide-y divide-[rgba(190,75,102,0.1)]">
              {recentAttempts.slice(0, 6).map((att) => {
                const d = new Date(att.submittedAt);
                const dateStr = Number.isNaN(d.getTime())
                  ? ""
                  : `${String(d.getDate()).padStart(2, "0")}/${String(d.getMonth() + 1).padStart(2, "0")} · ${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
                return (
                  <li
                    key={att.id}
                    className="flex flex-wrap items-center justify-between gap-2.5 py-3 text-[13.5px]"
                  >
                    <div className="min-w-0">
                      <p className="font-bold text-[#3B232B]">{att.quizTitle}</p>
                      <p className="text-[12px] font-medium text-[#593D46]">
                        Nộp lúc {dateStr}
                        {att.durationSec > 0
                          ? ` · ${Math.max(1, Math.round(att.durationSec / 60))} phút`
                          : ""}
                      </p>
                    </div>
                    <div className="flex items-center gap-2.5">
                      <span
                        className={`rounded-full px-2.5 py-0.5 font-mono text-[12.5px] font-bold ${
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
                        className="rounded-lg border border-[rgba(190,75,102,0.25)] bg-[#FCEEF2] px-3 py-1 text-[12.5px] font-bold text-[#A63A54] hover:bg-[#BE4B66] hover:text-white"
                      >
                        Xem lại chi tiết →
                      </Link>
                    </div>
                  </li>
                );
              })}
            </ul>
          </div>
        ) : null}
      </section>
    </main>
  );
}
