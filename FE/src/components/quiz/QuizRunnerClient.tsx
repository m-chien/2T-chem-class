"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Award,
  CheckCircle2,
  Clock,
  RotateCcw,
  Send,
  XCircle,
} from "lucide-react";
import { apiFetch } from "@/lib/api";
import { ChemText } from "@/components/quiz/ChemText";
import {
  FALLBACK_QUIZZES,
  type FallbackQuizFull,
  type QuizPartType,
  type QuizQuestionClientItem,
} from "@/data/quiz-fallback-data";

interface QuizDetailPayload {
  id: string;
  slug: string;
  title: string;
  description?: string | null;
  grade: string;
  durationMin: number;
  questions: QuizQuestionClientItem[];
}

interface ReviewItem {
  questionId: string;
  part: QuizPartType;
  prompt: string;
  options?: Array<{ key: string; text: string }>;
  subDetails?: Array<{
    key: string;
    text: string;
    expected: boolean;
    userPick: boolean | null;
    isCorrect: boolean;
  }>;
  correctSubCount?: number;
  totalSubCount?: number;
  userAnswer?: string | null;
  correctAnswer?: string;
  isCorrect: boolean;
  earnedPoints: number;
  maxPoints: number;
  explanation: string;
  explanationImageUrl?: string | null;
}

interface SubmitResultPayload {
  score: number;
  maxScore: number;
  rawEarned: number;
  rawMax: number;
  breakdown: {
    part1: { earned: number; max: number };
    part2: { earned: number; max: number };
    part3: { earned: number; max: number };
  };
  review: ReviewItem[];
}

function formatClock(sec: number) {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

function gradeFallbackLocally(
  fb: FallbackQuizFull,
  answers: Record<string, unknown>,
): SubmitResultPayload {
  let rawEarned = 0;
  let rawMax = 0;
  const partEarned = { part1: 0, part2: 0, part3: 0 };
  const partMax = { part1: 0, part2: 0, part3: 0 };

  const review: ReviewItem[] = fb.questions.map((q) => {
    rawMax += q.points;
    const ans = answers[q.id];

    if (q.part === "PART_1_MCQ") {
      partMax.part1 += q.points;
      const picked = typeof ans === "string" ? ans.toUpperCase() : null;
      const ok = Boolean(picked) && picked === q.correctAnswer;
      const earned = ok ? q.points : 0;
      rawEarned += earned;
      partEarned.part1 += earned;
      return {
        questionId: q.id,
        part: q.part,
        prompt: q.prompt,
        options: q.options,
        userAnswer: picked,
        correctAnswer: q.correctAnswer,
        isCorrect: ok,
        earnedPoints: earned,
        maxPoints: q.points,
        explanation: q.explanation,
      };
    }

    if (q.part === "PART_2_TRUE_FALSE") {
      partMax.part2 += q.points;
      const userMap =
        ans && typeof ans === "object" ? (ans as Record<string, boolean>) : {};
      let correctSubs = 0;
      const subDetails = q.options.map((opt) => {
        const expected = Boolean(q.trueFalseAnswers?.[opt.key]);
        const userPick =
          typeof userMap[opt.key] === "boolean" ? userMap[opt.key] : null;
        const ok = userPick !== null && userPick === expected;
        if (ok) correctSubs += 1;
        return {
          key: opt.key,
          text: opt.text,
          expected,
          userPick,
          isCorrect: ok,
        };
      });
      const ratio =
        correctSubs === 4
          ? 1
          : correctSubs === 3
            ? 0.5
            : correctSubs === 2
              ? 0.25
              : correctSubs === 1
                ? 0.1
                : 0;
      const earned = Math.round(q.points * ratio * 100) / 100;
      rawEarned += earned;
      partEarned.part2 += earned;
      return {
        questionId: q.id,
        part: q.part,
        prompt: q.prompt,
        subDetails,
        correctSubCount: correctSubs,
        totalSubCount: q.options.length,
        isCorrect: correctSubs === q.options.length,
        earnedPoints: earned,
        maxPoints: q.points,
        explanation: q.explanation,
      };
    }

    partMax.part3 += q.points;
    const typed = typeof ans === "string" ? ans.trim() : "";
    const normA = typed.replace(/,/g, ".");
    const normB = (q.correctAnswer || "").replace(/,/g, ".");
    const ok =
      Boolean(normA) &&
      (normA === normB ||
        (!Number.isNaN(Number(normA)) &&
          !Number.isNaN(Number(normB)) &&
          Math.abs(Number(normA) - Number(normB)) <= 0.015));
    const earned = ok ? q.points : 0;
    rawEarned += earned;
    partEarned.part3 += earned;
    return {
      questionId: q.id,
      part: q.part,
      prompt: q.prompt,
      userAnswer: typed || null,
      correctAnswer: q.correctAnswer,
      isCorrect: ok,
      earnedPoints: earned,
      maxPoints: q.points,
      explanation: q.explanation,
    };
  });

  const score = rawMax > 0 ? Math.round((rawEarned / rawMax) * 1000) / 100 : 0;
  return {
    score,
    maxScore: 10,
    rawEarned: Math.round(rawEarned * 100) / 100,
    rawMax: Math.round(rawMax * 100) / 100,
    breakdown: {
      part1: { earned: partEarned.part1, max: partMax.part1 },
      part2: { earned: partEarned.part2, max: partMax.part2 },
      part3: { earned: partEarned.part3, max: partMax.part3 },
    },
    review,
  };
}

export function QuizRunnerClient({ slug }: { slug: string }) {
  const fallback = useMemo(
    () => FALLBACK_QUIZZES.find((q) => q.slug === slug) ?? null,
    [slug],
  );

  const [quiz, setQuiz] = useState<QuizDetailPayload | null>(fallback);
  const [loading, setLoading] = useState(!fallback);
  const [isLive, setIsLive] = useState(false);

  const [answers, setAnswers] = useState<Record<string, unknown>>({});
  const [remainingSec, setRemainingSec] = useState<number>(
    (fallback?.durationMin || 20) * 60,
  );
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState<SubmitResultPayload | null>(null);
  const startedAtRef = useRef<number>(Date.now());

  useEffect(() => {
    let active = true;
    apiFetch<{ quiz: QuizDetailPayload }>(
      `/api/quizzes/${encodeURIComponent(slug)}`,
    )
      .then((res) => {
        if (!active) return;
        setQuiz(res.quiz);
        setRemainingSec((res.quiz.durationMin || 20) * 60);
        startedAtRef.current = Date.now();
        setIsLive(true);
        setLoading(false);
      })
      .catch(() => {
        if (!active) return;
        setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [slug]);

  const handleSubmit = useCallback(async () => {
    if (!quiz || submitting || result) return;
    setSubmitting(true);
    const elapsedSec = Math.max(
      1,
      Math.round((Date.now() - startedAtRef.current) / 1000),
    );

    if (isLive) {
      try {
        const res = await apiFetch<SubmitResultPayload>(
          `/api/quizzes/${encodeURIComponent(slug)}/submit`,
          {
            method: "POST",
            body: JSON.stringify({
              durationSec: elapsedSec,
              answers,
            }),
          },
        );
        setResult(res);
        setSubmitting(false);
        window.scrollTo({ top: 0, behavior: "smooth" });
        return;
      } catch {
        // Fallback chấm cục bộ nếu mất mạng giữa chừng
      }
    }

    if (fallback) {
      setResult(gradeFallbackLocally(fallback, answers));
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
    setSubmitting(false);
  }, [quiz, submitting, result, isLive, slug, answers, fallback]);

  // Countdown timer
  useEffect(() => {
    if (!quiz || result) return;
    const timer = window.setInterval(() => {
      setRemainingSec((prev) => {
        if (prev <= 1) {
          window.clearInterval(timer);
          void handleSubmit();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [quiz, result, handleSubmit]);

  const grouped = useMemo(() => {
    const qs = quiz?.questions ?? [];
    return {
      part1: qs.filter((q) => q.part === "PART_1_MCQ"),
      part2: qs.filter((q) => q.part === "PART_2_TRUE_FALSE"),
      part3: qs.filter((q) => q.part === "PART_3_SHORT_ANSWER"),
    };
  }, [quiz]);

  const answeredCount = useMemo(() => {
    if (!quiz) return 0;
    return quiz.questions.filter((q) => {
      const a = answers[q.id];
      if (q.part === "PART_1_MCQ") return typeof a === "string" && a.length > 0;
      if (q.part === "PART_3_SHORT_ANSWER")
        return typeof a === "string" && a.trim().length > 0;
      if (q.part === "PART_2_TRUE_FALSE") {
        return (
          a &&
          typeof a === "object" &&
          Object.keys(a as Record<string, boolean>).length > 0
        );
      }
      return false;
    }).length;
  }, [quiz, answers]);

  function resetQuiz() {
    setAnswers({});
    setResult(null);
    setRemainingSec((quiz?.durationMin || 20) * 60);
    startedAtRef.current = Date.now();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center font-sans text-[15px] font-semibold text-[#593D46]">
        Đang mở đề luyện thi 3 phần...
      </div>
    );
  }

  if (!quiz) {
    return (
      <main className="mx-auto max-w-xl px-4 py-16 text-center font-sans">
        <div className="editorial-card rounded-3xl bg-[#FFFDFB] p-8">
          <h1 className="font-serif text-[24px] font-bold text-[#3B232B]">
            Không tìm thấy đề luyện này
          </h1>
          <Link
            href="/luyen-de"
            className="mt-5 inline-flex items-center gap-1.5 rounded-xl bg-[#BE4B66] px-5 py-2.5 text-[14.5px] font-bold text-[#FFFDFB]"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Quay lại phòng luyện đề</span>
          </Link>
        </div>
      </main>
    );
  }

  const reviewMap = new Map(
    (result?.review || []).map((r) => [r.questionId, r]),
  );

  return (
    <main className="min-h-screen bg-[#FCF9F7] pb-20 font-sans">
      {/* Sticky Exam Status Bar (Syncs with 60px mobile / 72px desktop header) */}
      <div className="sticky top-[60px] z-30 border-b border-[rgba(190,75,102,0.16)] bg-[#FFFDFB]/96 backdrop-blur-md sm:top-[72px]">
        <div className="mx-auto flex max-w-6xl flex-col gap-2 px-3.5 py-2.5 sm:flex-row sm:items-center sm:justify-between sm:gap-3 sm:px-6 sm:py-3 lg:px-8">
          <div className="flex min-w-0 items-center gap-2 sm:gap-3">
            <Link
              href="/luyen-de"
              className="inline-flex shrink-0 items-center gap-1 text-[13px] font-bold text-[#A63A54] hover:text-[#BE4B66] sm:text-[13.5px]"
            >
              <ArrowLeft className="h-4 w-4" />
              <span className="hidden sm:inline">Danh sách đề</span>
            </Link>
            <span className="text-[#D8BCC4]">|</span>
            <h1 className="truncate text-[14px] font-bold text-[#3B232B] sm:text-[15.5px]">
              {quiz.title}
            </h1>
          </div>

          <div className="flex items-center justify-between gap-2 sm:justify-end sm:gap-3">
            <span className="rounded-full bg-[#FAF3E3] px-2.5 py-1 text-[12px] font-bold text-[#7C5725] sm:px-3 sm:text-[13px]">
              {answeredCount}/{quiz.questions.length} câu
            </span>

            {!result ? (
              <div className="flex items-center gap-2">
                <span
                  className={`inline-flex items-center gap-1 rounded-full px-3 py-1 font-mono text-[12.5px] font-bold sm:gap-1.5 sm:px-3.5 sm:text-[13.5px] ${
                    remainingSec <= 180
                      ? "bg-rose-100 text-[#A63A54]"
                      : "bg-[#FCEEF2] text-[#A63A54]"
                  }`}
                >
                  <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{formatClock(remainingSec)}</span>
                </span>
                <button
                  type="button"
                  disabled={submitting}
                  onClick={() => void handleSubmit()}
                  className="btn-shimmer inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-[#BE4B66] px-3.5 py-1.5 text-[13px] font-bold text-[#FFFDFB] hover:bg-[#A63A54] disabled:opacity-60 sm:px-4 sm:py-2 sm:text-[14px]"
                >
                  <Send className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{submitting ? "Đang chấm..." : "Nộp bài"}</span>
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={resetQuiz}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-[rgba(200,159,101,0.6)] bg-[#FAF3E3] px-3.5 py-1.5 text-[13px] font-bold text-[#3B232B] hover:bg-[#F3E5C8] sm:px-4 sm:py-2 sm:text-[13.5px]"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Làm lại đề</span>
              </button>
            )}
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-6xl px-3.5 pt-5 sm:px-6 sm:pt-8 lg:px-8">
        {/* RESULT SCORECARD BANNER */}
        {result ? (
          <section className="editorial-card mb-8 rounded-[26px] bg-gradient-to-r from-[#FDF2F5] via-[#FFFDFB] to-[#FAF3E3]/80 p-6 sm:p-8">
            <div className="flex flex-col justify-between gap-6 md:flex-row md:items-center">
              <div>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FFFDFB] px-3 py-1 text-[12.5px] font-bold text-[#A63A54] shadow-xs">
                  <Award className="h-4 w-4 text-[#C89F65]" />
                  <span>Kết quả chấm tự động chuẩn Bộ GD</span>
                </span>
                <h2 className="mt-3 font-serif text-[34px] font-bold text-[#3B232B] sm:text-[42px]">
                  <span className="text-[#BE4B66]">{result.score}</span> / 10 điểm
                </h2>
                <p className="mt-1 text-[15px] font-medium text-[#593D46]">
                  {result.score >= 8.5
                    ? "Xuất sắc lắm em ơi! Phong độ 9+ rất vững rồi, xem lại kỹ các câu giải thích bên dưới để chắc chắn không mất điểm oan nhé!"
                    : result.score >= 6.5
                      ? "Khá tốt rồi em! Xem kỹ phần lời giải bên dưới những câu sai để lần sau bứt lên 8.5 – 9+ nhé!"
                      : "Không sao hết em nhé! Luyện đề là để phát hiện lỗ hổng kiến thức sớm — đọc kỹ lời giải của Cô bên dưới rồi làm lại 1 lượt là nhớ liền!"}
                </p>
              </div>

              <div className="grid grid-cols-3 gap-3 text-center">
                <div className="rounded-2xl border border-[rgba(190,75,102,0.16)] bg-[#FFFDFB] px-4 py-3">
                  <p className="text-[12px] font-bold text-[#593D46]">Phần I</p>
                  <p className="mt-1 font-serif text-[20px] font-bold text-[#3B232B]">
                    {result.breakdown.part1.earned}/{result.breakdown.part1.max}
                  </p>
                </div>
                <div className="rounded-2xl border border-[rgba(190,75,102,0.16)] bg-[#FFFDFB] px-4 py-3">
                  <p className="text-[12px] font-bold text-[#593D46]">Phần II</p>
                  <p className="mt-1 font-serif text-[20px] font-bold text-[#3B232B]">
                    {result.breakdown.part2.earned}/{result.breakdown.part2.max}
                  </p>
                </div>
                <div className="rounded-2xl border border-[rgba(190,75,102,0.16)] bg-[#FFFDFB] px-4 py-3">
                  <p className="text-[12px] font-bold text-[#593D46]">Phần III</p>
                  <p className="mt-1 font-serif text-[20px] font-bold text-[#3B232B]">
                    {result.breakdown.part3.earned}/{result.breakdown.part3.max}
                  </p>
                </div>
              </div>
            </div>
          </section>
        ) : null}

        <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12">
          {/* LEFT: ALL 3 PARTS */}
          <div className="space-y-9 lg:col-span-9">
            {/* PART I: MCQ */}
            {grouped.part1.length > 0 ? (
              <section className="space-y-4">
                <div className="border-l-3 border-[#BE4B66] pl-4">
                  <h2 className="font-serif text-[22px] font-bold text-[#3B232B]">
                    Phần I. Trắc nghiệm nhiều phương án lựa chọn
                  </h2>
                  <p className="text-[14px] font-medium text-[#593D46]">
                    Mỗi câu hỏi học sinh chỉ chọn một phương án đúng nhất (A, B, C hoặc D).
                  </p>
                </div>

                {grouped.part1.map((q, idx) => {
                  const selected =
                    typeof answers[q.id] === "string"
                      ? (answers[q.id] as string)
                      : "";
                  const rev = reviewMap.get(q.id);
                  return (
                      <article
                        id={`q-${q.id}`}
                        key={q.id}
                        className="editorial-card scroll-mt-40 rounded-2xl bg-[#FFFDFB] p-4 sm:p-6"
                      >
                        <div className="flex flex-wrap items-start justify-between gap-2 sm:flex-nowrap sm:gap-3">
                        <p className="text-[15.5px] leading-relaxed font-bold text-[#3B232B]">
                          <span className="mr-1.5 text-[#BE4B66]">
                            Câu {idx + 1}.
                          </span>
                          <ChemText text={q.prompt} />
                        </p>
                        {rev ? (
                          <span
                            className={`shrink-0 rounded-full px-2.5 py-0.5 text-[12px] font-bold ${
                              rev.isCorrect
                                ? "bg-emerald-50 text-emerald-700"
                                : "bg-rose-100 text-[#A63A54]"
                            }`}
                          >
                            {rev.isCorrect ? "Đúng" : `Sai · Đáp án ${rev.correctAnswer}`}
                          </span>
                        ) : null}
                      </div>

                      <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                        {q.options.map((opt) => {
                          const isPicked = selected === opt.key;
                          const isRight = rev && rev.correctAnswer === opt.key;
                          const isWrongPicked =
                            rev && isPicked && rev.correctAnswer !== opt.key;

                          let styleClass =
                            "border-[rgba(190,75,102,0.18)] bg-[#FCF9F7] text-[#3B232B] hover:bg-[#FDF2F5]";
                          if (rev) {
                            if (isRight) {
                              styleClass =
                                "border-emerald-400 bg-emerald-50 text-emerald-900";
                            } else if (isWrongPicked) {
                              styleClass =
                                "border-rose-400 bg-rose-50 text-[#A63A54]";
                            } else {
                              styleClass =
                                "border-[rgba(190,75,102,0.12)] bg-[#FCF9F7] text-[#593D46] opacity-75";
                            }
                          } else if (isPicked) {
                            styleClass =
                              "border-[#BE4B66] bg-[#FCEEF2] text-[#A63A54] shadow-xs";
                          }

                          return (
                            <button
                              key={opt.key}
                              type="button"
                              disabled={Boolean(result)}
                              onClick={() =>
                                setAnswers((prev) => ({
                                  ...prev,
                                  [q.id]: opt.key,
                                }))
                              }
                              className={`flex cursor-pointer items-start gap-2.5 rounded-xl border px-4 py-3 text-left text-[14.5px] font-semibold transition-colors disabled:cursor-default ${styleClass}`}
                            >
                              <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-current text-[12.5px] font-bold">
                                {opt.key}
                              </span>
                              <span className="leading-snug">
                                <ChemText text={opt.text} />
                              </span>
                            </button>
                          );
                        })}
                      </div>

                      {rev && rev.explanation ? (
                        <div className="mt-4 rounded-xl border border-[rgba(200,159,101,0.4)] bg-[#FAF3E3]/65 p-4 text-[14px] leading-relaxed font-medium text-[#3B232B]">
                          <strong className="text-[#7C5725]">
                            Giải thích của Cô Thảo:
                          </strong>{" "}
                          <ChemText text={rev.explanation} />
                        </div>
                      ) : null}
                    </article>
                  );
                })}
              </section>
            ) : null}

            {/* PART II: TRUE / FALSE 4 STATEMENTS */}
            {grouped.part2.length > 0 ? (
              <section className="space-y-4">
                <div className="border-l-3 border-[#C89F65] pl-4">
                  <h2 className="font-serif text-[22px] font-bold text-[#3B232B]">
                    Phần II. Trắc nghiệm Đúng / Sai (4 ý a, b, c, d)
                  </h2>
                  <p className="text-[14px] font-medium text-[#593D46]">
                    Thang điểm Bộ GD: Đúng 1 ý (10%) · Đúng 2 ý (25%) · Đúng 3 ý (50%) · Đúng cả 4 ý (100%).
                  </p>
                </div>

                {grouped.part2.map((q, idx) => {
                  const pickedMap =
                    (answers[q.id] as Record<string, boolean> | undefined) || {};
                  const rev = reviewMap.get(q.id);
                  return (
                      <article
                        id={`q-${q.id}`}
                        key={q.id}
                        className="editorial-card scroll-mt-40 rounded-2xl bg-[#FFFDFB] p-4 sm:p-6"
                      >
                        <div className="flex flex-wrap items-start justify-between gap-2 sm:flex-nowrap sm:gap-3">
                        <p className="text-[15.5px] leading-relaxed font-bold text-[#3B232B]">
                          <span className="mr-1.5 text-[#BE4B66]">
                            Câu {idx + 1}.
                          </span>
                          <ChemText text={q.prompt} />
                        </p>
                        {rev ? (
                          <span className="shrink-0 rounded-full bg-[#FAF3E3] px-3 py-0.5 text-[12px] font-bold text-[#7C5725]">
                            Đúng {rev.correctSubCount}/{rev.totalSubCount} ý (+
                            {rev.earnedPoints}/{rev.maxPoints}đ)
                          </span>
                        ) : null}
                      </div>

                      <div className="mt-4 divide-y divide-[rgba(190,75,102,0.12)] rounded-xl border border-[rgba(190,75,102,0.16)] bg-[#FCF9F7]">
                        {q.options.map((opt) => {
                          const val = pickedMap[opt.key];
                          const subRev = rev?.subDetails?.find(
                            (s) => s.key === opt.key,
                          );
                          return (
                            <div
                              key={opt.key}
                              className="flex flex-col justify-between gap-3 px-4 py-3.5 sm:flex-row sm:items-center"
                            >
                              <p className="text-[14.5px] leading-relaxed font-medium text-[#3B232B]">
                                <strong className="mr-1.5 text-[#A63A54]">
                                  {opt.key})
                                </strong>
                                <ChemText text={opt.text} />
                              </p>

                              <div className="flex w-full shrink-0 items-center gap-2 sm:w-auto">
                                <button
                                  type="button"
                                  disabled={Boolean(result)}
                                  onClick={() =>
                                    setAnswers((prev) => ({
                                      ...prev,
                                      [q.id]: {
                                        ...((prev[q.id] as Record<
                                          string,
                                          boolean
                                        >) || {}),
                                        [opt.key]: true,
                                      },
                                    }))
                                  }
                                  className={`flex-1 cursor-pointer rounded-lg border px-3.5 py-2 text-[13px] font-bold transition-colors disabled:cursor-default sm:flex-none sm:py-1.5 ${
                                    val === true
                                      ? "border-[#BE4B66] bg-[#BE4B66] text-[#FFFDFB]"
                                      : "border-[rgba(190,75,102,0.22)] bg-[#FFFDFB] text-[#593D46] hover:bg-[#FCEEF2]"
                                  }`}
                                >
                                  Đúng
                                </button>
                                <button
                                  type="button"
                                  disabled={Boolean(result)}
                                  onClick={() =>
                                    setAnswers((prev) => ({
                                      ...prev,
                                      [q.id]: {
                                        ...((prev[q.id] as Record<
                                          string,
                                          boolean
                                        >) || {}),
                                        [opt.key]: false,
                                      },
                                    }))
                                  }
                                  className={`flex-1 cursor-pointer rounded-lg border px-3.5 py-2 text-[13px] font-bold transition-colors disabled:cursor-default sm:flex-none sm:py-1.5 ${
                                    val === false
                                      ? "border-[#3B232B] bg-[#3B232B] text-[#FFFDFB]"
                                      : "border-[rgba(190,75,102,0.22)] bg-[#FFFDFB] text-[#593D46] hover:bg-[#FCEEF2]"
                                  }`}
                                >
                                  Sai
                                </button>
                                {subRev ? (
                                  subRev.isCorrect ? (
                                    <CheckCircle2 className="h-5 w-5 text-emerald-600" />
                                  ) : (
                                    <span className="inline-flex items-center gap-1 text-[12px] font-bold text-[#A63A54]">
                                      <XCircle className="h-4 w-4" />
                                      <span>
                                        {subRev.expected ? "Đúng" : "Sai"}
                                      </span>
                                    </span>
                                  )
                                ) : null}
                              </div>
                            </div>
                          );
                        })}
                      </div>

                      {rev && rev.explanation ? (
                        <div className="mt-4 rounded-xl border border-[rgba(200,159,101,0.4)] bg-[#FAF3E3]/65 p-4 text-[14px] leading-relaxed font-medium text-[#3B232B]">
                          <strong className="text-[#7C5725]">
                            Giải thích của Cô Thảo:
                          </strong>{" "}
                          <ChemText text={rev.explanation} />
                        </div>
                      ) : null}
                    </article>
                  );
                })}
              </section>
            ) : null}

            {/* PART III: SHORT ANSWER */}
            {grouped.part3.length > 0 ? (
              <section className="space-y-4">
                <div className="border-l-3 border-[#8D5A6B] pl-4">
                  <h2 className="font-serif text-[22px] font-bold text-[#3B232B]">
                    Phần III. Câu hỏi trả lời ngắn (Điền kết quả số)
                  </h2>
                  <p className="text-[14px] font-medium text-[#593D46]">
                    Nhập giá trị số cuối cùng (dùng dấu phẩy hoặc dấu chấm đều được chấp nhận, vd: 8,2 hoặc 8.2).
                  </p>
                </div>

                {grouped.part3.map((q, idx) => {
                  const val =
                    typeof answers[q.id] === "string"
                      ? (answers[q.id] as string)
                      : "";
                  const rev = reviewMap.get(q.id);
                  return (
                      <article
                        id={`q-${q.id}`}
                        key={q.id}
                        className="editorial-card scroll-mt-40 rounded-2xl bg-[#FFFDFB] p-4 sm:p-6"
                      >
                        <div className="flex flex-wrap items-start justify-between gap-2 sm:flex-nowrap sm:gap-3">
                        <p className="text-[15.5px] leading-relaxed font-bold text-[#3B232B]">
                          <span className="mr-1.5 text-[#BE4B66]">
                            Câu {idx + 1}.
                          </span>
                          <ChemText text={q.prompt} />
                        </p>
                        {rev ? (
                          <span
                            className={`shrink-0 rounded-full px-2.5 py-0.5 text-[12px] font-bold ${
                              rev.isCorrect
                                ? "bg-emerald-50 text-emerald-700"
                                : "bg-rose-100 text-[#A63A54]"
                            }`}
                          >
                            {rev.isCorrect
                              ? "Chính xác!"
                              : `Đáp số: ${rev.correctAnswer}`}
                          </span>
                        ) : null}
                      </div>

                      <div className="mt-4 max-w-xs">
                        <input
                          type="text"
                          disabled={Boolean(result)}
                          value={val}
                          onChange={(e) =>
                            setAnswers((prev) => ({
                              ...prev,
                              [q.id]: e.target.value,
                            }))
                          }
                          placeholder="Nhập đáp số (vd: 8,2)"
                          className="w-full rounded-xl border border-[rgba(190,75,102,0.28)] bg-[#FCF9F7] px-4 py-2.5 font-mono text-[15px] font-bold text-[#3B232B] placeholder:font-sans placeholder:font-medium placeholder:text-[#7A5C66]"
                        />
                      </div>

                      {rev && rev.explanation ? (
                        <div className="mt-4 rounded-xl border border-[rgba(200,159,101,0.4)] bg-[#FAF3E3]/65 p-4 text-[14px] leading-relaxed font-medium text-[#3B232B]">
                          <strong className="text-[#7C5725]">
                            Hướng dẫn giải của Cô Thảo:
                          </strong>{" "}
                          <ChemText text={rev.explanation} />
                        </div>
                      ) : null}
                    </article>
                  );
                })}
              </section>
            ) : null}

            {!result ? (
              <div className="flex justify-end pt-2">
                <button
                  type="button"
                  disabled={submitting}
                  onClick={() => void handleSubmit()}
                  className="btn-shimmer inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-2xl bg-[#BE4B66] px-6 py-3.5 text-[15px] font-bold text-[#FFFDFB] shadow-[0_12px_28px_-10px_rgba(190,75,102,0.5)] hover:bg-[#A63A54] sm:w-auto sm:px-8 sm:text-[15.5px]"
                >
                  <Send className="h-4.5 w-4.5" />
                  <span>Nộp bài &amp; Xem đáp án chi tiết</span>
                </button>
              </div>
            ) : null}
          </div>

          {/* RIGHT SIDEBAR: QUESTION NAVIGATOR */}
          <aside className="lg:sticky lg:top-36 lg:col-span-3">
            <div className="editorial-card rounded-2xl bg-[#FFFDFB] p-5">
              <p className="text-[14.5px] font-bold text-[#3B232B]">
                Mục lục câu hỏi
              </p>

              {(
                [
                  { label: "Phần I · Trắc nghiệm", items: grouped.part1 },
                  { label: "Phần II · Đúng/Sai", items: grouped.part2 },
                  { label: "Phần III · Trả lời ngắn", items: grouped.part3 },
                ] as const
              ).map(
                (group) =>
                  group.items.length > 0 && (
                    <div key={group.label} className="mt-4">
                      <p className="text-[12px] font-bold text-[#8C5A68]">
                        {group.label}
                      </p>
                      <div className="mt-2 flex flex-wrap gap-1.5">
                        {group.items.map((q, idx) => {
                          const ans = answers[q.id];
                          const isAnswered =
                            (typeof ans === "string" && ans.trim().length > 0) ||
                            (ans &&
                              typeof ans === "object" &&
                              Object.keys(ans as object).length > 0);
                          const rev = reviewMap.get(q.id);
                          let cls =
                            "border-[rgba(190,75,102,0.22)] bg-[#FCF9F7] text-[#593D46]";
                          if (rev) {
                            cls = rev.isCorrect
                              ? "border-emerald-400 bg-emerald-50 text-emerald-800"
                              : "border-rose-300 bg-rose-50 text-[#A63A54]";
                          } else if (isAnswered) {
                            cls = "border-[#BE4B66] bg-[#BE4B66] text-[#FFFDFB]";
                          }
                          return (
                            <a
                              key={q.id}
                              href={`#q-${q.id}`}
                              className={`flex h-9 w-9 items-center justify-center rounded-lg border text-[13px] font-bold transition-colors ${cls}`}
                            >
                              {idx + 1}
                            </a>
                          );
                        })}
                      </div>
                    </div>
                  ),
              )}
            </div>
          </aside>
        </div>
      </div>
    </main>
  );
}
