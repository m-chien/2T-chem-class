"use client";

import { useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { KeyRound, Menu, MessageCircle, X } from "lucide-react";
import { EDITORIAL_EASE } from "@/components/motion/StorybookMotion";
import { MAGIC_STATIONS } from "@/data/storybook-data";

const NAV_LINKS = [
  { label: "Các lớp học", href: "/#cac-lop-hoc" },
  { label: "Kho đề PDF", href: "/tai-lieu" },
  { label: "Luyện đề 3 phần", href: "/luyen-de" },
  { label: "Công cụ Hóa", href: "/cong-cu-hoa" },
  { label: "Cảm nhận", href: "/#cam-nhan" },
];

export function StorybookHeader() {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 border-b border-[rgba(190,75,102,0.14)] bg-[#FCF9F7]/92 font-sans backdrop-blur-md">
      <div className="mx-auto flex h-[60px] max-w-6xl items-center justify-between gap-2 px-3.5 sm:h-[72px] sm:gap-3 sm:px-6 lg:px-8">
        {/* Clean Single-Line Brand Logo (Never wraps/overflows on 360px–390px) */}
        <Link
          href="/"
          className="group inline-flex min-w-0 items-center gap-2 sm:gap-3 focus-visible:outline-none"
          aria-label="2T Chem Class – Cô Thu Thảo"
        >
          <span className="flex h-8.5 w-8.5 shrink-0 items-center justify-center rounded-full border border-[rgba(200,159,101,0.45)] bg-[#FFFDFB] shadow-xs transition-transform duration-300 group-hover:scale-105 sm:h-10 sm:w-10">
            <svg
              width="19"
              height="19"
              viewBox="0 0 28 28"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              aria-hidden="true"
              className="sm:h-[21px] sm:w-[21px]"
            >
              <path
                d="M11 4.5H17M12.2 4.5V10.4L7 19.6C6.3 20.9 7.2 22.5 8.7 22.5H19.3C20.8 22.5 21.7 20.9 21 19.6L15.8 10.4V4.5"
                stroke="#BE4B66"
                strokeWidth="1.75"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                d="M9.2 17.2C11.3 16 13.7 18.2 18.8 16.9L20.1 19.3C20.5 20.2 19.9 21.2 18.9 21.2H9.1C8.1 21.2 7.5 20.2 7.9 19.3L9.2 17.2Z"
                fill="#BE4B66"
                fillOpacity="0.25"
              />
              <circle cx="13" cy="14.2" r="1.15" fill="#C89F65" />
            </svg>
          </span>

          <span className="flex min-w-0 flex-col leading-none">
            <span className="truncate whitespace-nowrap font-sans text-[15px] font-bold tracking-normal text-[#3B232B] sm:text-[19px]">
              2T <span className="text-[#BE4B66]">CHEM CLASS</span>
            </span>
            <span className="mt-0.5 truncate whitespace-nowrap text-[11px] font-semibold text-[#593D46] sm:text-[12.5px]">
              <span className="sm:hidden">Cô Thu Thảo · Hóa 9–12</span>
              <span className="hidden sm:inline">Cô Thu Thảo · Hóa 9, 10, 11, 12</span>
            </span>
          </span>
        </Link>

        {/* Clean Horizontal Nav (Strict Single-Line on Desktop) */}
        <nav
          aria-label="Điều hướng chính"
          className="hidden items-center gap-0.5 lg:flex"
        >
          {NAV_LINKS.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="shrink-0 whitespace-nowrap rounded-full px-3.5 py-2 text-[14px] font-semibold tracking-normal text-[#3B232B] transition-colors hover:bg-[#FDF2F5] hover:text-[#BE4B66]"
            >
              {item.label}
            </Link>
          ))}
        </nav>

        {/* Right CTA + Mobile Button */}
        <div className="flex shrink-0 items-center gap-2 sm:gap-2.5">
          <Link
            href="/login"
            className="btn-shimmer inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border border-[rgba(200,159,101,0.6)] bg-[#FAF3E3] px-3 py-1.5 text-[12.5px] font-bold tracking-normal text-[#3B232B] transition-all duration-200 hover:border-[#C89F65] hover:bg-[#F5E8CE] sm:gap-2 sm:px-4 sm:py-2 sm:text-[13.5px]"
          >
            <KeyRound
              className="h-3.5 w-3.5 text-[#8C6530]"
              aria-hidden="true"
            />
            <span className="hidden sm:inline">Đăng nhập học viên</span>
            <span className="sm:hidden">Đăng nhập</span>
          </Link>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? "Đóng menu" : "Mở menu điều hướng"}
            aria-expanded={mobileOpen}
            className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-[rgba(190,75,102,0.22)] bg-[#FFFDFB] text-[#3B232B] transition-colors hover:bg-[#FDF2F5] hover:text-[#BE4B66] sm:h-10 sm:w-10 lg:hidden"
          >
            {mobileOpen ? (
              <X className="h-4.5 w-4.5" />
            ) : (
              <Menu className="h-4.5 w-4.5" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {mobileOpen ? (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.24, ease: EDITORIAL_EASE }}
            className="overflow-hidden border-t border-[rgba(190,75,102,0.14)] bg-[#FFFDFB] shadow-[0_18px_36px_-18px_rgba(59,35,43,0.18)] lg:hidden"
          >
            <nav
              aria-label="Điều hướng di động"
              className="flex flex-col gap-0.5 px-3.5 py-3"
            >
              {NAV_LINKS.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className="rounded-xl px-3.5 py-2.5 text-[14.5px] font-semibold text-[#3B232B] transition-colors hover:bg-[#FDF2F5] hover:text-[#BE4B66]"
                >
                  {item.label}
                </Link>
              ))}
              <div className="mt-2 grid grid-cols-2 gap-2 border-t border-[rgba(190,75,102,0.12)] pt-3">
                <Link
                  href="/login"
                  onClick={() => setMobileOpen(false)}
                  className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-[rgba(200,159,101,0.5)] bg-[#FAF3E3] px-3 py-2.5 text-[13.5px] font-bold text-[#3B232B]"
                >
                  <KeyRound className="h-3.5 w-3.5 text-[#8C6530]" aria-hidden="true" />
                  <span>Vào lớp học</span>
                </Link>
                <a
                  href={MAGIC_STATIONS.direct.zalo}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => setMobileOpen(false)}
                  className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#BE4B66] px-3 py-2.5 text-[13.5px] font-bold text-[#FFFDFB]"
                >
                  <MessageCircle className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Zalo Cô Thảo</span>
                </a>
              </div>
            </nav>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </header>
  );
}
