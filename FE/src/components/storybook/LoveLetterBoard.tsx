"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  MapPin,
  MessageCircle,
  Phone,
  Users,
  Youtube,
} from "lucide-react";
import {
  MAGIC_STATIONS,
  STICKY_NOTE_FEEDBACKS,
} from "@/data/storybook-data";
import {
  EDITORIAL_EASE,
  RevealSection,
} from "@/components/motion/StorybookMotion";

const FEATURED_REVIEW = STICKY_NOTE_FEEDBACKS[0];
const OTHER_REVIEWS = STICKY_NOTE_FEEDBACKS.slice(1);

interface LoveLetterBoardProps {
  onOpenLetterModal: () => void;
}

/**
 * Editorial Featured Pull-Quote + Paged Review Strip + Compact Contact Band
 * (Replaces Repetitive 3x3 Sticky Grid & 4-Box Social Row!)
 */
export function LoveLetterBoard({ onOpenLetterModal }: LoveLetterBoardProps) {
  const [pageIndex, setPageIndex] = useState(0);
  const totalPages = Math.ceil(OTHER_REVIEWS.length / 2);

  const visiblePair = OTHER_REVIEWS.slice(pageIndex * 2, pageIndex * 2 + 2);

  function goPrev() {
    setPageIndex((prev) => (prev === 0 ? totalPages - 1 : prev - 1));
  }

  function goNext() {
    setPageIndex((prev) => (prev + 1) % totalPages);
  }

  return (
    <section
      id="cam-nhan"
      className="relative scroll-mt-20 bg-[#FCF9F7] py-11 sm:scroll-mt-24 sm:py-16 lg:py-24"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        {/* Heading + Carousel Controls */}
        <RevealSection className="flex flex-col justify-between gap-3 sm:gap-4 md:flex-row md:items-end">
          <div className="max-w-xl">
            <p className="font-sans text-[13px] font-bold text-[#A63A54] sm:text-[14px]">
              Cảm nhận từ lớp học
            </p>
            {/* LORA SERIF H2 */}
            <h2 className="mt-1 font-serif text-[25px] leading-snug font-bold tracking-normal text-[#3B232B] sm:mt-1.5 sm:text-[36px]">
              Học sinh &amp; phụ huynh nói gì về Cô Thảo
            </h2>
          </div>

          <div className="flex items-center gap-2 self-end md:self-auto">
            <button
              type="button"
              onClick={goPrev}
              aria-label="Xem nhận xét trước"
              className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-[rgba(190,75,102,0.22)] bg-[#FFFDFB] text-[#3B232B] transition-colors hover:bg-[#FCEEF2] hover:text-[#BE4B66] sm:h-10 sm:w-10"
            >
              <ChevronLeft className="h-4.5 w-4.5" />
            </button>
            <span className="min-w-11 text-center font-sans text-[13px] font-bold text-[#593D46] sm:min-w-12 sm:text-[13.5px]">
              {pageIndex + 1} / {totalPages}
            </span>
            <button
              type="button"
              onClick={goNext}
              aria-label="Xem nhận xét tiếp theo"
              className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-[rgba(190,75,102,0.22)] bg-[#FFFDFB] text-[#3B232B] transition-colors hover:bg-[#FCEEF2] hover:text-[#BE4B66] sm:h-10 sm:w-10"
            >
              <ChevronRight className="h-4.5 w-4.5" />
            </button>
          </div>
        </RevealSection>

        {/* TOP: Featured Magazine Pull-Quote Story (Bảo Uyên - Giải Nhất HSG) */}
        <RevealSection delay={0.06} className="mt-6 sm:mt-10">
          <figure className="relative rounded-[20px] border border-[rgba(190,75,102,0.18)] bg-[#FDF2F5]/75 px-4.5 py-5 sm:rounded-[24px] sm:px-10 sm:py-9">
            <div className="grid grid-cols-1 items-center gap-4 sm:gap-6 lg:grid-cols-12">
              <div className="lg:col-span-8">
                <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
                  <span className="inline-block rounded-full bg-[#FFFDFB] px-2.5 py-0.5 font-sans text-[11.5px] font-bold text-[#A63A54] shadow-xs sm:px-3 sm:py-1 sm:text-[12.5px]">
                    {FEATURED_REVIEW.scoreSeal}
                  </span>
                  {FEATURED_REVIEW.oneWordTag ? (
                    <span className="inline-block rounded-full border border-[rgba(200,159,101,0.45)] bg-[#FAF3E3] px-2.5 py-0.5 font-sans text-[11.5px] font-bold text-[#7C5725] sm:px-3 sm:py-1 sm:text-[12.5px]">
                      {FEATURED_REVIEW.oneWordTag}
                    </span>
                  ) : null}
                </div>
                <blockquote className="mt-3 font-sans text-[14.5px] leading-relaxed font-semibold not-italic tracking-normal text-[#3B232B] sm:mt-4 sm:text-[16.5px]">
                  &ldquo;{FEATURED_REVIEW.content}&rdquo;
                </blockquote>
              </div>
              <figcaption className="border-t border-[rgba(190,75,102,0.16)] pt-3 sm:pt-4 lg:col-span-4 lg:border-t-0 lg:border-l lg:pt-0 lg:pl-8">
                <p className="font-sans text-[16px] font-bold text-[#3B232B] sm:text-[18px]">
                  {FEATURED_REVIEW.studentName}
                </p>
                <p className="mt-0.5 font-sans text-[13.5px] font-medium text-[#593D46] sm:mt-1 sm:text-[14.5px]">
                  {FEATURED_REVIEW.cohortLabel}
                </p>
              </figcaption>
            </div>
          </figure>
        </RevealSection>

        {/* MIDDLE: Paged Horizontal Review Reel */}
        <div className="mt-4 sm:mt-6">
          <AnimatePresence mode="wait">
            <motion.div
              key={pageIndex}
              initial={{ opacity: 0, x: 16 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -12 }}
              transition={{ duration: 0.35, ease: EDITORIAL_EASE }}
              className={`grid grid-cols-1 gap-4 sm:gap-6 ${
                visiblePair.length === 1 ? "md:grid-cols-1" : "md:grid-cols-2"
              }`}
            >
              {visiblePair.map((note) => (
                <figure
                  key={note.id}
                  className="editorial-card flex flex-col justify-between rounded-[20px] bg-[#FFFDFB] p-4.5 sm:rounded-[22px] sm:p-7"
                >
                  <div>
                    <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
                      <span className="inline-block rounded-full bg-[#FCEEF2] px-2.5 py-0.5 font-sans text-[11.5px] font-bold text-[#A63A54] sm:px-3 sm:text-[12.5px]">
                        {note.scoreSeal}
                      </span>
                      {note.oneWordTag ? (
                        <span className="inline-block rounded-full bg-[#FAF3E3] px-2.5 py-0.5 font-sans text-[11.5px] font-bold text-[#7C5725] sm:px-3 sm:text-[12.5px]">
                          {note.oneWordTag}
                        </span>
                      ) : null}
                    </div>
                    <blockquote className="mt-3 font-sans text-[14px] leading-relaxed font-medium not-italic tracking-normal text-[#3B232B] sm:mt-3.5 sm:text-[15px]">
                      &ldquo;{note.content}&rdquo;
                    </blockquote>
                  </div>

                  <figcaption className="mt-4 flex items-center justify-between border-t border-[rgba(190,75,102,0.12)] pt-3 sm:mt-5 sm:pt-3.5">
                    <div>
                      <p className="font-sans text-[14.5px] font-bold text-[#3B232B] sm:text-[15.5px]">
                        {note.studentName}
                      </p>
                      <p className="font-sans text-[13px] font-medium text-[#593D46] sm:text-[13.5px]">
                        {note.cohortLabel}
                      </p>
                    </div>
                  </figcaption>
                </figure>
              ))}
            </motion.div>
          </AnimatePresence>
        </div>

        {/* BOTTOM: Compact Unified Community & Contact Strip */}
        <RevealSection delay={0.1} className="mt-10 sm:mt-16">
          <div className="editorial-card rounded-[20px] bg-[#FFFDFB] px-4.5 py-5 sm:rounded-[24px] sm:px-9 sm:py-8">
            <div className="grid grid-cols-1 items-center gap-5 sm:gap-8 lg:grid-cols-12">
              {/* Left: Direct Đà Nẵng Address & Hotline */}
              <div className="lg:col-span-5">
                <p className="font-sans text-[13px] font-bold text-[#A63A54] sm:text-[13.5px]">
                  Kết nối nhanh cùng Cô Thảo
                </p>
                <h3 className="mt-1 font-sans text-[19.5px] leading-snug font-bold text-[#3B232B] sm:text-[22px]">
                  Nhắn tin tư vấn &amp; Tham gia nhóm học tập
                </h3>
                <div className="mt-3 space-y-2 font-sans text-[13.5px] font-medium text-[#593D46] sm:mt-4 sm:text-[14.5px]">
                  <p className="flex items-start gap-2">
                    <MapPin
                      className="mt-0.5 h-4 w-4 shrink-0 text-[#BE4B66]"
                      aria-hidden="true"
                    />
                    <span>{MAGIC_STATIONS.direct.address}</span>
                  </p>
                  <p className="flex items-center gap-2">
                    <Phone
                      className="h-4 w-4 shrink-0 text-[#BE4B66]"
                      aria-hidden="true"
                    />
                    <a
                      href={MAGIC_STATIONS.direct.hotline}
                      className="font-bold text-[#3B232B] hover:text-[#BE4B66]"
                    >
                      {MAGIC_STATIONS.direct.hotlineDisplay} (Zalo / Hotline)
                    </a>
                  </p>
                </div>
              </div>

              {/* Right: Balanced Rows on Mobile (3 Social + 2 Zalo + Full CTA), Flexible Inline Chips on Tablet/Desktop */}
              <div className="lg:col-span-7">
                <div className="grid grid-cols-6 gap-2 sm:flex sm:flex-wrap sm:gap-2.5">
                  <a
                    href={MAGIC_STATIONS.tiktok.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="col-span-2 inline-flex items-center justify-center gap-1 rounded-xl border border-[rgba(190,75,102,0.2)] bg-[#FCF9F7] px-2 py-2.5 font-sans text-[12.5px] font-bold text-[#3B232B] transition-colors hover:border-[#BE4B66] hover:bg-[#FCEEF2] hover:text-[#A63A54] sm:rounded-full sm:px-4 sm:text-[14px]"
                  >
                    <span className="sm:hidden">TikTok</span>
                    <span className="hidden sm:inline">TikTok Mẹo Hóa</span>
                    <ExternalLink className="h-3 w-3 shrink-0 sm:h-3.5 sm:w-3.5" aria-hidden="true" />
                  </a>
                  <a
                    href={MAGIC_STATIONS.facebook.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="col-span-2 inline-flex items-center justify-center gap-1 rounded-xl border border-[rgba(190,75,102,0.2)] bg-[#FCF9F7] px-2 py-2.5 font-sans text-[12.5px] font-bold text-[#3B232B] transition-colors hover:border-[#BE4B66] hover:bg-[#FCEEF2] hover:text-[#A63A54] sm:rounded-full sm:px-4 sm:text-[14px]"
                  >
                    <Users className="h-3.5 w-3.5 shrink-0 text-[#BE4B66] sm:h-4 sm:w-4" aria-hidden="true" />
                    <span className="sm:hidden">Facebook</span>
                    <span className="hidden sm:inline">Fanpage &amp; Group FB</span>
                    <ExternalLink className="hidden h-3.5 w-3.5 shrink-0 sm:inline" aria-hidden="true" />
                  </a>
                  <a
                    href={MAGIC_STATIONS.youtube.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="col-span-2 inline-flex items-center justify-center gap-1 rounded-xl border border-[rgba(190,75,102,0.2)] bg-[#FCF9F7] px-2 py-2.5 font-sans text-[12.5px] font-bold text-[#3B232B] transition-colors hover:border-[#BE4B66] hover:bg-[#FCEEF2] hover:text-[#A63A54] sm:rounded-full sm:px-4 sm:text-[14px]"
                  >
                    <Youtube className="h-3.5 w-3.5 shrink-0 text-[#BE4B66] sm:h-4 sm:w-4" aria-hidden="true" />
                    <span className="sm:hidden">YouTube</span>
                    <span className="hidden sm:inline">YouTube Chữa Đề</span>
                    <ExternalLink className="hidden h-3.5 w-3.5 shrink-0 sm:inline" aria-hidden="true" />
                  </a>
                  {MAGIC_STATIONS.zaloGroups.map((group) => (
                    <a
                      key={group.label}
                      href={group.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="col-span-3 inline-flex items-center justify-center gap-1 rounded-xl border border-[rgba(200,159,101,0.45)] bg-[#FAF3E3]/80 px-2.5 py-2.5 font-sans text-[12px] font-bold text-[#3B232B] transition-colors hover:bg-[#FAF3E3] sm:gap-1.5 sm:rounded-full sm:px-4 sm:text-[14px]"
                    >
                      <MessageCircle
                        className="h-3.5 w-3.5 shrink-0 text-[#8C6530] sm:h-4 sm:w-4"
                        aria-hidden="true"
                      />
                      <span className="truncate">{group.label.replace(/^Nhóm\s+/i, "")}</span>
                      <ExternalLink className="hidden h-3.5 w-3.5 shrink-0 sm:inline" aria-hidden="true" />
                    </a>
                  ))}
                  <button
                    type="button"
                    onClick={onOpenLetterModal}
                    className="btn-shimmer col-span-6 inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#BE4B66] px-5 py-3 font-sans text-[14px] font-bold text-[#FFFDFB] transition-colors hover:bg-[#A63A54] sm:rounded-full sm:py-2.5"
                  >
                    <span>Đăng ký học thử ngay</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </RevealSection>
      </div>
    </section>
  );
}
