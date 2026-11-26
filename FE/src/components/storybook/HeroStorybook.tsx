"use client";

import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  Award,
  BookOpen,
  CalendarDays,
  ClipboardCheck,
  FileText,
  FlaskConical,
  MapPin,
  MessageCircle,
  Sparkles,
} from "lucide-react";
import { BRAND_IMAGES } from "@/data/storybook-data";
import { EDITORIAL_EASE } from "@/components/motion/StorybookMotion";

interface HeroStorybookProps {
  onOpenLetterModal: (defaultRoom?: string) => void;
  photoSrc?: string;
}

const MOBILE_QUICK_LINKS = [
  {
    href: "/luyen-de",
    label: "Luyện đề",
    sub: "Chuẩn 3 phần",
    icon: ClipboardCheck,
    tone: "bg-[#FCEEF2] text-[#BE4B66]",
  },
  {
    href: "/tai-lieu",
    label: "Kho đề PDF",
    sub: "Miễn phí",
    icon: FileText,
    tone: "bg-[#FAF3E3] text-[#8C6530]",
  },
  {
    href: "/cong-cu-hoa",
    label: "Công cụ Hóa",
    sub: "Thẻ & Tính M",
    icon: FlaskConical,
    tone: "bg-[#F3EBF8] text-[#6B4A80]",
  },
  {
    href: "#cac-lop-hoc",
    label: "Lịch học",
    sub: "Lớp 9 – 12",
    icon: BookOpen,
    tone: "bg-[#F5E9ED] text-[#7D3A4E]",
  },
];

export function HeroStorybook({
  onOpenLetterModal,
  photoSrc = BRAND_IMAGES.teacherAvatar,
}: HeroStorybookProps) {
  return (
    <section className="editorial-storybook-bg relative overflow-hidden pt-4 pb-8 sm:pt-12 sm:pb-16 lg:pt-18 lg:pb-24">
      <div className="relative mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        {/*
          Single-DOM Semantic CSS Grid:
          - Mobile (< lg): Eyebrow + H1 -> Portrait Spotlight -> Dual CTAs -> Quote -> 4-Tile Quick Dock
          - Desktop (lg+): 7:5 Editorial Split (Left: Eyebrow + H1 + Info + Quote + CTAs | Right: Arch Portrait)
          Guarantees exactly ONE visible <h1> across all viewports for strict Google SEO.
        */}
        <div className="grid grid-cols-1 items-center gap-y-4 lg:grid-cols-12 lg:gap-x-12 lg:gap-y-0">
          {/* BLOCK 1: Eyebrow + Single Semantic H1 + Desktop Info */}
          <div className="flex flex-col items-center text-center lg:col-span-7 lg:col-start-1 lg:row-start-1 lg:items-start lg:self-end lg:text-left">
            {/* Mobile Crisp Location Pill */}
            <motion.p
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, ease: EDITORIAL_EASE }}
              className="inline-flex max-w-full items-center gap-1.5 rounded-full border border-[rgba(190,75,102,0.18)] bg-[#FFFDFB]/92 px-3 py-1 font-sans text-[11.5px] font-bold tracking-normal whitespace-nowrap text-[#A63A54] shadow-2xs lg:hidden"
            >
              <MapPin
                className="h-3 w-3 shrink-0 text-[#BE4B66]"
                aria-hidden="true"
              />
              <span>Đà Nẵng &amp; Online Toàn Quốc · Khóa 2026–2027</span>
            </motion.p>

            {/* Desktop Hand-written Tagline */}
            <motion.p
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, delay: 0.08, ease: EDITORIAL_EASE }}
              className="hidden items-center gap-2 font-hand text-[16.5px] font-medium tracking-normal text-[#A63A54] lg:inline-flex"
            >
              <Sparkles
                className="h-4 w-4 shrink-0 text-[#C89F65]"
                aria-hidden="true"
              />
              <span>~ Học Hóa nhẹ nhàng, hiểu bản chất – hết sợ mất gốc ~</span>
            </motion.p>

            {/* Single Semantic H1 across Mobile & Desktop */}
            <motion.h1
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, delay: 0.1, ease: EDITORIAL_EASE }}
              className="mt-2.5 text-balance font-serif text-[22px] leading-[1.22] font-bold tracking-normal text-[#3B232B] sm:text-[36px] lg:mt-4 lg:text-[46px]"
            >
              <span className="block">2T Chem Class – Cô Thu Thảo</span>
              <span className="mt-0.5 block text-[#BE4B66] lg:mt-1">
                <span className="lg:hidden">Hết mất gốc &amp; Luyện thi 9+ Hóa</span>
                <span className="hidden lg:inline">
                  Chuyên trị mất gốc &amp; Luyện thi 9+ Hóa
                </span>
              </span>
            </motion.h1>

            {/* Desktop Teacher Info Line */}
            <motion.p
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, delay: 0.2, ease: EDITORIAL_EASE }}
              className="mt-4 hidden font-sans text-[15.5px] font-semibold text-[#593D46] lg:block"
            >
              GV. Huỳnh Thị Thu Thảo · Lớp Online toàn quốc &amp; Lớp trực tiếp tại 391/40 Trần Cao Vân, Đà Nẵng
            </motion.p>
          </div>

          {/* BLOCK 2: Champagne-Arch Portrait of Cô Thảo (Focal Point #2 on Mobile, Right Col on Desktop) */}
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ duration: 0.75, delay: 0.14, ease: EDITORIAL_EASE }}
            className="relative mx-auto flex w-full max-w-[330px] flex-col items-center lg:col-span-5 lg:col-start-8 lg:row-start-1 lg:row-span-2 lg:max-w-[360px]"
          >
            {/* Mobile Floating Trust Badges framing the arch */}
            <div className="absolute top-7 left-0 z-20 inline-flex items-center gap-1 rounded-full border border-[rgba(200,159,101,0.5)] bg-[#FFFDFB]/96 px-2.5 py-1 text-[11px] font-bold text-[#7C5725] shadow-[0_8px_20px_-8px_rgba(59,35,43,0.22)] backdrop-blur-md lg:hidden">
              <Award className="h-3.5 w-3.5 text-[#C89F65]" aria-hidden="true" />
              <span>95% đạt 8+–9+</span>
            </div>

            <div className="absolute top-21 right-0 z-20 inline-flex items-center gap-1 rounded-full border border-[rgba(190,75,102,0.25)] bg-[#FFFDFB]/96 px-2.5 py-1 text-[11px] font-bold text-[#A63A54] shadow-[0_8px_20px_-8px_rgba(59,35,43,0.22)] backdrop-blur-md lg:hidden">
              <Sparkles className="h-3 w-3 text-[#BE4B66]" aria-hidden="true" />
              <span>Hóa 9·10·11·12</span>
            </div>

            <div className="relative w-[212px] sm:w-[260px] lg:w-[340px]">
              <div
                aria-hidden="true"
                className="relative z-20 -mb-2.5 flex justify-center lg:-mb-3.5"
              >
                <svg
                  width="116"
                  height="32"
                  viewBox="0 0 116 32"
                  fill="none"
                  className="h-6 w-[88px] lg:h-8 lg:w-[116px]"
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

              <div className="rounded-t-[124px] rounded-b-[24px] bg-gradient-to-b from-[#DFC394] via-[#C89F65] to-[#B08750] p-[2px] shadow-[0_18px_40px_-14px_rgba(59,35,43,0.24)] lg:rounded-t-[170px] lg:rounded-b-[32px] lg:p-[2.5px]">
                <div className="rounded-t-[122px] rounded-b-[22px] bg-[#FFFDFB] p-1.5 lg:rounded-t-[168px] lg:rounded-b-[30px] lg:p-2">
                  <div className="relative aspect-[4/5] w-full overflow-hidden rounded-t-[116px] rounded-b-[17px] bg-[#FCEEF2] lg:rounded-t-[160px] lg:rounded-b-[22px]">
                    <Image
                      src={photoSrc}
                      alt="Cô Huỳnh Thị Thu Thảo – Giáo viên Hóa học 2T Chem Class"
                      fill
                      priority
                      sizes="(max-width: 1024px) 260px, 340px"
                      className="object-cover object-top"
                    />
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-x-0 bottom-0 h-22 bg-gradient-to-t from-[#3B232B]/52 via-[#3B232B]/12 to-transparent lg:h-28"
                    />
                    <div className="absolute inset-x-2 bottom-2 rounded-xl border border-white/70 bg-[#FFFDFB]/95 px-2.5 py-1.5 text-center backdrop-blur-md lg:inset-x-3 lg:bottom-3 lg:rounded-2xl lg:px-3.5 lg:py-2.5">
                      <p className="truncate font-sans text-[13px] font-bold text-[#3B232B] lg:text-[15.5px]">
                        Cô Huỳnh Thị Thu Thảo
                      </p>
                      <p className="mt-0.5 truncate whitespace-nowrap font-sans text-[10.5px] font-semibold text-[#A63A54] lg:text-[13px]">
                        <span className="lg:hidden">GV Hóa học · 2T Chem Class</span>
                        <span className="hidden lg:inline">
                          Giáo viên Hóa học · 2T Chem Class
                        </span>
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <p className="mt-4 hidden text-center font-hand text-[15.5px] font-medium tracking-normal whitespace-nowrap text-[#593D46] lg:block">
              &ldquo;Học cùng cô là thấy môn Hóa nhẹ nhàng hẳn ra đó!&rdquo;
            </p>
          </motion.div>

          {/* BLOCK 3: Actions + Quote + Mobile Quick-Access App Dock */}
          <div className="flex flex-col items-center lg:col-span-7 lg:col-start-1 lg:row-start-2 lg:items-start lg:self-start">
            {/* Dual Actions: Side-by-Side Pair on Mobile (order-1), Beneath Quote on Desktop (lg:order-2) */}
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.22, ease: EDITORIAL_EASE }}
              className="order-1 grid w-full max-w-[380px] grid-cols-2 gap-2.5 lg:order-2 lg:mt-8 lg:flex lg:w-auto lg:max-w-none lg:flex-row lg:items-center lg:gap-3.5"
            >
              <motion.button
                type="button"
                whileHover={{ y: -2 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => onOpenLetterModal()}
                className="btn-shimmer inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-xl bg-[#BE4B66] px-3.5 py-3 font-sans text-[13.5px] font-bold whitespace-nowrap text-[#FFFDFB] shadow-[0_12px_26px_-10px_rgba(190,75,102,0.52)] transition-colors hover:bg-[#A63A54] lg:gap-2.5 lg:rounded-2xl lg:px-6 lg:py-3.5 lg:text-[15px]"
              >
                <MessageCircle className="h-4 w-4 shrink-0 lg:h-4.5 lg:w-4.5" aria-hidden="true" />
                <span className="lg:hidden">Tư vấn học thử</span>
                <span className="hidden lg:inline">Nhắn tin tư vấn cùng Cô</span>
              </motion.button>

              <motion.a
                href="#cac-lop-hoc"
                whileHover={{ y: -2 }}
                whileTap={{ scale: 0.98 }}
                className="btn-shimmer inline-flex items-center justify-center gap-1.5 rounded-xl border border-[rgba(200,159,101,0.65)] bg-[#FFFDFB] px-3.5 py-3 font-sans text-[13.5px] font-bold whitespace-nowrap text-[#3B232B] transition-colors hover:bg-[#FAF3E3]/75 lg:gap-2 lg:rounded-2xl lg:px-6 lg:py-3.5 lg:text-[15px]"
              >
                <CalendarDays
                  className="h-4 w-4 shrink-0 text-[#8C6530] lg:h-4.5 lg:w-4.5"
                  aria-hidden="true"
                />
                <span className="lg:hidden">Xem lịch học</span>
                <span className="hidden lg:inline">Xem lịch học các lớp</span>
              </motion.a>
            </motion.div>

            {/* Editorial Pull-Quote: Whisper Card on Mobile (order-2), Classic Left-Line on Desktop (lg:order-1) */}
            <motion.blockquote
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, delay: 0.28, ease: EDITORIAL_EASE }}
              className="order-2 mt-4 w-full max-w-[380px] rounded-2xl border border-[rgba(190,75,102,0.14)] bg-[#FFFDFB]/92 px-4 py-3 text-left font-sans text-[13px] leading-relaxed font-medium not-italic text-[#3B232B] shadow-[0_8px_22px_-14px_rgba(59,35,43,0.12)] lg:order-1 lg:mt-6 lg:w-auto lg:max-w-[54ch] lg:rounded-none lg:border-0 lg:border-l-2 lg:border-[#BE4B66]/70 lg:bg-transparent lg:px-0 lg:py-0 lg:pl-5 lg:text-[16px] lg:shadow-none"
            >
              <p>
                &ldquo;Môn Hóa không hề khó như em nghĩ. Chỉ cần một lộ trình rõ ràng và người đồng hành tận tâm, em sẽ hiểu bài thật sự và tự tin đạt điểm cao trong mọi kì thi.&rdquo;
              </p>
              <p className="mt-1.5 text-[11.5px] font-semibold text-[#8C5A68] lg:hidden">
                391/40 Trần Cao Vân, Thanh Khê, Đà Nẵng · Học Online toàn quốc
              </p>
            </motion.blockquote>

            {/* 4-Tile Mobile App Quick-Access Dock (Instant Discovery of Core Features!) */}
            <motion.nav
              aria-label="Truy cập nhanh tiện ích học Hóa"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.34, ease: EDITORIAL_EASE }}
              className="order-3 mt-4 grid w-full max-w-[380px] grid-cols-4 gap-2 lg:hidden"
            >
              {MOBILE_QUICK_LINKS.map((item) => {
                const Icon = item.icon;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className="flex flex-col items-center rounded-2xl border border-[rgba(190,75,102,0.14)] bg-[#FFFDFB] px-1.5 py-2.5 text-center shadow-[0_6px_16px_-10px_rgba(59,35,43,0.12)] transition-transform active:scale-95"
                  >
                    <span
                      className={`flex h-9 w-9 items-center justify-center rounded-xl ${item.tone}`}
                    >
                      <Icon className="h-4.5 w-4.5" aria-hidden="true" />
                    </span>
                    <span className="mt-1.5 text-[11.5px] leading-tight font-bold whitespace-nowrap text-[#3B232B]">
                      {item.label}
                    </span>
                    <span className="mt-0.5 text-[10px] leading-none font-semibold whitespace-nowrap text-[#8C5A68]">
                      {item.sub}
                    </span>
                  </Link>
                );
              })}
            </motion.nav>
          </div>
        </div>
      </div>
    </section>
  );
}
