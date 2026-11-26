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

export function QuizListClient() {
  const [quizzes, setQuizzes] = useState<QuizSummaryItem[]>(FALLBACK_QUIZZES);
  const [grade, setGrade] = useState<GradeFilter>("ALL");

  useEffect(() => {
    let active = true;
    apiFetch<{ quizzes: QuizSummaryItem[] }>("/api/quizzes")
      .then((res) => {
        if (!active || !res.quizzes || res.quizzes.length === 0) return;
        setQuizzes(res.quizzes);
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
    <main className="editorial-storybook-bg min-h-[72vh] pb-20 font-sans">
      <section className="border-b border-[rgba(190,75,102,0.16)] bg-[#FCEEF2]/45 py-10 lg:py-14">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-[14.5px] font-bold text-[#A63A54] transition-colors hover:text-[#BE4B66]"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>Quay lại Trang chủ</span>
          </Link>

          <p className="mt-4 inline-flex items-center gap-1.5 text-[14px] font-bold text-[#A63A54]">
            <ClipboardCheck className="h-4 w-4" aria-hidden="true" />
            <span>Phòng Luyện Đề Online · Chấm điểm tức thì</span>
          </p>
          <h1 className="mt-1 font-serif text-[30px] leading-snug font-bold text-[#3B232B] sm:text-[38px]">
            Luyện đề Hóa chuẩn 3 phần Bộ GD
          </h1>
          <p className="mt-2.5 max-w-2xl text-[15px] leading-relaxed font-medium text-[#593D46]">
            Đầy đủ <strong>Phần I (Trắc nghiệm 4 phương án)</strong>,{" "}
            <strong>Phần II (Đúng/Sai 4 ý chấm theo thang 0.1 – 0.25 – 0.5 – 1.0)</strong>{" "}
            và <strong>Phần III (Trả lời ngắn điền số)</strong>. Nộp bài xong xem điểm ngay kèm lời giải chi tiết của Cô Thảo!
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 pt-9 sm:px-6 lg:px-8">
        <div
          role="tablist"
          aria-label="Lọc đề luyện theo khối lớp"
          className="flex flex-wrap gap-2"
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
                className={`cursor-pointer rounded-full px-4 py-2 text-[14px] font-bold transition-colors ${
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
          <div className="editorial-card mt-8 rounded-2xl bg-[#FFFDFB] p-10 text-center">
            <p className="text-[17px] font-bold text-[#3B232B]">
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
          <div className="mt-7 space-y-5">
            {visible.map((quiz) => (
              <article
                key={quiz.id}
                className="editorial-card flex flex-col justify-between gap-5 rounded-[22px] bg-[#FFFDFB] p-6 sm:flex-row sm:items-center sm:px-7"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-full bg-[#FCEEF2] px-3 py-0.5 text-[12px] font-bold text-[#A63A54]">
                      {GRADE_LABELS[quiz.grade]}
                    </span>
                    <span className="inline-flex items-center gap-1 rounded-full bg-[#FAF3E3] px-3 py-0.5 text-[12px] font-bold text-[#7C5725]">
                      <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>{quiz.durationMin} phút</span>
                    </span>
                    {quiz.bestScore !== null ? (
                      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-3 py-0.5 text-[12px] font-bold text-emerald-700">
                        <Award className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Cao nhất: {quiz.bestScore}/10</span>
                      </span>
                    ) : null}
                  </div>

                  <h2 className="mt-2.5 font-sans text-[20px] font-bold text-[#3B232B]">
                    {quiz.title}
                  </h2>
                  {quiz.description ? (
                    <p className="mt-1.5 max-w-2xl text-[14.5px] leading-relaxed font-medium text-[#593D46]">
                      {quiz.description}
                    </p>
                  ) : null}

                  <div className="mt-3 flex flex-wrap items-center gap-3 text-[13px] font-semibold text-[#593D46]">
                    <span className="inline-flex items-center gap-1">
                      <CheckCircle2 className="h-3.5 w-3.5 text-[#BE4B66]" />
                      Phần I: {quiz.questionCounts.part1} câu TN
                    </span>
                    <span>·</span>
                    <span>Phần II: {quiz.questionCounts.part2} câu Đúng/Sai</span>
                    <span>·</span>
                    <span>Phần III: {quiz.questionCounts.part3} câu Trả lời ngắn</span>
                  </div>
                </div>

                <Link
                  href={`/luyen-de/${quiz.slug}`}
                  className="btn-shimmer inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-[#BE4B66] px-6 py-3 text-[14.5px] font-bold text-[#FFFDFB] shadow-[0_10px_24px_-10px_rgba(190,75,102,0.45)] transition-colors hover:bg-[#A63A54]"
                >
                  <Sparkles className="h-4 w-4 text-[#FAF3E3]" aria-hidden="true" />
                  <span>Bắt đầu làm bài</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </article>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}
