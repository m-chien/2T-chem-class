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

export function QuizListClient() {
  const [quizzes, setQuizzes] = useState<QuizSummaryItem[]>(FALLBACK_QUIZZES);
  const [recentAttempts, setRecentAttempts] = useState<RecentQuizAttemptItem[]>(
    [],
  );
  const [grade, setGrade] = useState<GradeFilter>("ALL");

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

  const visible = useMemo(
    () =>
      grade === "ALL"
        ? quizzes
        : quizzes.filter((q) => q.grade === grade),
    [quizzes, grade],
  );

  return (
    <main className="editorial-storybook-bg min-h-[72vh] pb-16 font-sans sm:pb-20">
      <section className="relative overflow-hidden border-b border-[rgba(190,75,102,0.16)] bg-gradient-to-br from-[#FDF0F4] via-[#FFFDFB] to-[#FAF3E3]/70 py-6 sm:py-10 lg:py-14">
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

          <p className="mt-3 flex items-center gap-1.5 text-[12.5px] font-bold text-[#A63A54] sm:mt-4 sm:text-[14px]">
            <ClipboardCheck className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>Thi thử Online · Chấm điểm &amp; Lời giải tức thì</span>
          </p>
          <h1 className="mt-1 text-balance font-serif text-[24px] leading-[1.22] font-bold text-[#3B232B] sm:text-[38px]">
            Luyện đề Hóa chuẩn 3 phần Bộ GD&amp;ĐT
          </h1>
          <p className="mt-2 max-w-2xl text-[13.5px] leading-relaxed font-medium text-[#593D46] sm:mt-2.5 sm:text-[15px]">
            Đầy đủ <strong>Phần I (Trắc nghiệm)</strong>,{" "}
            <strong>Phần II (Đúng/Sai 4 ý)</strong> và{" "}
            <strong>Phần III (Trả lời ngắn)</strong>. Nộp bài xong xem điểm ngay kèm lời giải chi tiết của Cô Thảo.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 pt-5 sm:px-6 sm:pt-9 lg:px-8">
        <div
          role="tablist"
          aria-label="Lọc đề luyện theo khối lớp"
          className="no-scrollbar -mx-4 flex flex-nowrap gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:px-0 sm:pb-0"
        >
          {GRADE_TABS.map((tab) => {
            const active = grade === tab.value;
            return (
              <button
                key={tab.value}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setGrade(tab.value)}
                className={`shrink-0 cursor-pointer whitespace-nowrap rounded-full px-3.5 py-1.5 text-[13.5px] font-bold transition-colors sm:px-4 sm:py-2 sm:text-[14px] ${
                  active
                    ? "bg-[#BE4B66] text-[#FFFDFB]"
                    : "border border-[rgba(190,75,102,0.22)] bg-[#FFFDFB] text-[#593D46] hover:bg-[#FCEEF2] hover:text-[#A63A54]"
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {visible.length === 0 ? (
          <div className="editorial-card mt-6 rounded-2xl bg-[#FFFDFB] p-8 text-center sm:mt-8 sm:p-10">
            <p className="text-[16px] font-bold text-[#3B232B] sm:text-[17px]">
              Cô Thảo đang cập nhật thêm đề luyện cho khối lớp này.
            </p>
            <button
              type="button"
              onClick={() => setGrade("ALL")}
              className="mt-4 cursor-pointer rounded-full bg-[#BE4B66] px-5 py-2 text-[14px] font-bold text-[#FFFDFB]"
            >
              Xem tất cả đề luyện
            </button>
          </div>
        ) : (
          <div className="mt-5 space-y-4 sm:mt-7 sm:space-y-5">
            {visible.map((quiz) => (
              <article
                key={quiz.id}
                className="editorial-card flex flex-col justify-between gap-4 rounded-[20px] bg-[#FFFDFB] p-4.5 sm:flex-row sm:items-center sm:gap-5 sm:rounded-[22px] sm:px-7 sm:py-6"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
                    <span className="rounded-full bg-[#FCEEF2] px-2.5 py-0.5 text-[11.5px] font-bold text-[#A63A54] sm:px-3 sm:text-[12px]">
                      {GRADE_LABELS[quiz.grade]}
                    </span>
                    <span className="inline-flex items-center gap-1 rounded-full bg-[#FAF3E3] px-2.5 py-0.5 text-[11.5px] font-bold text-[#7C5725] sm:px-3 sm:text-[12px]">
                      <Clock className="h-3 w-3 sm:h-3.5 sm:w-3.5" aria-hidden="true" />
                      <span>{quiz.durationMin} phút</span>
                    </span>
                    {quiz.bestScore !== null ? (
                      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11.5px] font-bold text-emerald-700 sm:px-3 sm:text-[12px]">
                        <Award className="h-3 w-3 sm:h-3.5 sm:w-3.5" aria-hidden="true" />
                        <span>Cao nhất: {quiz.bestScore}/10</span>
                      </span>
                    ) : null}
                  </div>

                  <h2 className="mt-2 font-sans text-[17.5px] leading-snug font-bold text-[#3B232B] sm:mt-2.5 sm:text-[20px]">
                    {quiz.title}
                  </h2>
                  {quiz.description ? (
                    <p className="mt-1.5 max-w-2xl text-[13.5px] leading-relaxed font-medium text-[#593D46] sm:text-[14.5px]">
                      {quiz.description}
                    </p>
                  ) : null}

                  <div className="mt-3 flex flex-wrap items-center gap-1.5 text-[12px] font-semibold text-[#593D46] sm:gap-2 sm:text-[13px]">
                    <span className="inline-flex items-center gap-1 rounded-lg bg-[#FCF9F7] px-2 py-0.5">
                      <CheckCircle2 className="h-3.5 w-3.5 text-[#BE4B66]" />
                      P.I: {quiz.questionCounts.part1} câu TN
                    </span>
                    <span className="rounded-lg bg-[#FCF9F7] px-2 py-0.5">
                      P.II: {quiz.questionCounts.part2} Đ/S
                    </span>
                    <span className="rounded-lg bg-[#FCF9F7] px-2 py-0.5">
                      P.III: {quiz.questionCounts.part3} Trả lời ngắn
                    </span>
                  </div>
                </div>

                <Link
                  href={`/luyen-de/${quiz.slug}`}
                  className="btn-shimmer inline-flex w-full shrink-0 items-center justify-center gap-2 rounded-xl bg-[#BE4B66] px-5 py-3 text-[14.5px] font-bold text-[#FFFDFB] shadow-[0_10px_24px_-10px_rgba(190,75,102,0.45)] transition-colors hover:bg-[#A63A54] sm:w-auto sm:px-6"
                >
                  <Sparkles className="h-4 w-4 text-[#FAF3E3]" aria-hidden="true" />
                  <span>Bắt đầu làm bài</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </article>
            ))}
          </div>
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
