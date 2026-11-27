"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Atom,
  FlaskConical,
  GitBranch,
  Sparkles,
} from "lucide-react";
import { ChemFlashcardsBoard } from "@/components/tools/ChemFlashcardsBoard";
import { PeriodicTableBoard } from "@/components/tools/PeriodicTableBoard";
import { ReactionGraphBoard } from "@/components/tools/ReactionGraphBoard";

type ToolTab = "flashcards" | "chains" | "periodic";

export function ChemToolsClient() {
  const [tab, setTab] = useState<ToolTab>("flashcards");

  // Support deep link: /cong-cu-hoa?tab=periodic | ?tab=chains | ?tab=flashcards
  useEffect(() => {
    const param = new URLSearchParams(window.location.search).get("tab");
    if (param === "periodic" || param === "chains" || param === "flashcards") {
      setTab(param);
    }
  }, []);

  return (
    <main className="editorial-storybook-bg min-h-[75vh] overflow-x-clip pb-16 font-sans sm:pb-20">
      {/* Header */}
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
            <span className="text-[#3B232B]">Công cụ ôn Hóa miễn phí</span>
          </nav>

          <p className="mt-3 flex items-center gap-1.5 text-[12.5px] font-bold text-[#A63A54] sm:mt-4 sm:text-[14px]">
            <FlaskConical className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>Sổ tay tra cứu Hóa học tương tác miễn phí</span>
          </p>
          <h1 className="mt-1 text-balance font-serif text-[24px] leading-[1.22] font-bold text-[#3B232B] sm:text-[38px]">
            Công cụ ôn nhanh Hóa 9 – 12
          </h1>
          <p className="mt-2 max-w-2xl text-[13.5px] leading-relaxed font-medium text-[#593D46] sm:mt-2.5 sm:text-[15px]">
            Lật thẻ nhớ màu kết tủa, tra chuỗi phản ứng hay thi và tính nhanh phân tử khối <strong>M</strong> chỉ trong 1 giây.
          </p>

          {/* 3 Tool Mode Tabs — Crisp 3-Col Segmented Bar on Mobile, Spacious Pills on Desktop */}
          <div
            role="tablist"
            aria-label="Chọn công cụ Hóa học"
            className="mt-4 grid grid-cols-3 gap-1.5 sm:mt-6 sm:flex sm:flex-wrap sm:gap-2.5"
          >
            <button
              type="button"
              role="tab"
              aria-selected={tab === "flashcards"}
              onClick={() => setTab("flashcards")}
              className={`inline-flex cursor-pointer flex-col items-center justify-center gap-1 rounded-2xl px-2 py-2.5 text-center text-[12px] font-bold transition-colors sm:flex-row sm:gap-2 sm:rounded-full sm:px-5 sm:py-2.5 sm:text-[14px] ${
                tab === "flashcards"
                  ? "bg-[#BE4B66] text-[#FFFDFB] shadow-[0_8px_18px_-8px_rgba(190,75,102,0.55)]"
                  : "border border-[rgba(190,75,102,0.22)] bg-[#FFFDFB] text-[#3B232B] hover:bg-[#FCEEF2]"
              }`}
            >
              <Sparkles className="h-4 w-4 shrink-0" />
              <span className="sm:hidden">Flashcard</span>
              <span className="hidden sm:inline">Flashcard Kết tủa &amp; Nhận biết</span>
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={tab === "chains"}
              onClick={() => setTab("chains")}
              className={`inline-flex cursor-pointer flex-col items-center justify-center gap-1 rounded-2xl px-2 py-2.5 text-center text-[12px] font-bold transition-colors sm:flex-row sm:gap-2 sm:rounded-full sm:px-5 sm:py-2.5 sm:text-[14px] ${
                tab === "chains"
                  ? "bg-[#BE4B66] text-[#FFFDFB] shadow-[0_8px_18px_-8px_rgba(190,75,102,0.55)]"
                  : "border border-[rgba(190,75,102,0.22)] bg-[#FFFDFB] text-[#3B232B] hover:bg-[#FCEEF2]"
              }`}
            >
              <GitBranch className="h-4 w-4 shrink-0" />
              <span className="sm:hidden">Chuỗi PƯ</span>
              <span className="hidden sm:inline">Sơ đồ Chuỗi phản ứng</span>
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={tab === "periodic"}
              onClick={() => setTab("periodic")}
              className={`inline-flex cursor-pointer flex-col items-center justify-center gap-1 rounded-2xl px-2 py-2.5 text-center text-[12px] font-bold transition-colors sm:flex-row sm:gap-2 sm:rounded-full sm:px-5 sm:py-2.5 sm:text-[14px] ${
                tab === "periodic"
                  ? "bg-[#BE4B66] text-[#FFFDFB] shadow-[0_8px_18px_-8px_rgba(190,75,102,0.55)]"
                  : "border border-[rgba(190,75,102,0.22)] bg-[#FFFDFB] text-[#3B232B] hover:bg-[#FCEEF2]"
              }`}
            >
              <Atom className="h-4 w-4 shrink-0" />
              <span className="sm:hidden">Tuần hoàn</span>
              <span className="hidden sm:inline">Bảng Tuần Hoàn 118 NT &amp; Tính M</span>
            </button>
          </div>
        </div>
      </section>

      <div
        className={`mx-auto px-4 pt-5 sm:px-6 sm:pt-9 lg:px-8 ${
          tab === "periodic"
            ? "max-w-[1380px]"
            : tab === "chains"
              ? "max-w-[1240px]"
              : "max-w-6xl"
        }`}
      >
        {/* ====================================================
            TOOL 1: 42 FLASHCARDS (GRID + FOCUS STUDY MODE)
            ==================================================== */}
        {tab === "flashcards" ? <ChemFlashcardsBoard /> : null}

        {/* ====================================================
            TOOL 2: INTERACTIVE REACTION GRAPH MINDMAP & PATHFINDER
            ==================================================== */}
        {tab === "chains" ? <ReactionGraphBoard /> : null}

        {/* ====================================================
            TOOL 3: FULL 118-ELEMENT PERIODIC TABLE + MOLAR MASS CALC
            ==================================================== */}
        {tab === "periodic" ? <PeriodicTableBoard /> : null}
      </div>
    </main>
  );
}
