"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Filter,
  LayoutGrid,
  RotateCcw,
  RotateCw,
  Search,
  Shuffle,
  SquareStack,
  X,
} from "lucide-react";
import { CHEM_FLASHCARDS, type ChemFlashcard } from "@/data/chem-tools-data";

const MASTERED_STORAGE_KEY = "2tchem_flashcards_mastered_v1";

const CATEGORY_TABS: Array<{
  id: "ALL" | ChemFlashcard["category"];
  label: string;
}> = [
  { id: "ALL", label: "Tất cả thẻ" },
  { id: "KET_TUA", label: "Màu kết tủa" },
  { id: "NHAN_BIET", label: "Khí & Ion" },
  { id: "DUNG_DICH_NGON_LUA", label: "Dung dịch & Ngọn lửa" },
  { id: "HUU_CO", label: "Phản ứng Hữu cơ" },
];

export function ChemFlashcardsBoard() {
  const [fcFilter, setFcFilter] = useState<"ALL" | ChemFlashcard["category"]>(
    "ALL",
  );
  const [searchQuery, setSearchQuery] = useState("");
  const [unmasteredOnly, setUnmasteredOnly] = useState(false);
  const [viewMode, setViewMode] = useState<"grid" | "study">("grid");
  const [deckOrder, setDeckOrder] = useState<string[]>(() =>
    CHEM_FLASHCARDS.map((c) => c.id),
  );
  const [flippedIds, setFlippedIds] = useState<Record<string, boolean>>({});
  const [masteredIds, setMasteredIds] = useState<Record<string, boolean>>({});
  const [studyIndex, setStudyIndex] = useState(0);

  // Hydrate mastered state from localStorage so progress persists across page reloads
  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(MASTERED_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as Record<string, boolean>;
        if (parsed && typeof parsed === "object") {
          setMasteredIds(parsed);
        }
      }
    } catch {
      // ignore storage errors
    }
  }, []);

  const toggleMastered = useCallback((id: string) => {
    setMasteredIds((prev) => {
      const next = { ...prev, [id]: !prev[id] };
      try {
        window.localStorage.setItem(MASTERED_STORAGE_KEY, JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
  }, []);

  const resetProgress = useCallback(() => {
    setMasteredIds({});
    setUnmasteredOnly(false);
    try {
      window.localStorage.removeItem(MASTERED_STORAGE_KEY);
    } catch {
      // ignore
    }
  }, []);

  const cardMap = useMemo(
    () => new Map(CHEM_FLASHCARDS.map((c) => [c.id, c])),
    [],
  );

  const orderedCards = useMemo(
    () =>
      deckOrder
        .map((id) => cardMap.get(id))
        .filter((c): c is ChemFlashcard => Boolean(c)),
    [deckOrder, cardMap],
  );

  const visibleCards = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return orderedCards.filter((card) => {
      if (fcFilter !== "ALL" && card.category !== fcFilter) return false;
      if (unmasteredOnly && masteredIds[card.id]) return false;
      if (q) {
        const hay =
          `${card.formula} ${card.title} ${card.answerColor} ${card.phenomenon} ${card.examTip}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [orderedCards, fcFilter, unmasteredOnly, masteredIds, searchQuery]);

  const masteredCount = useMemo(
    () => CHEM_FLASHCARDS.filter((c) => Boolean(masteredIds[c.id])).length,
    [masteredIds],
  );
  const progressPct = Math.round(
    (masteredCount / Math.max(1, CHEM_FLASHCARDS.length)) * 100,
  );

  const safeStudyIdx =
    visibleCards.length > 0 ? Math.min(studyIndex, visibleCards.length - 1) : 0;
  const activeStudyCard = visibleCards[safeStudyIdx] ?? null;

  const handleShuffle = useCallback(() => {
    setDeckOrder((prev) => {
      const copy = [...prev];
      for (let i = copy.length - 1; i > 0; i -= 1) {
        const j = Math.floor(Math.random() * (i + 1));
        [copy[i], copy[j]] = [copy[j], copy[i]];
      }
      return copy;
    });
    setFlippedIds({});
    setStudyIndex(0);
  }, []);

  // Keyboard shortcuts in Focus Study Mode: Space to flip, Left/Right to navigate
  useEffect(() => {
    if (viewMode !== "study" || !activeStudyCard) return;
    function onKeyDown(e: KeyboardEvent) {
      if (
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement
      ) {
        return;
      }
      if (e.code === "Space") {
        e.preventDefault();
        setFlippedIds((prev) => ({
          ...prev,
          [activeStudyCard.id]: !prev[activeStudyCard.id],
        }));
      } else if (e.key === "ArrowRight") {
        e.preventDefault();
        setStudyIndex((i) =>
          visibleCards.length > 0 ? (i + 1) % visibleCards.length : 0,
        );
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        setStudyIndex((i) =>
          visibleCards.length > 0
            ? (i - 1 + visibleCards.length) % visibleCards.length
            : 0,
        );
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [viewMode, activeStudyCard, visibleCards.length]);

  return (
    <section className="space-y-4 sm:space-y-5">
      {/* TOP CONTROL BAR: Categories + Search + View Mode + Progress */}
      <div className="editorial-card space-y-3.5 rounded-2xl bg-[#FFFDFB] p-4 sm:p-5">
        <div className="flex flex-col justify-between gap-3 lg:flex-row lg:items-center">
          {/* Category Pills */}
          <div className="no-scrollbar -mx-1 flex flex-nowrap gap-1.5 overflow-x-auto px-1 pb-0.5 sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0 sm:pb-0">
            {CATEGORY_TABS.map((item) => {
              const count =
                item.id === "ALL"
                  ? CHEM_FLASHCARDS.length
                  : CHEM_FLASHCARDS.filter((c) => c.category === item.id)
                      .length;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setFcFilter(item.id);
                    setStudyIndex(0);
                  }}
                  className={`shrink-0 cursor-pointer whitespace-nowrap rounded-full px-3.5 py-1.5 text-[12.5px] font-bold transition-colors sm:text-[13px] ${
                    fcFilter === item.id
                      ? "bg-[#3B232B] text-[#FFFDFB]"
                      : "border border-[rgba(190,75,102,0.2)] bg-[#FCF9F7] text-[#593D46] hover:bg-[#FCEEF2] hover:text-[#A63A54]"
                  }`}
                >
                  {item.label} ({count})
                </button>
              );
            })}
          </div>

          {/* Search Input (by color, formula, phenomenon) */}
          <div className="relative w-full lg:w-[290px]">
            <Search
              className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#A63A54]"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setStudyIndex(0);
              }}
              placeholder="Tìm màu vàng, đỏ gạch, Fe, tím..."
              aria-label="Tìm kiếm flashcard theo màu sắc hoặc công thức"
              className="w-full rounded-full border border-[rgba(190,75,102,0.24)] bg-[#FCF9F7] py-2 pr-9 pl-10 text-[13px] font-medium text-[#3B232B] placeholder:text-[#7A5C66] focus:border-[#BE4B66] focus:bg-white focus:outline-none"
            />
            {searchQuery ? (
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                aria-label="Xóa từ khóa"
                className="absolute top-1/2 right-3 -translate-y-1/2 cursor-pointer text-[#8C5A68] hover:text-[#3B232B]"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            ) : null}
          </div>
        </div>

        {/* Second Row: Mastery Progress + Unmastered Filter + Shuffle + Grid/Study Switcher */}
        <div className="flex flex-wrap items-center justify-between gap-2.5 border-t border-[rgba(190,75,102,0.12)] pt-3">
          {/* Progress Pill + Reset */}
          <div className="flex flex-wrap items-center gap-2">
            <div className="flex items-center gap-2 rounded-full bg-[#FAF3E3] px-3 py-1.5 text-[12.5px] font-bold text-[#7C5725]">
              <span>
                Đã thuộc: {masteredCount}/{CHEM_FLASHCARDS.length} thẻ (
                {progressPct}%)
              </span>
              <span className="hidden h-1.5 w-16 overflow-hidden rounded-full bg-[#E6D3B0] sm:inline-block">
                <span
                  className="block h-full rounded-full bg-[#BE4B66] transition-all"
                  style={{ width: `${progressPct}%` }}
                />
              </span>
            </div>

            {masteredCount > 0 ? (
              <button
                type="button"
                onClick={resetProgress}
                title="Đặt lại tiến độ ôn tập về 0"
                className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-[rgba(190,75,102,0.2)] bg-white px-2.5 py-1 text-[11.5px] font-bold text-[#8C5A68] hover:bg-[#FCEEF2] hover:text-[#A63A54]"
              >
                <RotateCcw className="h-3 w-3" />
                <span>Ôn lại từ đầu</span>
              </button>
            ) : null}
          </div>

          {/* Right Controls: Only Unmastered + Shuffle + View Mode */}
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              aria-pressed={unmasteredOnly}
              onClick={() => {
                setUnmasteredOnly((v) => !v);
                setStudyIndex(0);
              }}
              className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-3 py-1.5 text-[12px] font-bold transition-colors ${
                unmasteredOnly
                  ? "border-[#BE4B66] bg-[#BE4B66] text-[#FFFDFB]"
                  : "border-[rgba(190,75,102,0.2)] bg-[#FCF9F7] text-[#593D46] hover:bg-[#FCEEF2]"
              }`}
            >
              <Filter className="h-3.5 w-3.5" />
              <span>Chỉ xem chưa thuộc</span>
            </button>

            <button
              type="button"
              onClick={handleShuffle}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[rgba(200,159,101,0.5)] bg-[#FAF3E3] px-3 py-1.5 text-[12px] font-bold text-[#7C5725] hover:bg-[#F3E5C8]"
            >
              <Shuffle className="h-3.5 w-3.5" />
              <span>Xáo trộn</span>
            </button>

            <div className="inline-flex rounded-full border border-[rgba(190,75,102,0.2)] bg-[#FCF9F7] p-0.5">
              <button
                type="button"
                onClick={() => setViewMode("grid")}
                className={`inline-flex cursor-pointer items-center gap-1 rounded-full px-2.5 py-1 text-[12px] font-bold transition-colors ${
                  viewMode === "grid"
                    ? "bg-[#3B232B] text-[#FFFDFB]"
                    : "text-[#593D46] hover:text-[#3B232B]"
                }`}
              >
                <LayoutGrid className="h-3.5 w-3.5" />
                <span>Lưới</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setViewMode("study");
                  setStudyIndex(0);
                }}
                className={`inline-flex cursor-pointer items-center gap-1 rounded-full px-2.5 py-1 text-[12px] font-bold transition-colors ${
                  viewMode === "study"
                    ? "bg-[#BE4B66] text-[#FFFDFB]"
                    : "text-[#593D46] hover:text-[#A63A54]"
                }`}
              >
                <SquareStack className="h-3.5 w-3.5" />
                <span>Ôn từng thẻ</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* EMPTY STATE */}
      {visibleCards.length === 0 ? (
        <div className="editorial-card rounded-2xl bg-[#FFFDFB] p-10 text-center">
          <p className="font-serif text-[20px] font-bold text-[#3B232B]">
            {unmasteredOnly
              ? "Xuất sắc! Em đã thuộc toàn bộ thẻ trong mục này rồi!"
              : "Không tìm thấy thẻ nào khớp từ khóa hiện tại."}
          </p>
          <button
            type="button"
            onClick={() => {
              setSearchQuery("");
              setUnmasteredOnly(false);
              setFcFilter("ALL");
            }}
            className="mt-4 inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-[#BE4B66] px-4 py-2 text-[13.5px] font-bold text-[#FFFDFB] hover:bg-[#A63A54]"
          >
            Xem lại tất cả {CHEM_FLASHCARDS.length} thẻ
          </button>
        </div>
      ) : viewMode === "study" && activeStudyCard ? (
        /* ============================================================
           FOCUS STUDY MODE (1 LARGE ANKI-STYLE CARD)
           ============================================================ */
        <div className="mx-auto max-w-xl space-y-4">
          <div className="flex items-center justify-between text-[13px] font-bold text-[#593D46]">
            <span>
              Thẻ {safeStudyIdx + 1} / {visibleCards.length}
            </span>
            <span className="hidden text-[12px] font-semibold text-[#8C5A68] sm:inline">
              Phím tắt: Space để lật · ← / → để chuyển thẻ
            </span>
          </div>

          {(() => {
            const card = activeStudyCard;
            const flipped = Boolean(flippedIds[card.id]);
            const mastered = Boolean(masteredIds[card.id]);
            return (
              <div
                className={`editorial-card rounded-[24px] p-6 transition-all sm:p-8 ${
                  mastered
                    ? "border-emerald-300 bg-emerald-50/40"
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
                    <span className="rounded-full bg-[#FCEEF2] px-3 py-1 text-[12px] font-bold text-[#A63A54]">
                      {card.categoryLabel}
                    </span>
                    <span className="inline-flex items-center gap-1 text-[12.5px] font-semibold text-[#8C5A68]">
                      <RotateCw className="h-3.5 w-3.5" />
                      <span>
                        {flipped ? "Xem mặt trước" : "Chạm để lật đáp án"}
                      </span>
                    </span>
                  </div>

                  {!flipped ? (
                    <div className="py-12 text-center">
                      <p className="font-serif text-[32px] font-bold text-[#3B232B] sm:text-[38px]">
                        {card.formula}
                      </p>
                      <p className="mt-2 text-[15.5px] font-semibold text-[#593D46]">
                        {card.title}
                      </p>
                      <p className="mt-6 text-[13px] font-bold text-[#BE4B66]">
                        Thử tự nhẩm màu sắc &amp; hiện tượng rồi chạm để kiểm
                        tra →
                      </p>
                    </div>
                  ) : (
                    <div className="mt-5 space-y-3.5 py-2">
                      <div className="flex items-center gap-3.5 rounded-2xl border border-[rgba(190,75,102,0.16)] bg-[#FCF9F7] px-4 py-3.5">
                        <span
                          className="h-9 w-9 shrink-0 rounded-full shadow-xs"
                          style={{
                            backgroundColor: card.swatchHex,
                            border: `1.5px solid ${card.swatchBorder || "rgba(59,35,43,0.15)"}`,
                          }}
                        />
                        <div>
                          <p className="text-[12px] font-bold text-[#8C5A68]">
                            {card.formula} — {card.title}
                          </p>
                          <p className="text-[17px] font-bold text-[#3B232B]">
                            {card.answerColor}
                          </p>
                        </div>
                      </div>
                      <p className="text-[15px] leading-relaxed font-medium text-[#593D46]">
                        {card.phenomenon}
                      </p>
                      <p className="rounded-xl bg-[#FAF3E3]/80 px-4 py-3 text-[13.5px] font-semibold text-[#7C5725]">
                        Bẫy thi của Cô Thảo: {card.examTip}
                      </p>
                    </div>
                  )}
                </button>

                {/* Study Controls */}
                <div className="mt-6 flex flex-wrap items-center justify-between gap-2.5 border-t border-[rgba(190,75,102,0.12)] pt-4">
                  <button
                    type="button"
                    onClick={() =>
                      setStudyIndex(
                        (safeStudyIdx - 1 + visibleCards.length) %
                          visibleCards.length,
                      )
                    }
                    className="inline-flex cursor-pointer items-center gap-1 rounded-xl border border-[rgba(190,75,102,0.2)] bg-[#FCF9F7] px-3.5 py-2 text-[13px] font-bold text-[#593D46] hover:bg-[#FCEEF2]"
                  >
                    <ChevronLeft className="h-4 w-4" />
                    <span>Trước</span>
                  </button>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        if (!mastered) toggleMastered(card.id);
                        setFlippedIds((prev) => ({ ...prev, [card.id]: false }));
                        if (!unmasteredOnly) {
                          setStudyIndex(
                            (safeStudyIdx + 1) % visibleCards.length,
                          );
                        }
                      }}
                      className="btn-shimmer inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-[13px] font-bold text-white hover:bg-emerald-700"
                    >
                      <CheckCircle2 className="h-4 w-4" />
                      <span>
                        {mastered ? "Đã thuộc · Tiếp" : "Đã thuộc thẻ này"}
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() =>
                        setStudyIndex((safeStudyIdx + 1) % visibleCards.length)
                      }
                      className="inline-flex cursor-pointer items-center gap-1 rounded-xl bg-[#3B232B] px-3.5 py-2 text-[13px] font-bold text-[#FFFDFB] hover:bg-[#593D46]"
                    >
                      <span>Tiếp</span>
                      <ChevronRight className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })()}
        </div>
      ) : (
        /* ============================================================
           CLASSIC GRID MODE (PRESERVES CLEAN 3-COLUMN CARD LAYOUT)
           ============================================================ */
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
                      <span>
                        {flipped ? "Xem mặt trước" : "Bấm lật đáp án"}
                      </span>
                    </span>
                  </div>

                  {!flipped ? (
                    <div className="py-7 text-center">
                      <p className="font-serif text-[25px] font-bold text-[#3B232B]">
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
                        Bẫy thi: {card.examTip}
                      </p>
                    </div>
                  )}
                </button>

                <div className="mt-4 flex justify-end border-t border-[rgba(190,75,102,0.1)] pt-3">
                  <button
                    type="button"
                    onClick={() => toggleMastered(card.id)}
                    className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full px-3 py-1 text-[12.5px] font-bold transition-colors ${
                      mastered
                        ? "bg-emerald-100 text-emerald-800"
                        : "bg-[#FCF9F7] text-[#593D46] hover:bg-[#FCEEF2] hover:text-[#A63A54]"
                    }`}
                  >
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    <span>
                      {mastered ? "Đã thuộc thẻ này" : "Đánh dấu đã thuộc"}
                    </span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
