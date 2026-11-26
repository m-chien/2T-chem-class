"use client";

import { useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion } from "framer-motion";
import {
  BookOpen,
  CalendarDays,
  ChevronRight,
  Clock,
  MessageCircle,
  Tag,
  ZoomIn,
} from "lucide-react";
import {
  BRAND_IMAGES,
  MAGIC_ROOM_COURSES,
  POSTER_SHOWCASE,
  type MagicRoomCourse,
  type PosterShowcaseItem,
} from "@/data/storybook-data";
import {
  EDITORIAL_EASE,
  RevealSection,
} from "@/components/motion/StorybookMotion";

interface MagicRoomsSectionProps {
  academicYear?: string;
  mainBannerUrl?: string;
  courses?: MagicRoomCourse[];
  posters?: PosterShowcaseItem[];
  onInspectRoom: (course: MagicRoomCourse) => void;
  onOpenLetterModal: (roomTitle: string) => void;
  onZoomPoster: (poster: { src: string; alt: string; title: string }) => void;
}

export function MagicRoomsSection({
  academicYear = "2026 – 2027",
  mainBannerUrl = BRAND_IMAGES.mainBanner,
  courses = MAGIC_ROOM_COURSES,
  posters = POSTER_SHOWCASE,
  onInspectRoom,
  onOpenLetterModal,
  onZoomPoster,
}: MagicRoomsSectionProps) {
  const safeCourses = courses.length > 0 ? courses : MAGIC_ROOM_COURSES;
  const safePosters = posters.length > 0 ? posters : POSTER_SHOWCASE;
  const [activeId, setActiveId] = useState<string>(safeCourses[0].id);
  const activeCourse =
    safeCourses.find((c) => c.id === activeId) ?? safeCourses[0];

  const schedulePoster = safePosters[0];
  const enrollmentPoster = safePosters[1] ?? safePosters[0];
  const extraPosters = safePosters.slice(2);

  function getCompactMobileTab(course: MagicRoomCourse): {
    top: string;
    sub: string;
  } {
    if (course.grade === "GRADE_12") return { top: "Lớp 12", sub: "2K9 XPS" };
    if (course.grade === "GRADE_11") return { top: "Lớp 11", sub: "2K10" };
    if (course.grade === "GRADE_10") return { top: "Lớp 10", sub: "2K11" };
    return { top: "Lớp 9", sub: "KHTN" };
  }

  return (
    <section
      id="cac-lop-hoc"
      className="relative scroll-mt-20 bg-[#FCF9F7] py-11 sm:scroll-mt-24 sm:py-16 lg:py-24"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        {/* Left-Aligned Editorial Header */}
        <RevealSection className="flex flex-col justify-between gap-2 sm:gap-4 md:flex-row md:items-end">
          <div className="max-w-2xl">
            <p className="font-sans text-[13px] font-bold text-[#A63A54] sm:text-[14px]">
              Chương trình năm học {academicYear}
            </p>
            <h2 className="mt-1 text-balance font-serif text-[24px] leading-snug font-bold tracking-normal text-[#3B232B] sm:mt-1.5 sm:text-[36px]">
              Các lớp học Hóa &amp; KHTN cùng Cô Thảo
            </h2>
          </div>
          <p className="max-w-sm font-sans text-[13.5px] leading-relaxed font-medium text-[#593D46] sm:text-[15px]">
            Chọn đúng khối lớp để xem lịch học, nội dung trọng tâm và giáo án chi tiết.
          </p>
        </RevealSection>

        {/* INTERACTIVE 2-PAGE NOTEBOOK SPREAD (Crisp 4-Col Pill Switcher on Mobile — ZERO Truncation!) */}
        <RevealSection delay={0.08} className="mt-5 sm:mt-10">
          <div className="editorial-card overflow-hidden rounded-[22px] bg-[#FFFDFB] sm:rounded-[26px]">
            <div className="grid grid-cols-1 lg:grid-cols-12">
              {/* MOBILE (< lg): Ultra-Clean 4-Column Segmented Pill Bar */}
              <div
                role="tablist"
                aria-label="Chọn khối lớp học"
                className="border-b border-[rgba(190,75,102,0.14)] bg-[#FDF6F8]/80 p-2.5 lg:hidden"
              >
                <div className="grid grid-cols-4 gap-1.5 rounded-2xl bg-[#F6E4EA]/85 p-1">
                  {safeCourses.slice(0, 4).map((course) => {
                    const isSelected = course.id === activeCourse.id;
                    const compact = getCompactMobileTab(course);
                    return (
                      <button
                        key={course.id}
                        type="button"
                        role="tab"
                        aria-selected={isSelected}
                        onClick={() => setActiveId(course.id)}
                        className={`flex cursor-pointer flex-col items-center justify-center rounded-xl px-1.5 py-2 text-center transition-all ${
                          isSelected
                            ? "bg-[#BE4B66] text-[#FFFDFB] shadow-[0_6px_16px_-6px_rgba(190,75,102,0.65)]"
                            : "text-[#593D46] hover:bg-white/60"
                        }`}
                      >
                        <span className="text-[13px] leading-tight font-bold whitespace-nowrap">
                          {compact.top}
                        </span>
                        <span
                          className={`mt-0.5 text-[10.5px] leading-none font-semibold whitespace-nowrap ${
                            isSelected ? "text-[#FAF3E3]" : "text-[#8C5A68]"
                          }`}
                        >
                          {compact.sub}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* DESKTOP (lg+): Vertical Editorial Index */}
              <div
                role="tablist"
                aria-label="Danh sách các lớp học của Cô Thảo"
                className="hidden border-r border-[rgba(190,75,102,0.14)] bg-[#FDF6F8]/75 p-6 lg:col-span-5 lg:block"
              >
                <p className="mb-3 px-3 font-sans text-[12.5px] font-bold tracking-wide text-[#8C5A68] uppercase">
                  Chọn khối lớp
                </p>

                <div className="flex flex-col gap-2">
                  {safeCourses.map((course, idx) => {
                    const isSelected = course.id === activeCourse.id;
                    return (
                      <button
                        key={course.id}
                        type="button"
                        role="tab"
                        aria-selected={isSelected}
                        onClick={() => setActiveId(course.id)}
                        className={`relative flex w-full cursor-pointer items-center justify-between gap-3 rounded-2xl px-4 py-3.5 text-left transition-colors ${
                          isSelected
                            ? "text-[#3B232B]"
                            : "text-[#593D46] hover:bg-white/75 hover:text-[#3B232B]"
                        }`}
                      >
                        {isSelected ? (
                          <motion.span
                            layoutId="activeClassTab"
                            transition={{
                              type: "spring",
                              stiffness: 280,
                              damping: 28,
                            }}
                            className="absolute inset-0 rounded-2xl border border-[rgba(190,75,102,0.3)] bg-[#FFFDFB] shadow-[0_8px_20px_-10px_rgba(190,75,102,0.22)]"
                          />
                        ) : null}

                        <div className="relative z-10 flex min-w-0 items-center gap-3.5">
                          <span
                            className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full font-sans text-[13.5px] font-bold transition-colors ${
                              isSelected
                                ? "bg-[#BE4B66] text-[#FFFDFB]"
                                : "bg-[#FAF3E3] text-[#8C6530]"
                            }`}
                          >
                            0{idx + 1}
                          </span>
                          <div className="min-w-0">
                            <p className="truncate font-sans text-[16px] font-bold">
                              {course.shortTabLabel}
                            </p>
                            <p className="mt-0.5 truncate font-sans text-[13px] font-medium text-[#593D46]">
                              {course.alchemyBadge}
                            </p>
                          </div>
                        </div>

                        <ChevronRight
                          className={`relative z-10 h-4.5 w-4.5 shrink-0 transition-transform ${
                            isSelected
                              ? "translate-x-0.5 text-[#BE4B66]"
                              : "text-[#8C5A68]/50"
                          }`}
                          aria-hidden="true"
                        />
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* RIGHT PAGE: Open Detail Sheet Turning Smoothly */}
              <div className="p-4.5 sm:p-8 lg:col-span-7 lg:p-9">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={activeCourse.id}
                    initial={{ opacity: 0, x: 14 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -10 }}
                    transition={{ duration: 0.32, ease: EDITORIAL_EASE }}
                    className="flex h-full flex-col justify-between"
                  >
                    <div>
                      {/* Top Meta Row */}
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="rounded-full bg-[#FCEEF2] px-2.5 py-0.5 font-sans text-[11.5px] font-bold text-[#A63A54] sm:px-3 sm:py-1 sm:text-[12.5px]">
                          {activeCourse.alchemyBadge}
                        </span>
                        <span className="inline-flex items-center gap-1.5 rounded-full border border-[rgba(200,159,101,0.45)] bg-[#FAF3E3] px-2.5 py-0.5 font-sans text-[11.5px] font-bold text-[#7C5725] sm:px-3 sm:py-1 sm:text-[12.5px]">
                          <Tag className="h-3 w-3 sm:h-3.5 sm:w-3.5" aria-hidden="true" />
                          <span>
                            {activeCourse.giftTagLabel} ·{" "}
                            {activeCourse.giftTagSub}
                          </span>
                        </span>
                      </div>

                      {/* Class Title & Tagline */}
                      <h3 className="mt-3 font-sans text-[19.5px] leading-snug font-bold text-[#3B232B] sm:mt-4 sm:text-[26px]">
                        {activeCourse.roomTitle}
                      </h3>
                      <p className="mt-1 font-sans text-[14px] font-semibold text-[#A63A54] sm:mt-1.5 sm:text-[15.5px]">
                        {activeCourse.enchantedSubtitle}
                      </p>

                      {/* Schedule Pill */}
                      <div className="mt-3.5 flex w-full items-start gap-2 rounded-xl border border-[rgba(190,75,102,0.16)] bg-[#FCF9F7] px-3.5 py-2.5 font-sans text-[13.5px] font-semibold text-[#3B232B] sm:mt-4 sm:inline-flex sm:w-auto sm:items-center sm:px-4 sm:text-[14.5px]">
                        <Clock
                          className="mt-0.5 h-4 w-4 shrink-0 text-[#BE4B66] sm:mt-0"
                          aria-hidden="true"
                        />
                        <span>{activeCourse.schedule}</span>
                      </div>

                      {/* 3 Crisp Highlights */}
                      <ul className="mt-4 space-y-2.5 border-t border-[rgba(190,75,102,0.12)] pt-4 sm:mt-6 sm:space-y-3 sm:pt-5">
                        {activeCourse.cardHighlights.map((item) => (
                          <li
                            key={item}
                            className="flex items-start gap-2 font-sans text-[14px] leading-relaxed font-medium text-[#3B232B] sm:gap-2.5 sm:text-[15px]"
                          >
                            <span
                              aria-hidden="true"
                              className="mt-1 text-[10px] text-[#BE4B66] sm:text-[11px]"
                            >
                              ✦
                            </span>
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    {/* Actions */}
                    <div className="mt-5 flex flex-col gap-2.5 border-t border-[rgba(190,75,102,0.12)] pt-4 sm:mt-8 sm:flex-row sm:items-center sm:gap-3 sm:pt-6">
                      <button
                        type="button"
                        onClick={() => onOpenLetterModal(activeCourse.roomTitle)}
                        className="btn-shimmer inline-flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#BE4B66] px-5 py-3 font-sans text-[14.5px] font-bold text-[#FFFDFB] shadow-[0_10px_24px_-10px_rgba(190,75,102,0.45)] transition-colors hover:bg-[#A63A54] sm:text-[15px]"
                      >
                        <MessageCircle className="h-4 w-4" aria-hidden="true" />
                        <span>Đăng ký tư vấn lớp này</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => onInspectRoom(activeCourse)}
                        className="btn-shimmer inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-[rgba(200,159,101,0.55)] bg-[#FAF3E3]/85 px-5 py-2.5 font-sans text-[14px] font-bold text-[#3B232B] transition-colors hover:bg-[#FAF3E3] sm:py-3 sm:text-[15px]"
                      >
                        <BookOpen
                          className="h-4 w-4 text-[#8C6530]"
                          aria-hidden="true"
                        />
                        <span>Xem giáo án chi tiết</span>
                      </button>
                    </div>
                  </motion.div>
                </AnimatePresence>
              </div>
            </div>
          </div>
        </RevealSection>

        {/* ASYMMETRIC EDITORIAL POSTER GALLERY (Banner + Staggered 7:5 Print Collage) */}
        <div className="mt-12 sm:mt-18">
          <RevealSection className="flex flex-col justify-between gap-2 sm:gap-3 md:flex-row md:items-end">
            <div>
              <p className="inline-flex items-center gap-1.5 font-sans text-[13px] font-bold text-[#A63A54] sm:text-[14px]">
                <CalendarDays className="h-4 w-4" aria-hidden="true" />
                <span>Lịch học &amp; Tuyển sinh chính thức</span>
              </p>
              <h3 className="mt-1 font-sans text-[21px] font-bold text-[#3B232B] sm:text-[26px]">
                Bảng tin khai giảng {academicYear}
              </h3>
            </div>
            <p className="font-sans text-[13.5px] font-medium text-[#593D46] sm:text-[14.5px]">
              Chạm vào từng ảnh để phóng to xem rõ lịch học và lớp học thực tế.
            </p>
          </RevealSection>

          {/* Wide Panoramic Banner (Unobstructed Artwork on Mobile!) */}
          <RevealSection delay={0.06} className="mt-4 sm:mt-6">
            <button
              type="button"
              onClick={() =>
                onZoomPoster({
                  src: mainBannerUrl,
                  alt: `Banner 2T Chem Class – Năm học ${academicYear}`,
                  title: `2T Chem Class – Khai giảng năm học ${academicYear}`,
                })
              }
              className="editorial-card group relative block w-full cursor-pointer overflow-hidden rounded-[18px] p-1.5 text-left sm:rounded-[22px] sm:p-3"
            >
              <div className="relative aspect-[2.68/1] w-full overflow-hidden rounded-[13px] bg-[#FCEEF2] sm:rounded-[16px]">
                <Image
                  src={mainBannerUrl}
                  alt={`Banner 2T Chem Class – Năm học ${academicYear}`}
                  fill
                  sizes="(max-width: 1152px) 96vw, 1120px"
                  className="object-cover transition-transform duration-500 group-hover:scale-[1.015]"
                />
                <span
                  aria-hidden="true"
                  className="absolute top-2 right-2 flex h-7 w-7 items-center justify-center rounded-full bg-[#3B232B]/55 text-[#FFFDFB] backdrop-blur-xs sm:hidden"
                >
                  <ZoomIn className="h-3.5 w-3.5" />
                </span>
                <span className="absolute right-3 bottom-3 hidden items-center gap-1.5 rounded-full bg-[#FFFDFB]/94 px-3.5 py-1.5 font-sans text-[12.5px] font-bold text-[#3B232B] shadow-sm transition-colors group-hover:bg-[#BE4B66] group-hover:text-[#FFFDFB] sm:inline-flex">
                  <ZoomIn className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Phóng to</span>
                </span>
              </div>
            </button>
          </RevealSection>

          {/* Staggered Asymmetric 7:5 Print Collage */}
          <div className="mt-5 grid grid-cols-1 items-start gap-6 sm:mt-7 lg:grid-cols-12 lg:gap-8">
            {/* Left (7 cols): Landscape Schedule Poster */}
            <RevealSection delay={0.1} className="lg:col-span-7">
              <div className="editorial-card group relative rounded-[18px] p-2.5 sm:rounded-[22px] sm:p-4">
                <span
                  aria-hidden="true"
                  className="washi-soft-champagne absolute -top-2 left-6 z-10 h-4 w-16 -rotate-2 sm:-top-2.5 sm:left-8 sm:h-5 sm:w-20"
                />
                <button
                  type="button"
                  onClick={() =>
                    onZoomPoster({
                      src: schedulePoster.imageSrc,
                      alt: schedulePoster.imageAlt,
                      title: schedulePoster.title,
                    })
                  }
                  className="relative block aspect-[3/2] w-full cursor-pointer overflow-hidden rounded-[13px] bg-[#FCEEF2] sm:rounded-[15px]"
                >
                  <Image
                    src={schedulePoster.imageSrc}
                    alt={schedulePoster.imageAlt}
                    fill
                    sizes="(max-width: 1024px) 94vw, 640px"
                    className="object-cover transition-transform duration-500 group-hover:scale-[1.02]"
                  />
                  <span
                    aria-hidden="true"
                    className="absolute top-2.5 right-2.5 flex h-7 w-7 items-center justify-center rounded-full bg-[#3B232B]/55 text-[#FFFDFB] backdrop-blur-xs sm:hidden"
                  >
                    <ZoomIn className="h-3.5 w-3.5" />
                  </span>
                  <span className="absolute right-3 bottom-3 hidden items-center gap-1.5 rounded-full bg-[#FFFDFB]/94 px-3 py-1.5 font-sans text-[12.5px] font-bold text-[#3B232B] shadow-sm transition-colors group-hover:bg-[#BE4B66] group-hover:text-[#FFFDFB] sm:inline-flex">
                    <ZoomIn className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Xem lịch học</span>
                  </span>
                </button>
                <div className="mt-3 flex items-start justify-between gap-2 px-1 sm:mt-4">
                  <div className="min-w-0">
                    <h4 className="font-sans text-[15.5px] font-bold text-[#3B232B] sm:text-[17.5px]">
                      {schedulePoster.title}
                    </h4>
                    <p className="mt-0.5 font-sans text-[13px] leading-relaxed font-medium text-[#593D46] sm:mt-1 sm:text-[14.5px]">
                      {schedulePoster.subtitle}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      onZoomPoster({
                        src: schedulePoster.imageSrc,
                        alt: schedulePoster.imageAlt,
                        title: schedulePoster.title,
                      })
                    }
                    className="shrink-0 rounded-full bg-[#FCEEF2] px-2.5 py-1 text-[11.5px] font-bold text-[#A63A54] sm:hidden"
                  >
                    Phóng to
                  </button>
                </div>
              </div>
            </RevealSection>

            {/* Right (5 cols, offset subtly downward): Vertical Enrollment + Real Classroom Photos */}
            <RevealSection delay={0.18} className="lg:col-span-5 lg:mt-10">
              <div className="editorial-card group relative rounded-[18px] p-2.5 sm:rounded-[22px] sm:p-4">
                <span
                  aria-hidden="true"
                  className="washi-soft-rose absolute -top-2 right-6 z-10 h-4 w-16 rotate-2 sm:-top-2.5 sm:right-8 sm:h-5 sm:w-20"
                />
                <button
                  type="button"
                  onClick={() =>
                    onZoomPoster({
                      src: enrollmentPoster.imageSrc,
                      alt: enrollmentPoster.imageAlt,
                      title: enrollmentPoster.title,
                    })
                  }
                  className="relative block aspect-[4/5] w-full cursor-pointer overflow-hidden rounded-[13px] bg-[#FCEEF2] sm:rounded-[15px]"
                >
                  <Image
                    src={enrollmentPoster.imageSrc}
                    alt={enrollmentPoster.imageAlt}
                    fill
                    sizes="(max-width: 1024px) 94vw, 440px"
                    className="object-cover transition-transform duration-500 group-hover:scale-[1.02]"
                  />
                  <span
                    aria-hidden="true"
                    className="absolute top-2.5 right-2.5 flex h-7 w-7 items-center justify-center rounded-full bg-[#3B232B]/55 text-[#FFFDFB] backdrop-blur-xs sm:hidden"
                  >
                    <ZoomIn className="h-3.5 w-3.5" />
                  </span>
                  <span className="absolute right-3 bottom-3 hidden items-center gap-1.5 rounded-full bg-[#FFFDFB]/94 px-3 py-1.5 font-sans text-[12.5px] font-bold text-[#3B232B] shadow-sm transition-colors group-hover:bg-[#BE4B66] group-hover:text-[#FFFDFB] sm:inline-flex">
                    <ZoomIn className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Xem chi tiết</span>
                  </span>
                </button>
                <div className="mt-3 flex items-start justify-between gap-2 px-1 sm:mt-4">
                  <div className="min-w-0">
                    <h4 className="font-sans text-[15.5px] font-bold text-[#3B232B] sm:text-[17.5px]">
                      {enrollmentPoster.title}
                    </h4>
                    <p className="mt-0.5 font-sans text-[13px] leading-relaxed font-medium text-[#593D46] sm:mt-1 sm:text-[14.5px]">
                      {enrollmentPoster.subtitle}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      onZoomPoster({
                        src: enrollmentPoster.imageSrc,
                        alt: enrollmentPoster.imageAlt,
                        title: enrollmentPoster.title,
                      })
                    }
                    className="shrink-0 rounded-full bg-[#FCEEF2] px-2.5 py-1 text-[11.5px] font-bold text-[#A63A54] sm:hidden"
                  >
                    Phóng to
                  </button>
                </div>
              </div>
            </RevealSection>
          </div>

          {extraPosters.length > 0 ? (
            <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2">
              {extraPosters.map((poster) => (
                <div
                  key={poster.id}
                  className="editorial-card group rounded-[22px] p-3.5 sm:p-4"
                >
                  <button
                    type="button"
                    onClick={() =>
                      onZoomPoster({
                        src: poster.imageSrc,
                        alt: poster.imageAlt,
                        title: poster.title,
                      })
                    }
                    className="relative block aspect-[16/10] w-full cursor-pointer overflow-hidden rounded-[15px] bg-[#FCEEF2]"
                  >
                    <Image
                      src={poster.imageSrc}
                      alt={poster.imageAlt}
                      fill
                      sizes="(max-width: 768px) 94vw, 520px"
                      className="object-cover transition-transform duration-500 group-hover:scale-[1.02]"
                    />
                    <span className="absolute right-3 bottom-3 inline-flex items-center gap-1.5 rounded-full bg-[#FFFDFB]/94 px-3 py-1.5 font-sans text-[12.5px] font-bold text-[#3B232B] shadow-sm transition-colors group-hover:bg-[#BE4B66] group-hover:text-[#FFFDFB]">
                      <ZoomIn className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Phóng to</span>
                    </span>
                  </button>
                  <div className="mt-3.5 px-1">
                    <h4 className="font-sans text-[17px] font-bold text-[#3B232B]">
                      {poster.title}
                    </h4>
                    <p className="mt-1 font-sans text-[14px] leading-relaxed font-medium text-[#593D46]">
                      {poster.subtitle}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          ) : null}
        </div>
      </div>
    </section>
  );
}
