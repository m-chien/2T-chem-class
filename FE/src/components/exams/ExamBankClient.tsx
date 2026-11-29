"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { MotionConfig } from "framer-motion";
import { ArrowLeft, FileText, Search, Sparkles } from "lucide-react";
import {
  ENCHANTED_SCROLLS,
  type EnchantedScrollExam,
  type GradeFilter,
} from "@/data/storybook-data";
import { apiFetch } from "@/lib/api";
import {
  ScrollProgressBar,
  TactileCard,
} from "@/components/motion/StorybookMotion";
import { EnchantedScrollModal } from "@/components/storybook/StorybookModals";

const GRADE_DISPLAY: Record<
  Exclude<GradeFilter, "ALL">,
  { label: string; tone: EnchantedScrollExam["bookmarkTone"]; seal: string }
> = {
  GRADE_12: { label: "Hóa 12", tone: "rose", seal: "R–COO–R'" },
  GRADE_11: { label: "Hóa 11", tone: "champagne", seal: "pH" },
  GRADE_10: { label: "Hóa 10", tone: "lavender", seal: "e⁻" },
  KHTN: { label: "KHTN 8–9", tone: "plum", seal: "H₂O" },
};

const FILTER_TABS: { value: GradeFilter; label: string }[] = [
  { value: "ALL", label: "Tất cả đề thi" },
  { value: "GRADE_12", label: "Hóa 12 (2K9)" },
  { value: "GRADE_11", label: "Hóa 11 (2K10)" },
  { value: "GRADE_10", label: "Hóa 10 (2K11)" },
  { value: "KHTN", label: "KHTN 8–9" },
];

const BOOKMARK_TONE_CLASSES: Record<
  EnchantedScrollExam["bookmarkTone"],
  { ribbon: string; chip: string }
> = {
  rose: {
    ribbon: "bg-[#BE4B66]/85",
    chip: "bg-[#FCEEF2] text-[#A63A54]",
  },
  champagne: {
    ribbon: "bg-[#C89F65]/90",
    chip: "bg-[#FAF3E3] text-[#7C5725]",
  },
  lavender: {
    ribbon: "bg-[#9E7FB2]/90",
    chip: "bg-[#F4ECF8] text-[#6B4A80]",
  },
  plum: {
    ribbon: "bg-[#8D5A6B]/85",
    chip: "bg-[#F5EBEE] text-[#6A3D4C]",
  },
};

export function ExamBankClient() {
  const [exams, setExams] = useState<EnchantedScrollExam[]>(ENCHANTED_SCROLLS);
  const [activeGrade, setActiveGrade] = useState<GradeFilter>("ALL");
  const [query, setQuery] = useState("");
  const [selectedScroll, setSelectedScroll] =
    useState<EnchantedScrollExam | null>(null);

  useEffect(() => {
    let active = true;
    apiFetch<{
      exams: Array<{
        id: string;
        code: string;
        title: string;
        grade: Exclude<GradeFilter, "ALL">;
        category: string;
        categoryLabel?: string | null;
        questionCount: number;
        durationMin: number;
        description?: string | null;
        pdfUrl?: string | null;
        downloadCount?: number;
        isFeatured: boolean;
      }>;
    }>("/api/public/exams")
      .then((res) => {
        if (!active || !res.exams || res.exams.length === 0) return;
        const mapped: EnchantedScrollExam[] = res.exams.map((ex) => {
          const base = ENCHANTED_SCROLLS.find((e) => e.code === ex.code);
          const meta = GRADE_DISPLAY[ex.grade] ?? GRADE_DISPLAY.GRADE_12;
          return {
            id: ex.id,
            code: ex.code,
            title: ex.title,
            shortSpineLabel: base?.shortSpineLabel ?? ex.code,
            grade: ex.grade,
            gradeLabel: meta.label,
            categoryLabel: ex.categoryLabel || base?.categoryLabel || "Ôn tập",
            questionCount: ex.questionCount || 28,
            durationMin: ex.durationMin || 50,
            bookmarkTone: base?.bookmarkTone ?? meta.tone,
            sealSymbol: base?.sealSymbol ?? meta.seal,
            updatedLabel: base?.updatedLabel ?? "Cập nhật mới",
            description:
              ex.description ||
              base?.description ||
              "Đề ôn tập chuẩn cấu trúc mới kèm hướng dẫn giải chi tiết.",
            isFeatured: ex.isFeatured,
            pdfUrl: ex.pdfUrl,
            downloadCount: ex.downloadCount ?? 0,
          };
        });
        setExams(mapped);
      })
      .catch(() => {
        // Fallback giữ bộ đề mẫu khi BE offline
      });
    return () => {
      active = false;
    };
  }, []);

  const filteredScrolls = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    return exams.filter((item) => {
      const matchGrade = activeGrade === "ALL" || item.grade === activeGrade;
      const matchQuery =
        !normalized ||
        item.title.toLowerCase().includes(normalized) ||
        item.code.toLowerCase().includes(normalized) ||
        item.description.toLowerCase().includes(normalized);
      return matchGrade && matchQuery;
    });
  }, [exams, activeGrade, query]);

  return (
    <MotionConfig reducedMotion="user">
      <ScrollProgressBar />

      <main className="editorial-storybook-bg min-h-[70vh] pb-16 font-sans sm:pb-20">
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
              <span className="text-[#3B232B]">Kho đề thi PDF miễn phí</span>
            </nav>

            <p className="mt-3 text-[12.5px] font-bold text-[#A63A54] sm:mt-4 sm:text-[14.5px]">
              Tài liệu học tập &amp; đề thi Hóa học miễn phí
            </p>
            {/* LORA SERIF H1 */}
            <h1 className="mt-1 text-balance font-serif text-[24px] leading-[1.22] font-bold tracking-normal text-[#3B232B] sm:text-[38px]">
              Kho đề ôn tập Hóa 9, 10, 11 &amp; 12
            </h1>
            <p className="mt-2 max-w-2xl text-[13.5px] leading-relaxed font-medium text-[#593D46] sm:mt-2.5 sm:text-[15px]">
              Chọn đúng khối lớp của em để tải các bộ đề ôn tập giữa kì, cuối kì và chuyên đề có đáp án giải chi tiết của Cô Thảo.
            </p>
          </div>
        </section>

        <section className="mx-auto max-w-6xl px-4 pt-5 sm:px-6 sm:pt-10 lg:px-8">
          <div className="flex flex-col justify-between gap-3 sm:gap-4 lg:flex-row lg:items-center">
            <div
              role="tablist"
              aria-label="Lọc đề thi theo khối lớp"
              className="no-scrollbar -mx-4 flex flex-nowrap items-center gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:px-0 sm:pb-0"
            >
              {FILTER_TABS.map((tab) => {
                const isActive = activeGrade === tab.value;
                return (
                  <button
                    key={tab.value}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => setActiveGrade(tab.value)}
                    className={`shrink-0 cursor-pointer whitespace-nowrap rounded-full px-3.5 py-1.5 text-[13.5px] font-bold transition-all sm:px-4 sm:py-2 sm:text-[14px] ${
                      isActive
                        ? "bg-[#BE4B66] text-[#FFFDFB] shadow-[0_8px_20px_-8px_rgba(190,75,102,0.45)]"
                        : "border border-[rgba(190,75,102,0.22)] bg-[#FFFDFB] text-[#593D46] hover:bg-[#FCEEF2] hover:text-[#A63A54]"
                    }`}
                  >
                    {tab.label}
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
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Tìm tên đề hoặc chuyên đề..."
                className="w-full rounded-full border border-[rgba(190,75,102,0.24)] bg-[#FFFDFB] py-2 pr-4 pl-10 text-[14px] font-medium text-[#3B232B] placeholder:text-[#7A5C66] sm:py-2.5 sm:text-[14.5px]"
              />
            </div>
          </div>

          <p className="mt-4 flex items-center gap-1.5 text-[13.5px] font-medium text-[#593D46] sm:mt-5 sm:text-[14.5px]">
            <Sparkles className="h-4 w-4 text-[#A88049]" aria-hidden="true" />
            <span>
              Hiển thị <strong className="text-[#3B232B]">{filteredScrolls.length}</strong> đề ôn tập phù hợp
            </span>
          </p>

          {filteredScrolls.length === 0 ? (
            <div className="editorial-card mt-5 rounded-2xl px-5 py-10 text-center sm:mt-6 sm:px-6 sm:py-12">
              <p className="text-[17px] font-bold text-[#3B232B] sm:text-[19px]">
                Chưa tìm thấy đề phù hợp với từ khóa này
              </p>
              <button
                type="button"
                onClick={() => {
                  setActiveGrade("ALL");
                  setQuery("");
                }}
                className="mt-4 cursor-pointer rounded-full bg-[#BE4B66] px-5 py-2 text-[14px] font-bold text-[#FFFDFB]"
              >
                Xem toàn bộ tủ sách
              </button>
            </div>
          ) : (
            <div className="mt-4 grid grid-cols-1 gap-4 sm:mt-6 sm:gap-6 md:grid-cols-2 lg:grid-cols-3">
              {filteredScrolls.map((scroll) => {
                const tone = BOOKMARK_TONE_CLASSES[scroll.bookmarkTone];
                return (
                  <TactileCard
                    key={scroll.id}
                    className="editorial-card relative flex flex-col justify-between overflow-hidden rounded-2xl bg-gradient-to-b from-[#FFFDFB] to-[#FAF3E3]/35 p-4.5 sm:p-6"
                  >
                    <div
                      aria-hidden="true"
                      className={`pointer-events-none absolute top-0 right-4 h-9 w-3.5 sm:right-5 sm:h-10 sm:w-4 ${tone.ribbon}`}
                      style={{
                        clipPath:
                          "polygon(0 0, 100% 0, 100% 100%, 50% 80%, 0 100%)",
                      }}
                    />

                    <div>
                      <div className="flex flex-wrap items-center gap-2 pr-7 sm:pr-8">
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-[11.5px] font-bold sm:text-[12px] ${tone.chip}`}
                        >
                          {scroll.gradeLabel} · {scroll.categoryLabel}
                        </span>
                        <span className="font-sans text-[13.5px] font-bold not-italic text-[#8C5A68] sm:text-[14.5px]">
                          {scroll.sealSymbol}
                        </span>
                      </div>

                      <p className="mt-2.5 text-[12.5px] font-semibold text-[#593D46] sm:mt-3 sm:text-[13.5px]">
                        {scroll.code} · {scroll.updatedLabel}
                        {typeof scroll.downloadCount === "number" &&
                        scroll.downloadCount > 0
                          ? ` · ${scroll.downloadCount} lượt tải`
                          : ""}
                      </p>
                      <h2 className="mt-1 font-sans text-[16.5px] leading-snug font-bold not-italic tracking-normal text-[#3B232B] sm:text-[18px]">
                        {scroll.title}
                      </h2>
                      <p className="mt-1.5 text-[14px] leading-relaxed font-medium not-italic text-[#593D46] sm:mt-2 sm:text-[14.5px]">
                        {scroll.description}
                      </p>
                    </div>

                    <div className="mt-4 border-t border-[rgba(190,75,102,0.14)] pt-3.5 sm:mt-5 sm:pt-4">
                      <div className="flex items-center justify-between text-[13px] text-[#593D46] sm:text-[13.5px]">
                        <span className="font-bold text-[#3B232B]">
                          {scroll.questionCount} câu · {scroll.durationMin} phút
                        </span>
                        <span className="font-bold text-[#A63A54]">
                          Có đáp án chi tiết
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => setSelectedScroll(scroll)}
                        className="btn-shimmer mt-3 inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl border border-[rgba(190,75,102,0.28)] bg-[#FCEEF2]/80 px-4 py-2.5 text-[14px] font-bold text-[#A63A54] transition-colors hover:border-[#BE4B66] hover:bg-[#BE4B66] hover:text-[#FFFDFB] sm:mt-3.5 sm:text-[14.5px]"
                      >
                        <FileText className="h-4 w-4" aria-hidden="true" />
                        <span>Xem &amp; Tải PDF</span>
                      </button>
                    </div>
                  </TactileCard>
                );
              })}
            </div>
          )}
        </section>
      </main>

      <EnchantedScrollModal
        scroll={selectedScroll}
        onClose={() => setSelectedScroll(null)}
      />
    </MotionConfig>
  );
}
