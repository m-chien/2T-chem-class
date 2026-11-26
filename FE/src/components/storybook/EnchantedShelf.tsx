"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, BookMarked, Download, FileText } from "lucide-react";
import {
  ENCHANTED_SCROLLS,
  type EnchantedScrollExam,
  type GradeFilter,
} from "@/data/storybook-data";
import { RevealSection } from "@/components/motion/StorybookMotion";

interface EnchantedShelfProps {
  exams?: EnchantedScrollExam[];
  onOpenScroll: (scroll: EnchantedScrollExam) => void;
}

const HOME_FILTER_TABS: { value: GradeFilter; label: string }[] = [
  { value: "ALL", label: "Tiêu biểu" },
  { value: "GRADE_12", label: "Hóa 12" },
  { value: "GRADE_11", label: "Hóa 11" },
  { value: "GRADE_10", label: "Hóa 10" },
  { value: "KHTN", label: "KHTN 9" },
];

const BOOKMARK_BAR_COLORS: Record<EnchantedScrollExam["bookmarkTone"], string> =
  {
    rose: "bg-[#BE4B66]",
    champagne: "bg-[#C89F65]",
    lavender: "bg-[#9E7FB2]",
    plum: "bg-[#8D5A6B]",
  };

/**
 * Asymmetric 4 : 8 Ruled-Paper Exam Binder (Replaces 3x3 Card Grid!)
 */
export function EnchantedShelf({
  exams = ENCHANTED_SCROLLS,
  onOpenScroll,
}: EnchantedShelfProps) {
  const [grade, setGrade] = useState<GradeFilter>("ALL");
  const sourceExams = exams.length > 0 ? exams : ENCHANTED_SCROLLS;

  const visibleExams = useMemo(() => {
    if (grade === "ALL") {
      const featured = sourceExams.filter((item) => item.isFeatured);
      return featured.length > 0 ? featured : sourceExams.slice(0, 6);
    }
    return sourceExams.filter((item) => item.grade === grade).slice(0, 6);
  }, [grade, sourceExams]);

  return (
    <section
      id="kho-de-mien-phi"
      className="relative scroll-mt-20 border-y border-[rgba(190,75,102,0.14)] bg-[#FDF2F5]/50 py-11 sm:scroll-mt-24 sm:py-16 lg:py-24"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 items-start gap-6 sm:gap-10 lg:grid-cols-12 lg:gap-12">
          {/* LEFT COLUMN (4 cols, sticky): Intro + Quick Grade Filter + Full Library Link */}
          <RevealSection className="lg:sticky lg:top-28 lg:col-span-4">
            <p className="font-sans text-[13px] font-bold text-[#A63A54] sm:text-[14px]">
              Tài liệu học tập miễn phí
            </p>
            {/* LORA SERIF H2 */}
            <h2 className="mt-1 font-serif text-[25px] leading-snug font-bold tracking-normal text-[#3B232B] sm:mt-1.5 sm:text-[34px]">
              Kho đề ôn tập Hóa học
            </h2>
            <p className="mt-2 font-sans text-[14px] leading-relaxed font-medium text-[#593D46] sm:mt-3 sm:text-[15px]">
              Tuyển tập đề kiểm tra giữa kì, cuối kì và chuyên đề do Cô Thảo biên soạn chuẩn cấu trúc 3 phần mới, kèm đầy đủ đáp án để em tự luyện tại nhà.
            </p>

            {/* Quick Grade Filter Pills (Single-row swipeable rail on mobile) */}
            <div
              role="tablist"
              aria-label="Lọc nhanh đề ôn tập"
              className="no-scrollbar -mx-4 mt-4 flex flex-nowrap gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:mt-6 sm:flex-wrap sm:px-0 sm:pb-0"
            >
              {HOME_FILTER_TABS.map((tab) => {
                const active = grade === tab.value;
                return (
                  <button
                    key={tab.value}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setGrade(tab.value)}
                    className={`shrink-0 cursor-pointer whitespace-nowrap rounded-full px-3.5 py-1.5 font-sans text-[13px] font-bold transition-colors sm:text-[13.5px] ${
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

            <div className="mt-4 sm:mt-7">
              <Link
                href="/tai-lieu"
                className="btn-shimmer inline-flex w-full items-center justify-center gap-2 rounded-xl border border-[rgba(200,159,101,0.55)] bg-[#FAF3E3] px-5 py-2.5 font-sans text-[14px] font-bold text-[#3B232B] transition-colors hover:bg-[#F3E5C8] sm:w-auto sm:py-3 sm:text-[14.5px]"
              >
                <BookMarked
                  className="h-4 w-4 text-[#8C6530]"
                  aria-hidden="true"
                />
                <span>Xem toàn bộ {sourceExams.length} đề PDF</span>
                <ArrowRight className="h-4 w-4 text-[#8C6530]" aria-hidden="true" />
              </Link>
            </div>
          </RevealSection>

          {/* RIGHT COLUMN (8 cols): Clean Ruled-Paper Exam Ledger */}
          <RevealSection delay={0.1} className="lg:col-span-8">
            <div className="editorial-card overflow-hidden rounded-[20px] bg-[#FFFDFB] sm:rounded-[22px]">
              <ul className="divide-y divide-[rgba(190,75,102,0.12)]">
                {visibleExams.map((exam) => (
                  <li
                    key={exam.id}
                    className="group relative flex flex-col justify-between gap-3 px-4 py-4 transition-colors hover:bg-[#FDF6F8]/80 sm:flex-row sm:items-center sm:gap-4 sm:px-7 sm:py-5"
                  >
                    {/* Slender Vertical Bookmark Ribbon Strip on Left Edge */}
                    <span
                      aria-hidden="true"
                      className={`absolute inset-y-3 left-0 w-[3.5px] rounded-r-full opacity-75 transition-opacity group-hover:opacity-100 ${BOOKMARK_BAR_COLORS[exam.bookmarkTone]}`}
                    />

                    <div className="min-w-0 flex-1 pl-1">
                      <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
                        <span className="rounded-full bg-[#FCEEF2] px-2.5 py-0.5 font-sans text-[11.5px] font-bold text-[#A63A54] sm:text-[12px]">
                          {exam.gradeLabel} · {exam.categoryLabel}
                        </span>
                        <span className="font-sans text-[13px] font-bold text-[#8C5A68] sm:text-[14px]">
                          {exam.sealSymbol}
                        </span>
                        <span className="font-sans text-[12px] font-medium text-[#593D46] sm:text-[13px]">
                          · {exam.questionCount} câu · {exam.durationMin} phút
                        </span>
                      </div>

                      <h3 className="mt-1.5 flex items-start gap-2 font-sans text-[15.5px] leading-snug font-bold text-[#3B232B] sm:text-[17.5px]">
                        <FileText
                          className="mt-0.5 h-4 w-4 shrink-0 text-[#BE4B66] sm:mt-1"
                          aria-hidden="true"
                        />
                        <span>{exam.title}</span>
                      </h3>
                      <p className="mt-1 line-clamp-2 font-sans text-[13.5px] font-medium text-[#593D46] sm:line-clamp-1 sm:text-[14.5px]">
                        {exam.description}
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => onOpenScroll(exam)}
                      className="btn-shimmer inline-flex w-full shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-[rgba(190,75,102,0.28)] bg-[#FCEEF2]/80 px-4 py-2 font-sans text-[13.5px] font-bold text-[#A63A54] transition-colors hover:border-[#BE4B66] hover:bg-[#BE4B66] hover:text-[#FFFDFB] sm:w-auto sm:py-2.5 sm:text-[14px]"
                    >
                      <Download className="h-4 w-4" aria-hidden="true" />
                      <span>Xem &amp; Tải PDF</span>
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          </RevealSection>
        </div>
      </div>
    </section>
  );
}
