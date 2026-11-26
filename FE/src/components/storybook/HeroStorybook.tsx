"use client";

import Image from "next/image";
import { motion } from "framer-motion";
import { CalendarDays, MessageCircle, Sparkles } from "lucide-react";
import { BRAND_IMAGES } from "@/data/storybook-data";
import { EDITORIAL_EASE } from "@/components/motion/StorybookMotion";

interface HeroStorybookProps {
  onOpenLetterModal: (defaultRoom?: string) => void;
  photoSrc?: string;
}

export function HeroStorybook({
  onOpenLetterModal,
  photoSrc = BRAND_IMAGES.teacherAvatar,
}: HeroStorybookProps) {
  return (
    <section className="editorial-storybook-bg relative overflow-hidden pt-5 pb-10 sm:pt-12 sm:pb-16 lg:pt-18 lg:pb-24">
      <div className="relative mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 items-center gap-7 sm:gap-10 lg:grid-cols-12 lg:gap-12">
          {/* LEFT COLUMN: Clear, Direct, Warm Vietnamese Copy */}
          <div className="text-center lg:col-span-7 lg:text-left">
            {/* MALI SPOT #1 */}
            <motion.p
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, delay: 0.08, ease: EDITORIAL_EASE }}
              className="inline-flex items-center justify-center gap-1.5 rounded-full bg-[#FCEEF2]/80 px-3 py-1 font-hand text-[13px] font-medium tracking-normal text-[#A63A54] sm:bg-transparent sm:px-0 sm:py-0 sm:text-[16.5px]"
            >
              <Sparkles
                className="h-3.5 w-3.5 shrink-0 text-[#C89F65] sm:h-4 sm:w-4"
                aria-hidden="true"
              />
              <span>Học Hóa nhẹ nhàng, hiểu bản chất – hết sợ mất gốc</span>
            </motion.p>

            {/* LORA SERIF H1 — Balanced Proportions on Mobile & Desktop */}
            <motion.h1
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.75, delay: 0.16, ease: EDITORIAL_EASE }}
              className="mt-3 font-serif text-[25px] leading-[1.24] font-bold tracking-normal text-[#3B232B] sm:mt-4 sm:text-[42px] sm:leading-[1.2] lg:text-[46px]"
            >
              <span className="block">2T Chem Class – Cô Thu Thảo</span>
              <span className="mt-1 block text-[#BE4B66]">
                Chuyên trị mất gốc &amp; Luyện thi 9+ Hóa
              </span>
            </motion.h1>

            {/* Teacher Info Line */}
            <motion.p
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, delay: 0.24, ease: EDITORIAL_EASE }}
              className="mx-auto mt-2.5 max-w-md font-sans text-[13.5px] leading-snug font-semibold text-[#593D46] sm:mt-4 sm:max-w-none sm:text-[15.5px] lg:mx-0"
            >
              GV. Huỳnh Thị Thu Thảo · Lớp Online toàn quốc &amp; Lớp trực tiếp tại 391/40 Trần Cao Vân, Đà Nẵng
            </motion.p>

            {/* Clean Editorial Pull-Quote (Left Rose Line — No Heavy Box) */}
            <motion.blockquote
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.75, delay: 0.32, ease: EDITORIAL_EASE }}
              className="mx-auto mt-4 max-w-[54ch] border-l-2 border-[#BE4B66]/70 pl-3.5 text-left font-sans text-[14px] leading-relaxed font-medium not-italic tracking-normal text-[#3B232B] sm:mt-6 sm:pl-5 sm:text-[16px] lg:mx-0"
            >
              &ldquo;Môn Hóa không hề khó như em nghĩ. Chỉ cần một lộ trình rõ ràng và người đồng hành tận tâm, em sẽ hiểu bài thật sự và tự tin đạt điểm cao trong mọi kì thi.&rdquo;
            </motion.blockquote>

            {/* 2 Clear Primary Actions */}
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.4, ease: EDITORIAL_EASE }}
              className="mt-5 flex flex-col gap-2.5 sm:mt-8 sm:flex-row sm:items-center sm:justify-center sm:gap-3.5 lg:justify-start"
            >
              <motion.button
                type="button"
                whileHover={{ y: -2 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => onOpenLetterModal()}
                className="btn-shimmer inline-flex cursor-pointer items-center justify-center gap-2 rounded-2xl bg-[#BE4B66] px-5 py-3 font-sans text-[14.5px] font-bold tracking-normal text-[#FFFDFB] shadow-[0_12px_28px_-10px_rgba(190,75,102,0.45)] transition-colors hover:bg-[#A63A54] sm:gap-2.5 sm:px-6 sm:py-3.5 sm:text-[15px]"
              >
                <MessageCircle className="h-4 w-4 sm:h-4.5 sm:w-4.5" aria-hidden="true" />
                <span>Nhắn tin tư vấn cùng Cô</span>
              </motion.button>

              <motion.a
                href="#cac-lop-hoc"
                whileHover={{ y: -2 }}
                whileTap={{ scale: 0.98 }}
                className="btn-shimmer inline-flex items-center justify-center gap-2 rounded-2xl border border-[rgba(200,159,101,0.6)] bg-[#FFFDFB] px-5 py-2.5 font-sans text-[14px] font-bold tracking-normal text-[#3B232B] transition-colors hover:bg-[#FAF3E3]/75 sm:px-6 sm:py-3.5 sm:text-[15px]"
              >
                <CalendarDays
                  className="h-4 w-4 text-[#8C6530] sm:h-4.5 sm:w-4.5"
                  aria-hidden="true"
                />
                <span>Xem lịch học các lớp</span>
              </motion.a>
            </motion.div>
          </div>

          {/* RIGHT COLUMN: Clean Champagne-Arch Portrait of Cô Thảo */}
          <motion.div
            initial={{ opacity: 0, scale: 0.97, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ duration: 0.85, delay: 0.2, ease: EDITORIAL_EASE }}
            className="relative mx-auto flex w-full max-w-[340px] flex-col items-center lg:col-span-5 lg:max-w-[360px]"
          >
            {/* Refined Champagne-Gilded Arch Frame */}
            <div className="relative w-[238px] sm:w-[320px] lg:w-[340px]">
              {/* Subtle floral top accent */}
              <div
                aria-hidden="true"
                className="relative z-20 -mb-3 flex justify-center sm:-mb-3.5"
              >
                <svg
                  width="116"
                  height="32"
                  viewBox="0 0 116 32"
                  fill="none"
                  className="h-6 w-[92px] sm:h-8 sm:w-[116px]"
                >
                  <path
                    d="M16 28C28 15 42 11 58 11C74 11 88 15 100 28"
                    stroke="#C89F65"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                  />
                  <circle
                    cx="58"
                    cy="13"
                    r="7.5"
                    fill="#E8B8C4"
                    stroke="#BE4B66"
                    strokeOpacity="0.55"
                    strokeWidth="1.2"
                  />
                  <circle cx="58" cy="13" r="3.6" fill="#BE4B66" fillOpacity="0.65" />
                  <circle cx="42" cy="18" r="4" fill="#FDF2F5" stroke="#BE4B66" strokeOpacity="0.4" strokeWidth="1" />
                  <circle cx="74" cy="18" r="4" fill="#FDF2F5" stroke="#BE4B66" strokeOpacity="0.4" strokeWidth="1" />
                </svg>
              </div>

              <div className="rounded-t-[140px] rounded-b-[26px] bg-gradient-to-b from-[#DFC394] via-[#C89F65] to-[#B08750] p-[2px] shadow-[0_18px_42px_-16px_rgba(59,35,43,0.2)] sm:rounded-t-[170px] sm:rounded-b-[32px] sm:p-[2.5px]">
                <div className="rounded-t-[138px] rounded-b-[24px] bg-[#FFFDFB] p-1.5 sm:rounded-t-[168px] sm:rounded-b-[30px] sm:p-2">
                  <div className="relative aspect-[4/5] w-full overflow-hidden rounded-t-[132px] rounded-b-[19px] bg-[#FCEEF2] sm:rounded-t-[160px] sm:rounded-b-[22px]">
                    <Image
                      src={photoSrc}
                      alt="Cô Huỳnh Thị Thu Thảo – 2T Chem Class"
                      fill
                      priority
                      sizes="(max-width: 640px) 238px, 340px"
                      className="object-cover object-top"
                    />
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-[#3B232B]/50 via-[#3B232B]/10 to-transparent sm:h-28"
                    />
                    <div className="absolute inset-x-2 bottom-2 rounded-xl border border-white/60 bg-[#FFFDFB]/94 px-2.5 py-1.5 text-center backdrop-blur-md sm:inset-x-3 sm:bottom-3 sm:rounded-2xl sm:px-3.5 sm:py-2.5">
                      <p className="truncate font-sans text-[13.5px] font-bold text-[#3B232B] sm:text-[15.5px]">
                        Cô Huỳnh Thị Thu Thảo
                      </p>
                      <p className="mt-0.5 truncate whitespace-nowrap font-sans text-[11px] font-semibold text-[#A63A54] sm:text-[13px]">
                        <span className="sm:hidden">GV Hóa học · 2T Chem Class</span>
                        <span className="hidden sm:inline">
                          Giáo viên Hóa học · 2T Chem Class
                        </span>
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* MALI SPOT #2: Handwritten Caption beneath Portrait */}
            <p className="mt-3 max-w-[300px] text-center font-hand text-[14px] font-medium tracking-normal text-[#593D46] sm:mt-4 sm:max-w-none sm:text-[15.5px] sm:whitespace-nowrap">
              &ldquo;Học cùng cô là thấy môn Hóa nhẹ nhàng hẳn ra đó!&rdquo;
            </p>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
