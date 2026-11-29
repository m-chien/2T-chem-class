import { Router } from "express";
import { z } from "zod";
import { GradeLevel, QuizPart } from "@prisma/client";
import { prisma } from "../lib/prisma";
import { optionalAuth, requireAuth } from "../lib/auth";

export const quizRouter = Router();

interface McqOption {
  key: string;
  text: string;
}

interface TrueFalseOption {
  key: string;
  text: string;
  isTrue: boolean;
}

function normalizeNumericAnswer(raw: string): string {
  return raw.trim().replace(/,/g, ".").replace(/\s+/g, "").toLowerCase();
}

function matchShortAnswer(userAns: string, expected: string): boolean {
  const a = normalizeNumericAnswer(userAns);
  const b = normalizeNumericAnswer(expected);
  if (!a || !b) return false;
  if (a === b) return true;
  const numA = Number(a);
  const numB = Number(b);
  if (!Number.isNaN(numA) && !Number.isNaN(numB)) {
    return Math.abs(numA - numB) <= 0.015;
  }
  return false;
}

/**
 * Thang điểm chuẩn Bộ GD cho câu hỏi Đúng/Sai 4 ý:
 * Đúng 1 ý -> 10% | Đúng 2 ý -> 25% | Đúng 3 ý -> 50% | Đúng 4 ý -> 100%
 */
function calcTrueFalseRatio(correctCount: number, totalCount: number): number {
  if (totalCount === 4) {
    if (correctCount === 4) return 1;
    if (correctCount === 3) return 0.5;
    if (correctCount === 2) return 0.25;
    if (correctCount === 1) return 0.1;
    return 0;
  }
  return totalCount > 0 ? correctCount / totalCount : 0;
}

interface GradeableQuestion {
  id: string;
  part: QuizPart;
  prompt: string;
  imageUrl: string | null;
  optionsJson: unknown;
  correctAnswer: string | null;
  explanation: string | null;
  explanationImageUrl: string | null;
  points: number;
}

function gradeQuizQuestions(
  questions: GradeableQuestion[],
  answers: Record<string, unknown>,
) {
  let rawEarned = 0;
  let rawMax = 0;
  const partEarned = { part1: 0, part2: 0, part3: 0 };
  const partMax = { part1: 0, part2: 0, part3: 0 };

  const review = questions.map((q) => {
    const userAns = answers[q.id];
    const maxPts = q.points || 1;
    rawMax += maxPts;

    if (q.part === QuizPart.PART_1_MCQ) {
      partMax.part1 += maxPts;
      const selected =
        typeof userAns === "string" ? userAns.trim().toUpperCase() : "";
      const expected = (q.correctAnswer || "").trim().toUpperCase();
      const isCorrect = Boolean(selected) && selected === expected;
      const earned = isCorrect ? maxPts : 0;
      rawEarned += earned;
      partEarned.part1 += earned;

      return {
        questionId: q.id,
        part: q.part,
        prompt: q.prompt,
        imageUrl: q.imageUrl,
        options: q.optionsJson,
        userAnswer: selected || null,
        correctAnswer: expected,
        isCorrect,
        earnedPoints: earned,
        maxPoints: maxPts,
        explanation: q.explanation || "",
        explanationImageUrl: q.explanationImageUrl,
      };
    }

    if (q.part === QuizPart.PART_2_TRUE_FALSE) {
      partMax.part2 += maxPts;
      const statements = Array.isArray(q.optionsJson)
        ? (q.optionsJson as unknown as TrueFalseOption[])
        : [];
      const userMap =
        userAns && typeof userAns === "object" && !Array.isArray(userAns)
          ? (userAns as Record<string, boolean>)
          : {};

      let correctSubCount = 0;
      const subDetails = statements.map((st) => {
        const picked =
          typeof userMap[st.key] === "boolean" ? userMap[st.key] : null;
        const ok = picked !== null && picked === Boolean(st.isTrue);
        if (ok) correctSubCount += 1;
        return {
          key: st.key,
          text: st.text,
          expected: Boolean(st.isTrue),
          userPick: picked,
          isCorrect: ok,
        };
      });

      const ratio = calcTrueFalseRatio(correctSubCount, statements.length);
      const earned = Math.round(maxPts * ratio * 100) / 100;
      rawEarned += earned;
      partEarned.part2 += earned;

      return {
        questionId: q.id,
        part: q.part,
        prompt: q.prompt,
        imageUrl: q.imageUrl,
        subDetails,
        correctSubCount,
        totalSubCount: statements.length,
        isCorrect: correctSubCount === statements.length,
        earnedPoints: earned,
        maxPoints: maxPts,
        explanation: q.explanation || "",
        explanationImageUrl: q.explanationImageUrl,
      };
    }

    // PART_3_SHORT_ANSWER
    partMax.part3 += maxPts;
    const typed = typeof userAns === "string" ? userAns.trim() : "";
    const expected = (q.correctAnswer || "").trim();
    const isCorrect = matchShortAnswer(typed, expected);
    const earned = isCorrect ? maxPts : 0;
    rawEarned += earned;
    partEarned.part3 += earned;

    return {
      questionId: q.id,
      part: q.part,
      prompt: q.prompt,
      imageUrl: q.imageUrl,
      userAnswer: typed || null,
      correctAnswer: expected,
      isCorrect,
      earnedPoints: earned,
      maxPoints: maxPts,
      explanation: q.explanation || "",
      explanationImageUrl: q.explanationImageUrl,
    };
  });

  const normalizedScore =
    rawMax > 0 ? Math.round((rawEarned / rawMax) * 1000) / 100 : 0;

  const breakdown = {
    part1: {
      earned: Math.round(partEarned.part1 * 100) / 100,
      max: Math.round(partMax.part1 * 100) / 100,
    },
    part2: {
      earned: Math.round(partEarned.part2 * 100) / 100,
      max: Math.round(partMax.part2 * 100) / 100,
    },
    part3: {
      earned: Math.round(partEarned.part3 * 100) / 100,
      max: Math.round(partMax.part3 * 100) / 100,
    },
  };

  return {
    normalizedScore,
    rawEarned: Math.round(rawEarned * 100) / 100,
    rawMax: Math.round(rawMax * 100) / 100,
    breakdown,
    review,
  };
}

/**
 * GET /api/quizzes
 * Danh sách đề luyện thi 3 phần (có kèm điểm cao nhất nếu học sinh đã đăng nhập).
 */
quizRouter.get("/", optionalAuth, async (req, res) => {
  try {
    const gradeParam =
      typeof req.query.grade === "string" ? req.query.grade : "";
    const validGrades = new Set<string>(Object.values(GradeLevel));
    const gradeFilter = validGrades.has(gradeParam)
      ? (gradeParam as GradeLevel)
      : undefined;

    const quizzes = await prisma.practiceQuiz.findMany({
      where: {
        isPublished: true,
        ...(gradeFilter ? { grade: gradeFilter } : {}),
      },
      orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }],
      include: {
        questions: {
          select: { id: true, part: true, points: true },
        },
      },
    });

    let userAttempts: Array<{
      id: string;
      quizId: string;
      score: number;
      maxScore: number;
      durationSec: number;
      submittedAt: Date;
      quiz: { title: string; slug: string };
    }> = [];

    if (req.authUser) {
      userAttempts = await prisma.quizAttempt.findMany({
        where: { userId: req.authUser.id },
        orderBy: { submittedAt: "desc" },
        select: {
          id: true,
          quizId: true,
          score: true,
          maxScore: true,
          durationSec: true,
          submittedAt: true,
          quiz: { select: { title: true, slug: true } },
        },
        take: 50,
      });
    }

    const mapped = quizzes.map((q) => {
      const part1Count = q.questions.filter(
        (x) => x.part === QuizPart.PART_1_MCQ,
      ).length;
      const part2Count = q.questions.filter(
        (x) => x.part === QuizPart.PART_2_TRUE_FALSE,
      ).length;
      const part3Count = q.questions.filter(
        (x) => x.part === QuizPart.PART_3_SHORT_ANSWER,
      ).length;
      const myAttempts = userAttempts.filter((a) => a.quizId === q.id);
      const bestScore =
        myAttempts.length > 0
          ? Math.max(...myAttempts.map((a) => a.score))
          : null;

      return {
        id: q.id,
        slug: q.slug,
        title: q.title,
        description: q.description,
        grade: q.grade,
        durationMin: q.durationMin,
        isPublic: q.isPublic,
        questionCounts: {
          total: q.questions.length,
          part1: part1Count,
          part2: part2Count,
          part3: part3Count,
        },
        attemptCount: myAttempts.length,
        bestScore,
      };
    });

    res.json({
      quizzes: mapped,
      recentAttempts: userAttempts.slice(0, 10).map((a) => ({
        id: a.id,
        quizId: a.quizId,
        quizTitle: a.quiz.title,
        quizSlug: a.quiz.slug,
        score: a.score,
        maxScore: a.maxScore,
        durationSec: a.durationSec,
        submittedAt: a.submittedAt,
      })),
    });
  } catch (err) {
    console.error("GET /quizzes error:", err);
    res.status(500).json({ message: "Không thể tải danh sách đề luyện thi." });
  }
});

/**
 * GET /api/quizzes/attempts/:attemptId
 * Xem lại chi tiết 1 lần làm bài đã nộp (câu đúng/sai, đáp án đã chọn & lời giải Cô Thảo).
 */
quizRouter.get("/attempts/:attemptId", requireAuth, async (req, res) => {
  try {
    const authUser = req.authUser!;
    const attempt = await prisma.quizAttempt.findUnique({
      where: { id: String(req.params.attemptId) },
      include: {
        quiz: {
          include: {
            questions: {
              orderBy: [{ part: "asc" }, { sortOrder: "asc" }],
            },
          },
        },
      },
    });

    if (!attempt) {
      res.status(404).json({ message: "Không tìm thấy bài làm này." });
      return;
    }

    const isStaff =
      authUser.role === "ADMIN" || authUser.role === "TEACHER_ASSISTANT";
    if (attempt.userId !== authUser.id && !isStaff) {
      res.status(403).json({ message: "Em không có quyền xem bài làm này." });
      return;
    }

    const savedAnswers =
      attempt.answersJson && typeof attempt.answersJson === "object"
        ? (attempt.answersJson as Record<string, unknown>)
        : {};
    const graded = gradeQuizQuestions(attempt.quiz.questions, savedAnswers);

    res.json({
      attempt: {
        id: attempt.id,
        quizSlug: attempt.quiz.slug,
        quizTitle: attempt.quiz.title,
        score: attempt.score,
        maxScore: attempt.maxScore,
        durationSec: attempt.durationSec,
        submittedAt: attempt.submittedAt,
        answers: savedAnswers,
        rawEarned: graded.rawEarned,
        rawMax: graded.rawMax,
        breakdown: graded.breakdown,
        review: graded.review,
      },
    });
  } catch (err) {
    console.error("GET /quizzes/attempts/:attemptId error:", err);
    res.status(500).json({ message: "Không thể tải chi tiết bài làm." });
  }
});

/**
 * GET /api/quizzes/:slug
 * Lấy nội dung câu hỏi để làm bài (KHÔNG trả đáp án đúng trước khi nộp!).
 */
quizRouter.get("/:slug", optionalAuth, async (req, res) => {
  try {
    const slug = String(req.params.slug);
    const quiz = await prisma.practiceQuiz.findUnique({
      where: { slug },
      include: {
        questions: {
          orderBy: [{ part: "asc" }, { sortOrder: "asc" }],
        },
      },
    });

    if (!quiz || !quiz.isPublished) {
      res.status(404).json({ message: "Không tìm thấy đề luyện thi này." });
      return;
    }

    const sanitizedQuestions = quiz.questions.map((q) => {
      let options: Array<{ key: string; text: string }> = [];
      if (Array.isArray(q.optionsJson)) {
        options = (q.optionsJson as unknown as Array<McqOption | TrueFalseOption>).map(
          (opt) => ({
            key: String(opt.key),
            text: String(opt.text),
          }),
        );
      }

      return {
        id: q.id,
        part: q.part,
        sortOrder: q.sortOrder,
        prompt: q.prompt,
        imageUrl: q.imageUrl,
        options,
        points: q.points,
      };
    });

    res.json({
      quiz: {
        id: quiz.id,
        slug: quiz.slug,
        title: quiz.title,
        description: quiz.description,
        grade: quiz.grade,
        durationMin: quiz.durationMin,
        questions: sanitizedQuestions,
      },
    });
  } catch (err) {
    console.error("GET /quizzes/:slug error:", err);
    res.status(500).json({ message: "Không thể tải đề luyện thi." });
  }
});

const submitSchema = z.object({
  guestName: z.string().trim().max(100).optional(),
  durationSec: z.number().int().min(0).max(14400).default(0),
  answers: z.record(z.string(), z.unknown()),
});

/**
 * POST /api/quizzes/:slug/submit
 * Tự động chấm điểm chuẩn 3 phần Bộ GD trên server, lưu QuizAttempt và trả giải chi tiết.
 */
quizRouter.post("/:slug/submit", optionalAuth, async (req, res) => {
  try {
    const slug = String(req.params.slug);
    const parsed = submitSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ message: "Dữ liệu bài làm không hợp lệ." });
      return;
    }

    const quiz = await prisma.practiceQuiz.findUnique({
      where: { slug },
      include: {
        questions: {
          orderBy: [{ part: "asc" }, { sortOrder: "asc" }],
        },
      },
    });

    if (!quiz || !quiz.isPublished) {
      res.status(404).json({ message: "Không tìm thấy đề luyện thi." });
      return;
    }

    const { normalizedScore, rawEarned, rawMax, breakdown, review } =
      gradeQuizQuestions(quiz.questions, parsed.data.answers);

    const attempt = await prisma.quizAttempt.create({
      data: {
        quizId: quiz.id,
        userId: req.authUser?.id || null,
        guestName: req.authUser
          ? req.authUser.fullName
          : parsed.data.guestName || "Học sinh tự luyện",
        score: normalizedScore,
        maxScore: 10,
        durationSec: parsed.data.durationSec,
        answersJson: parsed.data.answers as object,
        breakdownJson: breakdown,
      },
    });

    res.status(201).json({
      attemptId: attempt.id,
      score: normalizedScore,
      maxScore: 10,
      rawEarned,
      rawMax,
      breakdown,
      review,
    });
  } catch (err) {
    console.error("POST /quizzes/:slug/submit error:", err);
    res.status(500).json({ message: "Không thể chấm điểm bài làm." });
  }
});
