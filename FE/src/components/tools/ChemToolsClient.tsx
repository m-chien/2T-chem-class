"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  Atom,
  CheckCircle2,
  FlaskConical,
  GitBranch,
  RotateCw,
  Sparkles,
} from "lucide-react";
import {
  CHEM_FLASHCARDS,
  REACTION_CHAINS,
  type ChemFlashcard,
} from "@/data/chem-tools-data";
import { PeriodicTableBoard } from "@/components/tools/PeriodicTableBoard";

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

  // 1. Flashcards state
  const [fcFilter, setFcFilter] = useState<"ALL" | ChemFlashcard["category"]>(
    "ALL",
  );
  const [flippedIds, setFlippedIds] = useState<Record<string, boolean>>({});
  const [masteredIds, setMasteredIds] = useState<Record<string, boolean>>({});

  // 2. Reaction Chains state
  const [activeChainId, setActiveChainId] = useState(REACTION_CHAINS[0].id);
  const [activeStepIdx, setActiveStepIdx] = useState(0);

  const visibleCards = useMemo(
    () =>
      fcFilter === "ALL"
        ? CHEM_FLASHCARDS
        : CHEM_FLASHCARDS.filter((c) => c.category === fcFilter),
    [fcFilter],
  );

  const activeChain =
    REACTION_CHAINS.find((c) => c.id === activeChainId) ?? REACTION_CHAINS[0];
  const activeStep =
    activeChain.steps[activeStepIdx] ?? activeChain.steps[0];

  const masteredCount = Object.values(masteredIds).filter(Boolean).length;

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
          tab === "periodic" ? "max-w-[1380px]" : "max-w-6xl"
        }`}
      >
        {/* ====================================================
            TOOL 1: FLASHCARDS (MÀU KẾT TỦA & NHẬN BIẾT)
            ==================================================== */}
        {tab === "flashcards" ? (
          <section className="space-y-4 sm:space-y-6">
            <div className="flex flex-col justify-between gap-2.5 sm:flex-row sm:flex-wrap sm:items-center sm:gap-3">
              <div className="no-scrollbar -mx-4 flex flex-nowrap gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:px-0 sm:pb-0">
                {(
                  [
                    { id: "ALL", label: "Tất cả thẻ" },
                    { id: "KET_TUA", label: "Màu kết tủa" },
                    { id: "NHAN_BIET", label: "Nhận biết Khí & Ion" },
                    { id: "HUU_CO", label: "Phản ứng Hữu cơ" },
                  ] as const
                ).map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setFcFilter(item.id)}
                    className={`shrink-0 cursor-pointer whitespace-nowrap rounded-full px-3.5 py-1.5 text-[13px] font-bold transition-colors sm:text-[13.5px] ${
                      fcFilter === item.id
                        ? "bg-[#3B232B] text-[#FFFDFB]"
                        : "border border-[rgba(190,75,102,0.2)] bg-[#FFFDFB] text-[#593D46] hover:bg-[#FCEEF2]"
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>

              <span className="self-start rounded-full bg-[#FAF3E3] px-3 py-1 text-[12.5px] font-bold text-[#7C5725] sm:self-auto sm:px-3.5 sm:py-1.5 sm:text-[13px]">
                Đã thuộc: {masteredCount}/{CHEM_FLASHCARDS.length} thẻ
              </span>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:gap-5 md:grid-cols-2 lg:grid-cols-3">
              {visibleCards.map((card) => {
                const flipped = Boolean(flippedIds[card.id]);
                const mastered = Boolean(masteredIds[card.id]);
                return (
                  <div
                    key={card.id}
                    className={`editorial-card flex flex-col justify-between rounded-2xl p-5 transition-all ${
                      mastered
                        ? "border-emerald-300 bg-emerald-50/35"
                        : "bg-[#FFFDFB]"
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() =>
                        setFlippedIds((prev) => ({
                          ...prev,
                          [card.id]: !prev[card.id],
                        }))
                      }
                      className="w-full cursor-pointer text-left"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="rounded-full bg-[#FCEEF2] px-2.5 py-0.5 text-[11.5px] font-bold text-[#A63A54]">
                          {card.categoryLabel}
                        </span>
                        <span className="inline-flex items-center gap-1 text-[12px] font-semibold text-[#8C5A68]">
                          <RotateCw className="h-3.5 w-3.5" />
                          <span>{flipped ? "Xem mặt trước" : "Bấm lật đáp án"}</span>
                        </span>
                      </div>

                      {!flipped ? (
                        <div className="py-7 text-center">
                          <p className="font-serif text-[26px] font-bold text-[#3B232B]">
                            {card.formula}
                          </p>
                          <p className="mt-1.5 text-[14px] font-semibold text-[#593D46]">
                            {card.title}
                          </p>
                          <p className="mt-4 text-[12.5px] font-bold text-[#BE4B66]">
                            Chạm vào thẻ để kiểm tra màu sắc &amp; hiện tượng →
                          </p>
                        </div>
                      ) : (
                        <div className="mt-4 space-y-2.5">
                          <div className="flex items-center gap-3 rounded-xl border border-[rgba(190,75,102,0.14)] bg-[#FCF9F7] px-3.5 py-2.5">
                            <span
                              className="h-7 w-7 shrink-0 rounded-full shadow-xs"
                              style={{
                                backgroundColor: card.swatchHex,
                                border: `1.5px solid ${card.swatchBorder || "rgba(59,35,43,0.15)"}`,
                              }}
                            />
                            <p className="text-[15px] font-bold text-[#3B232B]">
                              {card.answerColor}
                            </p>
                          </div>
                          <p className="text-[14px] leading-relaxed font-medium text-[#593D46]">
                            {card.phenomenon}
                          </p>
                          <p className="rounded-xl bg-[#FAF3E3]/75 px-3 py-2 text-[13px] font-semibold text-[#7C5725]">
                            💡 Bẫy thi: {card.examTip}
                          </p>
                        </div>
                      )}
                    </button>

                    <div className="mt-4 flex justify-end border-t border-[rgba(190,75,102,0.1)] pt-3">
                      <button
                        type="button"
                        onClick={() =>
                          setMasteredIds((prev) => ({
                            ...prev,
                            [card.id]: !prev[card.id],
                          }))
                        }
                        className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full px-3 py-1 text-[12.5px] font-bold transition-colors ${
                          mastered
                            ? "bg-emerald-100 text-emerald-800"
                            : "bg-[#FCF9F7] text-[#593D46] hover:bg-[#FCEEF2] hover:text-[#A63A54]"
                        }`}
                      >
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        <span>{mastered ? "Đã thuộc thẻ này" : "Đánh dấu đã thuộc"}</span>
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        ) : null}

        {/* ====================================================
            TOOL 2: INTERACTIVE REACTION CHAINS
            ==================================================== */}
        {tab === "chains" ? (
          <section className="space-y-4 sm:space-y-6">
            <div className="no-scrollbar -mx-4 flex flex-nowrap gap-2.5 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:px-0 sm:pb-0">
              {REACTION_CHAINS.map((chain) => {
                const active = chain.id === activeChain.id;
                return (
                  <button
                    key={chain.id}
                    type="button"
                    onClick={() => {
                      setActiveChainId(chain.id);
                      setActiveStepIdx(0);
                    }}
                    className={`shrink-0 cursor-pointer rounded-2xl border px-3.5 py-2.5 text-left transition-colors sm:px-4 sm:py-3 ${
                      active
                        ? "border-[#BE4B66] bg-[#FCEEF2]/80 text-[#3B232B]"
                        : "border-[rgba(190,75,102,0.18)] bg-[#FFFDFB] text-[#593D46] hover:bg-[#FDF6F8]"
                    }`}
                  >
                    <p className="text-[11px] font-bold text-[#A63A54] sm:text-[11.5px]">
                      {chain.gradeLabel}
                    </p>
                    <p className="mt-0.5 whitespace-nowrap text-[13.5px] font-bold sm:text-[14.5px]">
                      {chain.nodes.join(" → ")}
                    </p>
                  </button>
                );
              })}
            </div>

            <div className="editorial-card rounded-[20px] bg-[#FFFDFB] p-4.5 sm:rounded-[24px] sm:p-8">
              <h2 className="font-serif text-[20px] leading-snug font-bold text-[#3B232B] sm:text-[23px]">
                {activeChain.title}
              </h2>
              <p className="mt-1 text-[13.5px] font-medium text-[#593D46] sm:text-[14.5px]">
                {activeChain.subtitle} — chạm vào từng mũi tên bên dưới để xem phương trình &amp; bẫy hay ra thi.
              </p>

              {/* Visual Chain Flow */}
              <div className="mt-4 flex flex-wrap items-center gap-1.5 rounded-2xl border border-[rgba(190,75,102,0.14)] bg-[#FCF9F7] p-3 sm:mt-6 sm:gap-2 sm:p-4">
                {activeChain.nodes.map((node, idx) => (
                  <div key={node} className="flex items-center gap-1.5 sm:gap-2">
                    <span className="rounded-xl border border-[rgba(200,159,101,0.5)] bg-[#FFFDFB] px-2.5 py-1.5 font-sans text-[13px] font-bold text-[#3B232B] shadow-2xs sm:px-3.5 sm:py-2 sm:text-[14.5px]">
                      {node}
                    </span>
                    {idx < activeChain.steps.length ? (
                      <button
                        type="button"
                        onClick={() => setActiveStepIdx(idx)}
                        className={`inline-flex cursor-pointer items-center gap-1 rounded-full px-2.5 py-1 text-[12px] font-bold transition-colors sm:px-3 sm:py-1.5 sm:text-[12.5px] ${
                          activeStepIdx === idx
                            ? "bg-[#BE4B66] text-[#FFFDFB]"
                            : "bg-[#FCEEF2] text-[#A63A54] hover:bg-[#BE4B66] hover:text-[#FFFDFB]"
                        }`}
                      >
                        <span>({idx + 1})</span>
                        <ArrowRight className="h-3 w-3 sm:h-3.5 sm:w-3.5" />
                      </button>
                    ) : null}
                  </div>
                ))}
              </div>

              {/* Active Step Detail Card */}
              <div className="mt-4 rounded-2xl border border-[rgba(190,75,102,0.2)] bg-gradient-to-br from-[#FDF2F5]/75 via-[#FFFDFB] to-[#FAF3E3]/55 p-4 sm:mt-6 sm:p-6">
                <span className="inline-block rounded-full bg-[#BE4B66] px-3 py-0.5 text-[11.5px] font-bold text-[#FFFDFB] sm:text-[12px]">
                  Phản ứng ({activeStepIdx + 1}): {activeStep.from} → {activeStep.to}
                </span>
                <p className="mt-2.5 text-[13.5px] font-bold text-[#7C5725] sm:mt-3 sm:text-[14px]">
                  Điều kiện / Tác nhân: {activeStep.reagent}
                </p>
                <p className="mt-2 overflow-x-auto rounded-xl border border-[rgba(190,75,102,0.15)] bg-[#FFFDFB] px-3.5 py-2.5 font-mono text-[13.5px] font-bold break-words text-[#3B232B] sm:px-4 sm:py-3 sm:text-[15.5px]">
                  {activeStep.equation}
                </p>
                <p className="mt-3 text-[13.5px] leading-relaxed font-medium text-[#593D46] sm:text-[14.5px]">
                  <strong className="text-[#A63A54]">Lưu ý của Cô Thảo:</strong>{" "}
                  {activeStep.trapNote}
                </p>
              </div>
            </div>
          </section>
        ) : null}

        {/* ====================================================
            TOOL 3: FULL 118-ELEMENT PERIODIC TABLE + MOLAR MASS CALC
            ==================================================== */}
        {tab === "periodic" ? <PeriodicTableBoard /> : null}
      </div>
    </main>
  );
}
