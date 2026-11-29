"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  Award,
  BarChart3,
  BookOpen,
  Calendar,
  CheckCircle2,
  Heart,
  MessageCircle,
  Printer,
  Target,
} from "lucide-react";
import { apiFetch } from "@/lib/api";

interface ParentReportResponse {
  report: {
    id: string;
    shareToken: string;
    monthLabel: string;
    teacherComment: string;
    attendanceNote?: string | null;
    targetGoal?: string | null;
    createdAt: string;
    student: {
      fullName: string;
      gradeLabel?: string | null;
      phone?: string | null;
      username: string;
    };
    snapshot: {
      courseProgress?: Array<{
        courseTitle: string;
        cohortTag: string;
        completed: number;
        total: number;
        percent: number;
      }>;
      quizScores?: Array<{
        quizTitle: string;
        score: number;
        maxScore: number;
        submittedAt: string;
      }>;
      monthlyTrend?: Array<{
        month: string;
        avgScore: number;
        attempts: number;
      }>;
      averageQuizScore?: number | null;
      totalCompletedLessons?: number;
    };
  };
  teacher: {
    name: string;
    avatarUrl: string;
    hotlineDisplay: string;
    zaloUrl: string;
    address: string;
    academicYear: string;
  };
}

export function ParentReportClient({ token }: { token: string }) {
  const [data, setData] = useState<ParentReportResponse | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    apiFetch<ParentReportResponse>(
      `/api/public/reports/${encodeURIComponent(token)}`,
    )
      .then((res) => {
        if (!active) return;
        setData(res);
      })
      .catch((err) => {
        if (!active) return;
        setErrorMsg(
          err instanceof Error
            ? err.message
            : "Không tìm thấy phiếu báo cáo học tập này.",
        );
      });
    return () => {
      active = false;
    };
  }, [token]);

  if (errorMsg) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#FCF9F7] px-4 font-sans">
        <div className="editorial-card max-w-md rounded-3xl bg-[#FFFDFB] p-8 text-center">
          <h1 className="font-serif text-[24px] font-bold text-[#3B232B]">
            Không tìm thấy phiếu báo cáo
          </h1>
          <p className="mt-2 text-[15px] font-medium text-[#593D46]">
            {errorMsg}
          </p>
          <Link
            href="/"
            className="mt-5 inline-flex rounded-xl bg-[#BE4B66] px-5 py-2.5 text-[14.5px] font-bold text-[#FFFDFB]"
          >
            Về Trang chủ 2T Chem Class
          </Link>
        </div>
      </main>
    );
  }

  if (!data) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#FCF9F7] font-sans text-[15px] font-semibold text-[#593D46]">
        Đang mở phiếu báo cáo học tập từ Cô Thảo...
      </div>
    );
  }

  const { report, teacher } = data;
  const courses = report.snapshot?.courseProgress || [];
  const quizzes = report.snapshot?.quizScores || [];
  const monthlyTrend = report.snapshot?.monthlyTrend || [];

  return (
    <div className="min-h-screen bg-[#FCF9F7] px-3.5 py-5 font-sans sm:px-4 sm:py-12 print:bg-white print:p-0">
      {/* Top Action Bar (hidden when printing) */}
      <div className="mx-auto mb-4 flex max-w-3xl items-center justify-between gap-2 sm:mb-5 sm:gap-3 print:hidden">
        <Link
          href="/"
          className="text-[13.5px] font-bold whitespace-nowrap text-[#A63A54] hover:text-[#BE4B66] sm:text-[14px]"
        >
          ← 2T Chem Class
        </Link>
        <button
          type="button"
          onClick={() => window.print()}
          className="btn-shimmer inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-[#BE4B66] px-3.5 py-2 text-[13px] font-bold whitespace-nowrap text-[#FFFDFB] hover:bg-[#A63A54] sm:gap-2 sm:px-4 sm:text-[14px]"
        >
          <Printer className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span className="sm:hidden">In / Lưu PDF</span>
          <span className="hidden sm:inline">In / Lưu PDF gửi Zalo Phụ huynh</span>
        </button>
      </div>

      {/* Editorial Storybook Parent Report Card */}
      <article className="editorial-card mx-auto max-w-3xl overflow-hidden rounded-[22px] border-2 border-[rgba(200,159,101,0.45)] bg-[#FFFDFB] sm:rounded-[28px] print:rounded-none print:border print:shadow-none">
        {/* Letterhead */}
        <header className="border-b border-[rgba(190,75,102,0.16)] bg-gradient-to-r from-[#FDF2F5] via-[#FFFDFB] to-[#FAF3E3]/80 px-4.5 py-5 sm:px-10 sm:py-7">
          <div className="flex flex-col items-start justify-between gap-3.5 sm:flex-row sm:items-center sm:gap-4">
            <div className="flex items-center gap-3 sm:gap-4">
              <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-full border-2 border-[#C89F65] sm:h-16 sm:w-16">
                <Image
                  src={teacher.avatarUrl}
                  alt={teacher.name}
                  fill
                  sizes="64px"
                  className="object-cover object-top"
                />
              </div>
              <div>
                <p className="text-[11.5px] font-bold tracking-wide text-[#A63A54] uppercase sm:text-[13px]">
                  2T Chem Class · {teacher.academicYear}
                </p>
                <h1 className="mt-0.5 font-serif text-[21px] leading-tight font-bold text-[#3B232B] sm:text-[29px]">
                  Phiếu Báo Cáo Học Tập
                </h1>
                <p className="mt-0.5 text-[13px] font-semibold text-[#593D46] sm:text-[14px]">
                  GV: {teacher.name}
                </p>
              </div>
            </div>

            <span className="inline-flex items-center gap-1.5 rounded-full border border-[rgba(200,159,101,0.55)] bg-[#FFFDFB] px-3.5 py-1 text-[12.5px] font-bold text-[#7C5725] sm:px-4 sm:py-1.5 sm:text-[13.5px]">
              <Calendar className="h-3.5 w-3.5 sm:h-4 sm:w-4" aria-hidden="true" />
              <span>{report.monthLabel}</span>
            </span>
          </div>
        </header>

        <div className="space-y-5 px-4.5 py-5 sm:space-y-7 sm:px-10 sm:py-8">
          {/* Student Overview Strip */}
          <section className="grid grid-cols-2 gap-3.5 rounded-2xl border border-[rgba(190,75,102,0.14)] bg-[#FCF9F7] p-4 sm:grid-cols-3 sm:gap-4 sm:p-5">
            <div className="col-span-2 sm:col-span-1">
              <p className="text-[12.5px] font-semibold text-[#593D46]">
                Học viên
              </p>
              <p className="mt-0.5 text-[17px] font-bold text-[#3B232B]">
                {report.student.fullName}
              </p>
              <p className="text-[13px] font-medium text-[#A63A54]">
                {report.student.gradeLabel || "Lớp Hóa 2T Chem"}
              </p>
            </div>
            <div>
              <p className="text-[12.5px] font-semibold text-[#593D46]">
                Video đã hoàn thành
              </p>
              <p className="mt-0.5 font-serif text-[24px] font-bold text-[#BE4B66]">
                {report.snapshot.totalCompletedLessons ?? 0} bài
              </p>
            </div>
            <div>
              <p className="text-[12.5px] font-semibold text-[#593D46]">
                Điểm TB luyện đề 3 phần
              </p>
              <p className="mt-0.5 font-serif text-[24px] font-bold text-[#3B232B]">
                {report.snapshot.averageQuizScore !== null &&
                report.snapshot.averageQuizScore !== undefined
                  ? `${report.snapshot.averageQuizScore} / 10`
                  : "Đang cập nhật"}
              </p>
            </div>
          </section>

          {/* Course Progress */}
          {courses.length > 0 ? (
            <section>
              <h2 className="flex items-center gap-2 font-sans text-[16.5px] font-bold text-[#3B232B]">
                <BookOpen className="h-4.5 w-4.5 text-[#BE4B66]" />
                <span>Tiến độ hoàn thành bài giảng</span>
              </h2>
              <div className="mt-3 space-y-3">
                {courses.map((c) => (
                  <div
                    key={c.courseTitle}
                    className="rounded-xl border border-[rgba(190,75,102,0.14)] bg-[#FFFDFB] p-4"
                  >
                    <div className="flex items-center justify-between gap-2 text-[14.5px]">
                      <span className="font-bold text-[#3B232B]">
                        {c.courseTitle}
                      </span>
                      <span className="font-bold text-[#A63A54]">
                        {c.completed}/{c.total} bài ({c.percent}%)
                      </span>
                    </div>
                    <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-[#FCEEF2]">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-[#BE4B66] to-[#C89F65]"
                        style={{ width: `${c.percent}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </section>
          ) : null}

          {/* Monthly Score Progression Bar Chart */}
          {monthlyTrend.length > 0 ? (
            <section className="rounded-2xl border border-[rgba(200,159,101,0.38)] bg-[#FAF3E3]/45 p-4.5 sm:p-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="flex items-center gap-2 font-sans text-[16px] font-bold text-[#3B232B]">
                  <BarChart3 className="h-4.5 w-4.5 text-[#BE4B66]" />
                  <span>Biểu đồ tiến bộ điểm trung bình theo tháng</span>
                </h2>
                <span className="text-[12px] font-semibold text-[#7C5725]">
                  Thang điểm 10 · {monthlyTrend.length} tháng gần nhất
                </span>
              </div>
              <div className="mt-4 grid grid-cols-3 gap-3 sm:grid-cols-6">
                {monthlyTrend.map((m) => {
                  const pct = Math.max(
                    15,
                    Math.min(100, Math.round((m.avgScore / 10) * 100)),
                  );
                  return (
                    <div
                      key={m.month}
                      className="flex flex-col items-center gap-1.5 rounded-xl border border-[rgba(190,75,102,0.12)] bg-[#FFFDFB] p-2.5 text-center"
                    >
                      <span className="font-serif text-[16px] font-bold text-[#BE4B66]">
                        {m.avgScore}
                      </span>
                      <div className="flex h-24 w-9 items-end overflow-hidden rounded-lg bg-[#FCEEF2]">
                        <div
                          className="w-full rounded-t-md bg-gradient-to-t from-[#BE4B66] to-[#C89F65] print:bg-[#BE4B66]"
                          style={{ height: `${pct}%` }}
                        />
                      </div>
                      <span className="text-[12px] font-bold text-[#3B232B]">
                        {m.month}
                      </span>
                      <span className="text-[10.5px] font-medium text-[#8C5A68]">
                        {m.attempts} đề
                      </span>
                    </div>
                  );
                })}
              </div>
            </section>
          ) : null}

          {/* Recent 3-Part Quiz Scores */}
          {quizzes.length > 0 ? (
            <section>
              <h2 className="flex items-center gap-2 font-sans text-[16.5px] font-bold text-[#3B232B]">
                <Award className="h-4.5 w-4.5 text-[#C89F65]" />
                <span>Kết quả luyện đề 3 phần gần đây</span>
              </h2>
              <ul className="mt-3 divide-y divide-[rgba(190,75,102,0.12)] rounded-xl border border-[rgba(190,75,102,0.14)] bg-[#FCF9F7]">
                {quizzes.map((q, idx) => (
                  <li
                    key={`${q.quizTitle}-${idx}`}
                    className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 text-[14px]"
                  >
                    <span className="font-semibold text-[#3B232B]">
                      {q.quizTitle}
                    </span>
                    <span className="rounded-full bg-[#FCEEF2] px-3 py-0.5 font-bold text-[#A63A54]">
                      {q.score} / {q.maxScore} điểm
                    </span>
                  </li>
                ))}
              </ul>
            </section>
          ) : null}

          {/* Teacher Comment */}
          <section className="rounded-2xl border border-[rgba(190,75,102,0.22)] bg-[#FDF2F5]/65 p-5 sm:p-6">
            <h2 className="flex items-center gap-2 font-sans text-[16.5px] font-bold text-[#A63A54]">
              <Heart className="h-4.5 w-4.5 fill-[#BE4B66]/25 text-[#BE4B66]" />
              <span>Nhận xét riêng của {teacher.name}</span>
            </h2>
            <p className="mt-2.5 whitespace-pre-line text-[15.5px] leading-relaxed font-medium text-[#3B232B]">
              {report.teacherComment}
            </p>

            {report.attendanceNote || report.targetGoal ? (
              <div className="mt-4 grid grid-cols-1 gap-3 border-t border-[rgba(190,75,102,0.14)] pt-4 sm:grid-cols-2">
                {report.attendanceNote ? (
                  <div className="flex items-start gap-2 text-[14px]">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                    <span>
                      <strong className="text-[#3B232B]">Chuyên cần:</strong>{" "}
                      <span className="text-[#593D46]">
                        {report.attendanceNote}
                      </span>
                    </span>
                  </div>
                ) : null}
                {report.targetGoal ? (
                  <div className="flex items-start gap-2 text-[14px]">
                    <Target className="mt-0.5 h-4 w-4 shrink-0 text-[#BE4B66]" />
                    <span>
                      <strong className="text-[#3B232B]">Mục tiêu tháng tới:</strong>{" "}
                      <span className="text-[#593D46]">{report.targetGoal}</span>
                    </span>
                  </div>
                ) : null}
              </div>
            ) : null}
          </section>

          {/* Footer Contact */}
          <footer className="flex flex-col items-start justify-between gap-3 border-t border-[rgba(190,75,102,0.14)] pt-5 text-[13.5px] text-[#593D46] sm:flex-row sm:items-center">
            <div>
              <p className="font-bold text-[#3B232B]">{teacher.name}</p>
              <p>{teacher.address}</p>
            </div>
            <a
              href={teacher.zaloUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-xl border border-[rgba(190,75,102,0.25)] bg-[#FCEEF2] px-4 py-2 font-bold text-[#A63A54] hover:bg-[#BE4B66] hover:text-[#FFFDFB] print:hidden"
            >
              <MessageCircle className="h-4 w-4" />
              <span>Trao đổi với Cô qua Zalo ({teacher.hotlineDisplay})</span>
            </a>
          </footer>
        </div>
      </article>
    </div>
  );
}
