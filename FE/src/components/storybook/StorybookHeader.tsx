"use client";

import { useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { KeyRound, Menu, X } from "lucide-react";
import { EDITORIAL_EASE } from "@/components/motion/StorybookMotion";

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
    <header className="sticky top-0 z-50 border-b border-[rgba(190,75,102,0.14)] bg-[#FCF9F7]/88 font-sans backdrop-blur-md">
      <div className="mx-auto flex h-[72px] max-w-6xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
        {/* Clean Brand Logo */}
        <Link
          href="/"
          className="group inline-flex items-center gap-3 focus-visible:outline-none"
          aria-label="2T Chem Class – Cô Thu Thảo"
        >
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[rgba(200,159,101,0.45)] bg-[#FFFDFB] shadow-xs transition-transform duration-300 group-hover:scale-105">
            <svg
              width="21"
              height="21"
              viewBox="0 0 28 28"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              aria-hidden="true"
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

          <span className="flex flex-col leading-tight">
            <span className="font-sans text-[18px] font-bold tracking-normal text-[#3B232B] sm:text-[19px]">
              2T <span className="text-[#BE4B66]">CHEM CLASS</span>
            </span>
            <span className="text-[12.5px] font-semibold text-[#593D46]">
              Cô Thu Thảo · Hóa 9, 10, 11, 12
            </span>
          </span>
        </Link>

        {/* Clean Horizontal Nav (Strict Single-Line) */}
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
        <div className="flex shrink-0 items-center gap-2.5">
          <Link
            href="/login"
            className="btn-shimmer inline-flex shrink-0 items-center gap-2 whitespace-nowrap rounded-full border border-[rgba(200,159,101,0.6)] bg-[#FAF3E3] px-4 py-2 text-[13.5px] font-bold tracking-normal text-[#3B232B] transition-all duration-200 hover:border-[#C89F65] hover:bg-[#F5E8CE]"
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
            className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-[rgba(190,75,102,0.2)] bg-[#FFFDFB] text-[#3B232B] transition-colors hover:bg-[#FDF2F5] hover:text-[#BE4B66] lg:hidden"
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
            transition={{ duration: 0.25, ease: EDITORIAL_EASE }}
            className="overflow-hidden border-t border-[rgba(190,75,102,0.14)] bg-[#FCF9F7] lg:hidden"
          >
            <nav
              aria-label="Điều hướng di động"
              className="flex flex-col gap-1 px-4 py-4"
            >
              {NAV_LINKS.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className="rounded-xl px-4 py-2.5 text-[15px] font-semibold text-[#3B232B] transition-colors hover:bg-[#FDF2F5] hover:text-[#BE4B66]"
                >
                  {item.label}
                </Link>
              ))}
              <Link
                href="/tai-lieu"
                onClick={() => setMobileOpen(false)}
                className="mt-1.5 rounded-xl border border-[rgba(200,159,101,0.4)] bg-[#FAF3E3]/80 px-4 py-2.5 text-center text-[14.5px] font-bold text-[#3B232B]"
              >
                Mở toàn bộ Kho đề PDF (Lớp 9, 10, 11, 12)
              </Link>
            </nav>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </header>
  );
}
