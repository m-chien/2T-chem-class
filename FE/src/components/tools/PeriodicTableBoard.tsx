"use client";

import { useMemo, useState } from "react";
import {
  Atom,
  Calculator,
  Flame,
  Layers,
  Plus,
  Search,
  Sparkles,
  Thermometer,
  X,
} from "lucide-react";
import {
  ALL_PERIODIC_ELEMENTS,
  CATEGORY_META_MAP,
  ELEMENT_CATEGORIES,
  GROUP_HEADERS,
  type ElementBlock,
  type ElementCategory,
  type ElementState,
  type FullPeriodicElement,
} from "@/data/periodic-table-data";
import { parseChemicalFormula } from "@/data/chem-tools-data";
import { ChemText } from "@/components/quiz/ChemText";

type TableViewMode = "category" | "block" | "state" | "electronegativity";

const SHELL_LETTERS = ["K", "L", "M", "N", "O", "P", "Q"];

const BLOCK_STYLES: Record<
  ElementBlock,
  { label: string; bg: string; border: string; text: string; dot: string }
> = {
  s: {
    label: "Khối s (ns¹⁻²)",
    bg: "bg-[#FCE6EB]",
    border: "border-[#E3A0B0]",
    text: "text-[#9B2C47]",
    dot: "#BE4B66",
  },
  p: {
    label: "Khối p (np¹⁻⁶)",
    bg: "bg-[#FAF0D7]",
    border: "border-[#DFBD80]",
    text: "text-[#7C5318]",
    dot: "#C89F65",
  },
  d: {
    label: "Khối d (Kim loại chuyển tiếp)",
    bg: "bg-[#F1EBF8]",
    border: "border-[#CEBAE2]",
    text: "text-[#583B78]",
    dot: "#8B63B5",
  },
  f: {
    label: "Khối f (Lanthanide & Actinide)",
    bg: "bg-[#E6F4F1]",
    border: "border-[#A8D5CB]",
    text: "text-[#1E6055]",
    dot: "#3C998A",
  },
};

const STATE_STYLES: Record<
  ElementState,
  { label: string; bg: string; border: string; text: string; dot: string }
> = {
  Rắn: {
    label: "Thể rắn (25°C)",
    bg: "bg-[#FAF4ED]",
    border: "border-[#DFC6AF]",
    text: "text-[#5A3E2B]",
    dot: "#9C6D4B",
  },
  Lỏng: {
    label: "Thể lỏng (Br, Hg)",
    bg: "bg-[#E3F2FA]",
    border: "border-[#8EC3E6]",
    text: "text-[#145582]",
    dot: "#2B87C8",
  },
  Khí: {
    label: "Thể khí (H, N, O, F, Cl, Khí hiếm)",
    bg: "bg-[#FCE8EE]",
    border: "border-[#E3A0B4]",
    text: "text-[#A63A54]",
    dot: "#BE4B66",
  },
  "Nhân tạo": {
    label: "Phóng xạ / Nhân tạo",
    bg: "bg-[#F2EEF6]",
    border: "border-[#CBBCE0]",
    text: "text-[#5A4273]",
    dot: "#7E61A6",
  },
};

function getElectronegativityStyle(en: number | null): {
  bg: string;
  border: string;
  text: string;
} {
  if (en === null) {
    return {
      bg: "bg-[#F5F1F3]",
      border: "border-[#DFD5D9]",
      text: "text-[#7A636C]",
    };
  }
  if (en >= 3.0) {
    return {
      bg: "bg-[#F7CCD8]",
      border: "border-[#BE4B66]",
      text: "text-[#7E1F38]",
    };
  }
  if (en >= 2.2) {
    return {
      bg: "bg-[#FBE2E8]",
      border: "border-[#DC8BA0]",
      text: "text-[#9A2E4B]",
    };
  }
  if (en >= 1.6) {
    return {
      bg: "bg-[#FBF0DA]",
      border: "border-[#DFBC7E]",
      text: "text-[#7A5117]",
    };
  }
  return {
    bg: "bg-[#EFF6F3]",
    border: "border-[#B4D6CB]",
    text: "text-[#1F5C4E]",
  };
}

/**
 * Sơ đồ lớp vỏ electron Bohr SVG tương tác — hiển thị số lớp K, L, M, N... và các hạt electron
 */
function BohrAtomDiagram({
  element,
  size = 148,
}: {
  element: FullPeriodicElement;
  size?: number;
}) {
  const cx = size / 2;
  const cy = size / 2;
  const shellCount = element.shells.length;
  const nucleusR = Math.max(15, Math.min(20, size * 0.135));
  const maxR = size / 2 - 7;
  const ringGap = shellCount > 0 ? (maxR - nucleusR - 4) / shellCount : 0;
  const catMeta = CATEGORY_META_MAP[element.category];

  return (
    <svg
      width={size}
      height={size}
      viewBox={`0 0 ${size} ${size}`}
      role="img"
      aria-label={`Mô hình lớp electron của ${element.name}: ${element.shells.join(", ")}`}
      className="shrink-0 select-none"
    >
      {/* Subtle outer halo */}
      <circle
        cx={cx}
        cy={cy}
        r={maxR + 3}
        fill="#FFFDFB"
        stroke="rgba(190,75,102,0.12)"
        strokeWidth="1"
      />

      {/* Electron shells */}
      {element.shells.map((electronCount, sIdx) => {
        const r = nucleusR + 5 + ringGap * (sIdx + 1) - ringGap * 0.15;
        const isOutermost = sIdx === shellCount - 1;
        // Cap visible dots at 18 so dense inner f/d shells stay visually crisp
        const dotsToDraw = Math.min(electronCount, 18);
        return (
          <g key={sIdx}>
            <circle
              cx={cx}
              cy={cy}
              r={r}
              fill="none"
              stroke={
                isOutermost
                  ? "rgba(190,75,102,0.55)"
                  : "rgba(90,61,70,0.2)"
              }
              strokeWidth={isOutermost ? "1.35" : "0.95"}
              strokeDasharray={isOutermost ? undefined : "2.5 2"}
            />
            {Array.from({ length: dotsToDraw }).map((_, dIdx) => {
              const angle =
                (dIdx / dotsToDraw) * Math.PI * 2 - Math.PI / 2 + sIdx * 0.35;
              const ex = cx + r * Math.cos(angle);
              const ey = cy + r * Math.sin(angle);
              return (
                <circle
                  key={dIdx}
                  cx={ex}
                  cy={ey}
                  r={isOutermost ? 2.7 : 1.9}
                  fill={isOutermost ? "#BE4B66" : catMeta.dotHex}
                  stroke="#FFFDFB"
                  strokeWidth="0.6"
                />
              );
            })}
          </g>
        );
      })}

      {/* Nucleus */}
      <circle
        cx={cx}
        cy={cy}
        r={nucleusR}
        fill="#3B232B"
        stroke={catMeta.dotHex}
        strokeWidth="2"
      />
      <text
        x={cx}
        y={cy - 1}
        textAnchor="middle"
        dominantBaseline="central"
        fill="#FFFDFB"
        fontSize={size >= 140 ? "12" : "10.5"}
        fontWeight="700"
        fontFamily="serif"
      >
        {element.symbol}
      </text>
      <text
        x={cx}
        y={cy + (size >= 140 ? 9 : 7.5)}
        textAnchor="middle"
        dominantBaseline="central"
        fill="#FAF3E3"
        fontSize={size >= 140 ? "7.5" : "6.8"}
        fontWeight="700"
      >
        +{element.z}
      </text>
    </svg>
  );
}

export function PeriodicTableBoard() {
  const [selectedEl, setSelectedEl] = useState<FullPeriodicElement>(
    ALL_PERIODIC_ELEMENTS.find((e) => e.symbol === "Fe") ??
      ALL_PERIODIC_ELEMENTS[0],
  );
  const [hoveredEl, setHoveredEl] = useState<FullPeriodicElement | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [viewMode, setViewMode] = useState<TableViewMode>("category");
  const [activeCategory, setActiveCategory] = useState<ElementCategory | null>(
    null,
  );
  const [activeBlock, setActiveBlock] = useState<ElementBlock | null>(null);
  const [activeState, setActiveState] = useState<ElementState | null>(null);
  const [examFocusOnly, setExamFocusOnly] = useState(false);

  // Integrated Molar Mass Calculator (now supports all 118 elements!)
  const [formulaInput, setFormulaInput] = useState("CH3COOC2H5");

  const examImportantCount = useMemo(
    () => ALL_PERIODIC_ELEMENTS.filter((e) => e.examImportant).length,
    [],
  );

  const previewEl = hoveredEl ?? selectedEl;

  const normalizedQuery = searchQuery.trim().toLowerCase();

  const matchingZSet = useMemo(() => {
    const matched = new Set<number>();
    for (const el of ALL_PERIODIC_ELEMENTS) {
      let ok = true;
      if (examFocusOnly && !el.examImportant) ok = false;
      if (viewMode === "category" && activeCategory && el.category !== activeCategory)
        ok = false;
      if (viewMode === "block" && activeBlock && el.block !== activeBlock)
        ok = false;
      if (viewMode === "state" && activeState && el.state !== activeState)
        ok = false;
      if (normalizedQuery) {
        const hit =
          el.symbol.toLowerCase().includes(normalizedQuery) ||
          el.name.toLowerCase().includes(normalizedQuery) ||
          (el.legacyName || "").toLowerCase().includes(normalizedQuery) ||
          String(el.z) === normalizedQuery ||
          el.groupLabel.toLowerCase() === normalizedQuery;
        if (!hit) ok = false;
      }
      if (ok) matched.add(el.z);
    }
    return matched;
  }, [
    examFocusOnly,
    viewMode,
    activeCategory,
    activeBlock,
    activeState,
    normalizedQuery,
  ]);

  const hasAnyFilter = Boolean(
    examFocusOnly ||
      normalizedQuery ||
      (viewMode === "category" && activeCategory) ||
      (viewMode === "block" && activeBlock) ||
      (viewMode === "state" && activeState),
  );

  const formulaResult = useMemo(
    () => parseChemicalFormula(formulaInput),
    [formulaInput],
  );

  function getTileVisualClasses(el: FullPeriodicElement) {
    if (viewMode === "block") {
      const s = BLOCK_STYLES[el.block];
      return `${s.bg} ${s.border} ${s.text}`;
    }
    if (viewMode === "state") {
      const s = STATE_STYLES[el.state];
      return `${s.bg} ${s.border} ${s.text}`;
    }
    if (viewMode === "electronegativity") {
      const s = getElectronegativityStyle(el.electronegativity);
      return `${s.bg} ${s.border} ${s.text}`;
    }
    const cat = CATEGORY_META_MAP[el.category];
    return `${cat.bgClass} ${cat.borderClass} ${cat.textClass}`;
  }

  function handleSearchEnter(e: React.FormEvent) {
    e.preventDefault();
    if (!normalizedQuery) return;
    const exact =
      ALL_PERIODIC_ELEMENTS.find(
        (el) =>
          el.symbol.toLowerCase() === normalizedQuery ||
          String(el.z) === normalizedQuery ||
          el.name.toLowerCase() === normalizedQuery ||
          (el.legacyName || "").toLowerCase() === normalizedQuery,
      ) ?? ALL_PERIODIC_ELEMENTS.find((el) => matchingZSet.has(el.z));
    if (exact) setSelectedEl(exact);
  }

  function resetFilters() {
    setSearchQuery("");
    setActiveCategory(null);
    setActiveBlock(null);
    setActiveState(null);
    setExamFocusOnly(false);
  }

  const previewCatMeta = CATEGORY_META_MAP[previewEl.category];
  const selectedCatMeta = CATEGORY_META_MAP[selectedEl.category];

  return (
    <section className="w-full min-w-0 space-y-6">
      {/* ============================================================
          1. FULL 118-ELEMENT INTERACTIVE PERIODIC TABLE POSTER CARD
          ============================================================ */}
      <div className="editorial-card w-full min-w-0 overflow-hidden rounded-[22px] bg-[#FFFDFB] p-3.5 sm:rounded-[24px] sm:p-6">
        {/* Top Bar: Title + Search + Mode Switcher + Exam Spotlight */}
        <div className="flex flex-col gap-4 border-b border-[rgba(190,75,102,0.14)] pb-4">
          <div className="flex flex-col justify-between gap-3 lg:flex-row lg:items-center">
            <div>
              <h2 className="font-serif text-[21px] leading-snug font-bold text-[#3B232B] sm:text-[26px]">
                Bảng Tuần Hoàn 118 Nguyên Tố Hóa Học
              </h2>
              <p className="mt-0.5 text-[13.5px] font-medium text-[#593D46]">
                Đầy đủ 7 chu kì, 18 nhóm chuẩn IUPAC (SGK GDPT 2018) — di chuột
                xem nhanh lớp vỏ electron, chạm để tra cứu chi tiết.
              </p>
            </div>

            {/* Search Input */}
            <form
              onSubmit={handleSearchEnter}
              className="relative w-full lg:w-[320px]"
            >
              <Search
                className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#A63A54]"
                aria-hidden="true"
              />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Tìm Fe, Sắt, Iron, số hiệu 26..."
                aria-label="Tìm nhanh nguyên tố hóa học"
                className="w-full rounded-full border border-[rgba(190,75,102,0.24)] bg-[#FCF9F7] py-2 pr-9 pl-10 text-[13.5px] font-medium text-[#3B232B] placeholder:text-[#7A5C66] focus:border-[#BE4B66] focus:bg-white focus:outline-none"
              />
              {searchQuery ? (
                <button
                  type="button"
                  onClick={() => setSearchQuery("")}
                  aria-label="Xóa từ khóa tìm kiếm"
                  className="absolute top-1/2 right-3 -translate-y-1/2 cursor-pointer text-[#8C5A68] hover:text-[#3B232B]"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              ) : null}
            </form>
          </div>

          {/* Controls Row: 4 View Modes + Exam Spotlight Toggle */}
          <div className="flex flex-wrap items-center justify-between gap-2.5">
            <div
              role="tablist"
              aria-label="Chế độ tô màu bảng tuần hoàn"
              className="flex flex-wrap items-center gap-1.5"
            >
              {(
                [
                  { id: "category", label: "Nhóm hóa học", icon: Atom },
                  { id: "block", label: "Khối s · p · d · f", icon: Layers },
                  { id: "state", label: "Rắn · Lỏng · Khí", icon: Thermometer },
                  { id: "electronegativity", label: "Độ âm điện", icon: Flame },
                ] as const
              ).map((m) => {
                const Icon = m.icon;
                const active = viewMode === m.id;
                return (
                  <button
                    key={m.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => {
                      setViewMode(m.id);
                      setActiveCategory(null);
                      setActiveBlock(null);
                      setActiveState(null);
                    }}
                    className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full px-3 py-1.5 text-[12.5px] font-bold transition-colors ${
                      active
                        ? "bg-[#3B232B] text-[#FFFDFB]"
                        : "border border-[rgba(190,75,102,0.2)] bg-[#FCF9F7] text-[#593D46] hover:bg-[#FCEEF2] hover:text-[#A63A54]"
                    }`}
                  >
                    <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{m.label}</span>
                  </button>
                );
              })}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                aria-pressed={examFocusOnly}
                onClick={() => setExamFocusOnly((prev) => !prev)}
                className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-[12.5px] font-bold transition-all ${
                  examFocusOnly
                    ? "border-[#BE4B66] bg-[#BE4B66] text-[#FFFDFB] shadow-xs"
                    : "border-[rgba(200,159,101,0.55)] bg-[#FAF3E3] text-[#7C5725] hover:bg-[#F3E5C8]"
                }`}
              >
                <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Trọng tâm thi THPT ({examImportantCount} nguyên tố)</span>
              </button>

              {hasAnyFilter ? (
                <button
                  type="button"
                  onClick={resetFilters}
                  className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-[rgba(190,75,102,0.22)] bg-white px-2.5 py-1.5 text-[12px] font-bold text-[#A63A54] hover:bg-[#FCEEF2]"
                >
                  <X className="h-3 w-3" />
                  <span>Bỏ lọc ({matchingZSet.size}/118)</span>
                </button>
              ) : null}
            </div>
          </div>

          {/* Interactive Legend Strip for current View Mode */}
          {viewMode === "category" ? (
            <div className="no-scrollbar -mx-1 flex flex-nowrap gap-1.5 overflow-x-auto px-1 pb-0.5 sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0 sm:pb-0">
              {ELEMENT_CATEGORIES.map((cat) => {
                const isSelected = activeCategory === cat.id;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() =>
                      setActiveCategory((prev) =>
                        prev === cat.id ? null : cat.id,
                      )
                    }
                    className={`inline-flex shrink-0 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-full border px-2.5 py-1 text-[11.5px] font-bold transition-all ${
                      isSelected
                        ? `${cat.bgClass} ${cat.borderClass} ${cat.textClass} ring-2 ring-[#BE4B66]/40`
                        : activeCategory
                          ? "border-[rgba(190,75,102,0.14)] bg-[#FCF9F7] text-[#8C6E78] opacity-65 hover:opacity-100"
                          : `${cat.bgClass} ${cat.borderClass} ${cat.textClass} hover:brightness-97`
                    }`}
                  >
                    <span
                      className="h-2.5 w-2.5 shrink-0 rounded-full"
                      style={{ backgroundColor: cat.dotHex }}
                    />
                    <span>{cat.label}</span>
                  </button>
                );
              })}
            </div>
          ) : null}

          {viewMode === "block" ? (
            <div className="flex flex-wrap gap-2">
              {(Object.keys(BLOCK_STYLES) as ElementBlock[]).map((blk) => {
                const st = BLOCK_STYLES[blk];
                const isSelected = activeBlock === blk;
                return (
                  <button
                    key={blk}
                    type="button"
                    onClick={() =>
                      setActiveBlock((prev) => (prev === blk ? null : blk))
                    }
                    className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-3 py-1 text-[12px] font-bold ${st.bg} ${st.border} ${st.text} ${
                      isSelected ? "ring-2 ring-[#BE4B66]/50" : ""
                    }`}
                  >
                    <span
                      className="h-2.5 w-2.5 rounded-full"
                      style={{ backgroundColor: st.dot }}
                    />
                    <span>{st.label}</span>
                  </button>
                );
              })}
            </div>
          ) : null}

          {viewMode === "state" ? (
            <div className="flex flex-wrap gap-2">
              {(Object.keys(STATE_STYLES) as ElementState[]).map((stKey) => {
                const st = STATE_STYLES[stKey];
                const isSelected = activeState === stKey;
                return (
                  <button
                    key={stKey}
                    type="button"
                    onClick={() =>
                      setActiveState((prev) => (prev === stKey ? null : stKey))
                    }
                    className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-3 py-1 text-[12px] font-bold ${st.bg} ${st.border} ${st.text} ${
                      isSelected ? "ring-2 ring-[#BE4B66]/50" : ""
                    }`}
                  >
                    <span
                      className="h-2.5 w-2.5 rounded-full"
                      style={{ backgroundColor: st.dot }}
                    />
                    <span>{st.label}</span>
                  </button>
                );
              })}
            </div>
          ) : null}

          {viewMode === "electronegativity" ? (
            <div className="flex flex-wrap items-center gap-2 text-[12px] font-bold text-[#593D46]">
              <span>Thang Pauling (tăng dần về phía Fluorine F = 3,98):</span>
              <span className="rounded-full border border-[#B4D6CB] bg-[#EFF6F3] px-2.5 py-0.5 text-[#1F5C4E]">
                &lt; 1,6 (Tính kim loại mạnh)
              </span>
              <span className="rounded-full border border-[#DFBC7E] bg-[#FBF0DA] px-2.5 py-0.5 text-[#7A5117]">
                1,6 – 2,19
              </span>
              <span className="rounded-full border border-[#DC8BA0] bg-[#FBE2E8] px-2.5 py-0.5 text-[#9A2E4B]">
                2,2 – 2,99
              </span>
              <span className="rounded-full border border-[#BE4B66] bg-[#F7CCD8] px-2.5 py-0.5 text-[#7E1F38]">
                ≥ 3,0 (Phi kim mạnh: N, Cl, O, F)
              </span>
            </div>
          ) : null}
        </div>

        {/* Mobile Scroll Hint */}
        <p className="mt-3 text-[12px] font-semibold text-[#8C5A68] xl:hidden">
          Vuốt ngang bảng tuần hoàn để xem đủ 18 nhóm (IA → VIIIA) và chạm vào
          từng nguyên tố.
        </p>

        {/* ============================================================
            AUTHENTIC 18-COLUMN PERIODIC TABLE GRID
            ============================================================ */}
        <div className="mt-3 w-full max-w-full overflow-x-auto pb-2">
          <div
            className="grid min-w-[1040px] gap-1"
            style={{
              gridTemplateColumns: "28px repeat(18, minmax(0, 1fr))",
              gridTemplateRows:
                "26px repeat(7, minmax(60px, auto)) 14px repeat(2, minmax(58px, auto))",
            }}
          >
            {/* Corner Axis Label */}
            <div
              style={{ gridRow: 1, gridColumn: 1 }}
              className="flex flex-col items-center justify-center text-[8.5px] leading-tight font-bold text-[#8C5A68]"
            >
              <span>CK</span>
            </div>

            {/* 18 Group Headers (Row 1, Cols 2..19) */}
            {GROUP_HEADERS.map((g) => (
              <div
                key={g.col}
                style={{ gridRow: 1, gridColumn: g.col + 1 }}
                className="flex flex-col items-center justify-center rounded-md bg-[#FCF9F7] py-0.5 text-center leading-none"
              >
                <span className="text-[10px] font-bold text-[#3B232B]">
                  {g.classic}
                </span>
                <span className="mt-0.5 text-[8.5px] font-semibold text-[#8C5A68]">
                  {g.iupac}
                </span>
              </div>
            ))}

            {/* Period Numbers 1..7 (Col 1, Rows 2..8) */}
            {[1, 2, 3, 4, 5, 6, 7].map((period) => (
              <div
                key={period}
                style={{ gridRow: period + 1, gridColumn: 1 }}
                className="flex items-center justify-center rounded-md bg-[#FCF9F7] font-serif text-[12.5px] font-bold text-[#A63A54]"
              >
                {period}
              </div>
            ))}

            {/* ========================================================
                CENTERPIECE LIVE SPECIMEN PREVIEW INSIDE CLASSIC GAP
                (Rows 2..4, Cols 4..13 => Periods 1–3, Groups IIIB–IIB)
                ======================================================== */}
            <div
              style={{ gridRow: "2 / 5", gridColumn: "4 / 14" }}
              className="m-0.5 flex items-center justify-between gap-3 rounded-2xl border border-[rgba(190,75,102,0.2)] bg-gradient-to-br from-[#FDF4F6] via-[#FFFDFB] to-[#FAF3E3]/70 px-4 py-2.5 shadow-2xs"
            >
              {/* Specimen Square Tile */}
              <div
                className={`flex min-h-[112px] w-[104px] shrink-0 flex-col justify-between rounded-2xl border-2 px-2.5 py-2 shadow-xs ${previewCatMeta.bgClass} ${previewCatMeta.borderClass} ${previewCatMeta.textClass}`}
              >
                <div className="flex items-baseline justify-between">
                  <span className="font-mono text-[12.5px] font-extrabold">
                    {previewEl.z}
                  </span>
                  <span className="text-[10px] font-bold opacity-85">
                    {previewEl.mass}
                  </span>
                </div>
                <div className="text-center">
                  <p className="font-serif text-[28px] leading-none font-bold">
                    {previewEl.symbol}
                  </p>
                  <p className="mt-1 truncate text-[10.5px] font-bold">
                    {previewEl.name}
                  </p>
                </div>
                <p className="truncate text-center text-[9px] font-semibold opacity-80">
                  {previewEl.legacyName || previewEl.groupLabel}
                </p>
              </div>

              {/* Quick Scientific Readout */}
              <div className="min-w-0 flex-1 space-y-1">
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="rounded-full bg-[#3B232B] px-2.5 py-0.5 text-[10.5px] font-bold text-[#FFFDFB]">
                    Chu kì {previewEl.period} · Nhóm {previewEl.groupLabel} ·
                    Khối {previewEl.block}
                  </span>
                  <span className="rounded-full border border-[rgba(190,75,102,0.22)] bg-white px-2 py-0.5 text-[10.5px] font-bold text-[#A63A54]">
                    {previewEl.state}
                  </span>
                </div>
                <p className="truncate font-serif text-[18px] font-bold text-[#3B232B]">
                  {previewEl.name}
                  {previewEl.legacyName ? (
                    <span className="ml-1.5 font-sans text-[13px] font-semibold text-[#7A5C66]">
                      ({previewEl.legacyName})
                    </span>
                  ) : null}
                </p>
                <div className="flex flex-wrap gap-x-4 gap-y-0.5 text-[12px] font-semibold text-[#593D46]">
                  <span>
                    Cấu hình:{" "}
                    <strong className="font-mono text-[#A63A54]">
                      {previewEl.electronConfig}
                    </strong>
                  </span>
                  <span>
                    Độ âm điện:{" "}
                    <strong className="text-[#3B232B]">
                      {previewEl.electronegativity ?? "—"}
                    </strong>
                  </span>
                  <span>
                    Oxi hóa:{" "}
                    <strong className="text-[#3B232B]">
                      {previewEl.commonValences}
                    </strong>
                  </span>
                </div>
                <p className="line-clamp-2 text-[11.5px] leading-snug font-medium text-[#593D46]">
                  {previewEl.highlightNote}
                </p>
              </div>

              {/* Live Bohr Electron Shell Miniature */}
              <div className="hidden shrink-0 flex-col items-center lg:flex">
                <BohrAtomDiagram element={previewEl} size={114} />
                <span className="mt-0.5 font-mono text-[9.5px] font-bold text-[#7A5C66]">
                  Lớp e: {previewEl.shells.join("·")}
                </span>
              </div>
            </div>

            {/* Lanthanide & Actinide Range Placeholder Tiles in Main Table (Row 7 Col 4 & Row 8 Col 4) */}
            <button
              type="button"
              onClick={() => {
                setViewMode("category");
                setActiveCategory((prev) =>
                  prev === "LANTHANIDE" ? null : "LANTHANIDE",
                );
              }}
              style={{ gridRow: 7, gridColumn: 4 }}
              className="flex cursor-pointer flex-col items-center justify-center rounded-lg border border-dashed border-[#DFB0CE] bg-[#F9EAF3]/80 p-1 text-center text-[#803364] transition-colors hover:bg-[#F3D7E8]"
            >
              <span className="font-mono text-[9.5px] font-bold">57–71</span>
              <span className="font-serif text-[12px] font-bold">La–Lu</span>
              <span className="text-[8px] font-semibold">Lanthanide</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setViewMode("category");
                setActiveCategory((prev) =>
                  prev === "ACTINIDE" ? null : "ACTINIDE",
                );
              }}
              style={{ gridRow: 8, gridColumn: 4 }}
              className="flex cursor-pointer flex-col items-center justify-center rounded-lg border border-dashed border-[#D4B4A0] bg-[#F4EBE5]/80 p-1 text-center text-[#6D442C] transition-colors hover:bg-[#EBDAD0]"
            >
              <span className="font-mono text-[9.5px] font-bold">89–103</span>
              <span className="font-serif text-[12px] font-bold">Ac–Lr</span>
              <span className="text-[8px] font-semibold">Actinide</span>
            </button>

            {/* Row labels for f-block rows (Rows 10 & 11, Cols 1..4) */}
            <div
              style={{ gridRow: 10, gridColumn: "1 / 5" }}
              className="flex items-center justify-end pr-2 text-right"
            >
              <span className="rounded-lg bg-[#F9EAF3] px-2.5 py-1 text-[10.5px] font-bold text-[#803364]">
                Họ Lanthanide (57–71) →
              </span>
            </div>
            <div
              style={{ gridRow: 11, gridColumn: "1 / 5" }}
              className="flex items-center justify-end pr-2 text-right"
            >
              <span className="rounded-lg bg-[#F4EBE5] px-2.5 py-1 text-[10.5px] font-bold text-[#6D442C]">
                Họ Actinide (89–103) →
              </span>
            </div>

            {/* ALL 118 ELEMENT TILES */}
            {ALL_PERIODIC_ELEMENTS.map((el) => {
              const isSelected = el.z === selectedEl.z;
              const isMatched = matchingZSet.has(el.z);
              const dimmed = hasAnyFilter && !isMatched;
              // gridRow 1..7 map to CSS gridRow 2..8; gridRow 9..10 map to CSS gridRow 10..11
              const cssRow = el.gridRow <= 7 ? el.gridRow + 1 : el.gridRow + 1;
              const cssCol = el.gridCol + 1;

              return (
                <button
                  key={el.z}
                  type="button"
                  onMouseEnter={() => setHoveredEl(el)}
                  onMouseLeave={() => setHoveredEl(null)}
                  onFocus={() => setHoveredEl(el)}
                  onBlur={() => setHoveredEl(null)}
                  onClick={() => setSelectedEl(el)}
                  style={{ gridRow: cssRow, gridColumn: cssCol }}
                  aria-label={`${el.symbol} - ${el.name}, số hiệu ${el.z}, nguyên tử khối ${el.mass}`}
                  className={`group relative flex cursor-pointer flex-col justify-between rounded-lg border px-1 py-1 text-left transition-all duration-150 ${
                    isSelected
                      ? "z-20 scale-[1.09] border-[#3B232B] bg-[#BE4B66] text-[#FFFDFB] shadow-[0_10px_22px_-8px_rgba(190,75,102,0.75)] ring-2 ring-[#FAF3E3]"
                      : `${getTileVisualClasses(el)} hover:z-10 hover:scale-[1.07] hover:shadow-md`
                  } ${dimmed ? "opacity-22 grayscale-[55%]" : "opacity-100"}`}
                >
                  {/* Top Row: Atomic Number + Exam Star */}
                  <div className="flex w-full items-center justify-between leading-none">
                    <span className="font-mono text-[9px] font-bold opacity-85">
                      {el.z}
                    </span>
                    {el.examImportant && !isSelected ? (
                      <span
                        title="Trọng tâm thi THPT"
                        className="h-1.5 w-1.5 rounded-full bg-[#BE4B66]"
                      />
                    ) : null}
                  </div>

                  {/* Center: Symbol */}
                  <div className="my-0.5 text-center leading-none">
                    <span className="font-serif text-[16px] font-bold tracking-tight">
                      {el.symbol}
                    </span>
                  </div>

                  {/* Bottom: Name / Sub-metric */}
                  <div className="w-full truncate text-center leading-none">
                    <span className="block truncate text-[8px] font-semibold opacity-90">
                      {viewMode === "electronegativity"
                        ? el.electronegativity !== null
                          ? `χ ${el.electronegativity}`
                          : "—"
                        : viewMode === "block"
                          ? `khối ${el.block}`
                          : el.name}
                    </span>
                    <span className="mt-0.5 block font-mono text-[8px] font-medium opacity-75">
                      {el.mass}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* ============================================================
          2. BOTTOM WORKBENCH: ELEMENT DOSSIER (7) + MOLAR MASS CALC (5)
          ============================================================ */}
      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
        {/* LEFT (7 cols): Deep Element Inspector with Bohr Shells & Cô Thảo's Note */}
        <div className="editorial-card rounded-[24px] bg-[#FFFDFB] p-5 sm:p-7 lg:col-span-7">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
            <div className="flex items-start gap-4">
              {/* Large Editorial Element Badge */}
              <div
                className={`flex h-24 w-24 shrink-0 flex-col justify-between rounded-2xl border-2 p-2.5 shadow-xs ${selectedCatMeta.bgClass} ${selectedCatMeta.borderClass} ${selectedCatMeta.textClass}`}
              >
                <div className="flex items-baseline justify-between">
                  <span className="font-mono text-[13px] font-extrabold">
                    {selectedEl.z}
                  </span>
                  <span className="text-[10.5px] font-bold">
                    {selectedEl.mass}
                  </span>
                </div>
                <p className="text-center font-serif text-[34px] leading-none font-bold">
                  {selectedEl.symbol}
                </p>
                <p className="truncate text-center text-[10px] font-bold">
                  Nhóm {selectedEl.groupLabel}
                </p>
              </div>

              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className={`rounded-full border px-2.5 py-0.5 text-[11.5px] font-bold ${selectedCatMeta.bgClass} ${selectedCatMeta.borderClass} ${selectedCatMeta.textClass}`}
                  >
                    {selectedCatMeta.label}
                  </span>
                  {selectedEl.examImportant ? (
                    <span className="rounded-full bg-[#FAF3E3] px-2.5 py-0.5 text-[11.5px] font-bold text-[#7C5725]">
                      ★ Trọng tâm thi THPT
                    </span>
                  ) : null}
                </div>
                <h3 className="mt-1.5 font-serif text-[26px] leading-tight font-bold text-[#3B232B] sm:text-[30px]">
                  {selectedEl.name}
                  {selectedEl.legacyName ? (
                    <span className="ml-2 font-sans text-[16px] font-semibold text-[#7A5C66]">
                      ({selectedEl.legacyName})
                    </span>
                  ) : null}
                </h3>
                <p className="mt-1 text-[13.5px] font-semibold text-[#593D46]">
                  Nguyên tử khối bài tập:{" "}
                  <strong className="text-[#BE4B66]">
                    M = {selectedEl.mass}
                  </strong>{" "}
                  <span className="text-[#8C5A68]">
                    (IUPAC: {selectedEl.exactMass} amu)
                  </span>
                </p>
              </div>
            </div>

            {/* Interactive Bohr Atom Model */}
            <div className="flex shrink-0 flex-col items-center self-center sm:self-start">
              <BohrAtomDiagram element={selectedEl} size={136} />
              <div className="mt-1.5 flex flex-wrap justify-center gap-1">
                {selectedEl.shells.map((cnt, idx) => (
                  <span
                    key={idx}
                    className="rounded-md bg-[#FCF9F7] px-1.5 py-0.5 font-mono text-[10.5px] font-bold text-[#593D46]"
                  >
                    {SHELL_LETTERS[idx] ?? idx + 1}:{cnt}
                  </span>
                ))}
              </div>
            </div>
          </div>

          {/* Structured Scientific Properties Grid */}
          <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
            <div className="rounded-xl border border-[rgba(190,75,102,0.14)] bg-[#FCF9F7] p-3">
              <p className="text-[11px] font-bold text-[#8C5A68]">
                Cấu hình electron
              </p>
              <p className="mt-1 font-mono text-[13.5px] font-bold break-all text-[#A63A54]">
                {selectedEl.electronConfig}
              </p>
            </div>
            <div className="rounded-xl border border-[rgba(190,75,102,0.14)] bg-[#FCF9F7] p-3">
              <p className="text-[11px] font-bold text-[#8C5A68]">
                Số oxi hóa / Hóa trị
              </p>
              <p className="mt-1 text-[13.5px] font-bold text-[#3B232B]">
                {selectedEl.commonValences}
              </p>
            </div>
            <div className="rounded-xl border border-[rgba(190,75,102,0.14)] bg-[#FCF9F7] p-3">
              <p className="text-[11px] font-bold text-[#8C5A68]">
                Độ âm điện (Pauling)
              </p>
              <p className="mt-1 text-[13.5px] font-bold text-[#3B232B]">
                {selectedEl.electronegativity !== null
                  ? selectedEl.electronegativity
                  : "Không xác định"}
              </p>
            </div>
            <div className="rounded-xl border border-[rgba(190,75,102,0.14)] bg-[#FCF9F7] p-3">
              <p className="text-[11px] font-bold text-[#8C5A68]">
                Vị trí &amp; Trạng thái
              </p>
              <p className="mt-1 text-[13.5px] font-bold text-[#3B232B]">
                CK {selectedEl.period} · Khối {selectedEl.block} ·{" "}
                {selectedEl.state}
              </p>
            </div>
          </div>

          {/* Study Note & Quick Action into Calculator */}
          <div className="mt-4 flex flex-col justify-between gap-3 rounded-2xl border border-[rgba(200,159,101,0.45)] bg-[#FAF3E3]/60 p-4 sm:flex-row sm:items-center">
            <div className="text-[14px] leading-relaxed font-medium text-[#3B232B]">
              <strong className="text-[#7C5725]">
                Ghi chú trọng tâm 2T Chem Class:
              </strong>{" "}
              {selectedEl.highlightNote}
            </div>
            <button
              type="button"
              onClick={() =>
                setFormulaInput((prev) => `${prev}${selectedEl.symbol}`)
              }
              className="inline-flex shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-xl bg-[#BE4B66] px-3.5 py-2 text-[12.5px] font-bold text-[#FFFDFB] hover:bg-[#A63A54]"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Thêm {selectedEl.symbol} vào máy tính M</span>
            </button>
          </div>
        </div>

        {/* RIGHT (5 cols): Upgraded 118-Element Molar Mass Calculator */}
        <div className="editorial-card rounded-[24px] bg-[#FFFDFB] p-5 sm:p-6 lg:col-span-5">
          <div className="flex items-center gap-2 text-[#A63A54]">
            <Calculator className="h-5 w-5" aria-hidden="true" />
            <h2 className="font-serif text-[21px] font-bold text-[#3B232B]">
              Tính nhanh Phân tử khối (M)
            </h2>
          </div>
          <p className="mt-1 text-[13.5px] font-medium text-[#593D46]">
            Hỗ trợ đủ <strong>118 nguyên tố</strong> &amp; dấu ngoặc phức tạp
            như <code>Fe2(SO4)3</code>, <code>K2Cr2O7</code>,{" "}
            <code>(C17H35COO)3C3H5</code>:
          </p>

          <div className="relative mt-4">
            <input
              type="text"
              value={formulaInput}
              onChange={(e) => setFormulaInput(e.target.value)}
              placeholder="Ví dụ: CH3COOC2H5"
              className="w-full rounded-xl border border-[rgba(190,75,102,0.28)] bg-[#FCF9F7] px-4 py-3 pr-9 font-mono text-[17px] font-bold text-[#3B232B] focus:border-[#BE4B66] focus:bg-white focus:outline-none"
            />
            {formulaInput ? (
              <button
                type="button"
                onClick={() => setFormulaInput("")}
                aria-label="Xóa công thức"
                className="absolute top-1/2 right-3 -translate-y-1/2 cursor-pointer text-[#8C5A68] hover:text-[#3B232B]"
              >
                <X className="h-4 w-4" />
              </button>
            ) : null}
          </div>

          <div className="mt-3 flex flex-wrap gap-1.5">
            {[
              "CH3COOC2H5",
              "C6H12O6",
              "Fe2(SO4)3",
              "K2Cr2O7",
              "KMnO4",
              "BaSO4",
              "(C17H35COO)3C3H5",
            ].map((sample) => (
              <button
                key={sample}
                type="button"
                onClick={() => setFormulaInput(sample)}
                className="cursor-pointer rounded-full border border-[rgba(190,75,102,0.2)] bg-[#FCF9F7] px-2.5 py-1 font-mono text-[11.5px] font-bold text-[#593D46] hover:bg-[#FCEEF2] hover:text-[#A63A54]"
              >
                {sample}
              </button>
            ))}
          </div>

          {formulaResult.error ? (
            <p className="mt-4 rounded-xl bg-rose-50 px-4 py-3 text-[13.5px] font-semibold text-[#A63A54]">
              {formulaResult.error}
            </p>
          ) : (
            <div className="mt-5 space-y-4">
              <div className="rounded-2xl bg-gradient-to-br from-[#FDF2F5] to-[#FAF3E3]/70 p-4 text-center">
                <p className="text-[13px] font-bold text-[#A63A54]">
                  Phân tử khối của{" "}
                  <span className="text-[#3B232B]">
                    <ChemText text={formulaInput} />
                  </span>
                </p>
                <p className="mt-1 font-serif text-[34px] font-bold text-[#3B232B]">
                  M = {formulaResult.molarMass}{" "}
                  <span className="font-sans text-[14px] font-semibold text-[#7A5C66]">
                    g/mol
                  </span>
                </p>
              </div>

              <div className="divide-y divide-[rgba(190,75,102,0.12)] rounded-xl border border-[rgba(190,75,102,0.14)] bg-[#FCF9F7]">
                {formulaResult.composition.map((item) => {
                  const found = ALL_PERIODIC_ELEMENTS.find(
                    (e) => e.symbol === item.symbol,
                  );
                  return (
                    <button
                      key={item.symbol}
                      type="button"
                      onClick={() => {
                        if (found) setSelectedEl(found);
                      }}
                      className="flex w-full cursor-pointer items-center justify-between gap-2 px-4 py-2.5 text-left text-[13.5px] transition-colors hover:bg-[#FDF2F5]"
                    >
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-[#3B232B]">
                          {item.symbol} × {item.count}
                        </span>
                        {found ? (
                          <span className="text-[12px] font-medium text-[#8C5A68]">
                            ({found.name})
                          </span>
                        ) : null}
                      </div>
                      <span className="font-semibold text-[#593D46]">
                        {item.mass} amu ({item.percent}%)
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
