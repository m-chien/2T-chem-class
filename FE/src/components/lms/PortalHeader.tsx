"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  BookOpen,
  ClipboardCheck,
  FileText,
  FlaskConical,
  Home,
  LogOut,
  Menu,
  Shield,
  UserCircle2,
  X,
} from "lucide-react";
import {
  DEMO_SESSION_STORAGE_KEY,
  type DemoStudentSession,
} from "@/data/lms-mock-data";

interface PortalHeaderProps {
  session: DemoStudentSession;
}

export function PortalHeader({ session }: PortalHeaderProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  async function handleLogout() {
    try {
      await fetch("/api/auth/logout", {
        method: "POST",
        credentials: "include",
      }).catch(() => null);
      localStorage.removeItem(DEMO_SESSION_STORAGE_KEY);
    } catch {
      // Ignore storage error
    }
    router.push("/login");
  }

  return (
    <header className="sticky top-0 z-50 border-b border-[rgba(190,75,102,0.14)] bg-[#FCF9F7]/95 font-sans backdrop-blur-md">
      <div className="mx-auto flex h-[58px] max-w-[1440px] items-center justify-between gap-2 px-3 sm:h-[64px] sm:gap-3 sm:px-6">
        {/* Left: Brand + Single-Line Workspace Nav */}
        <div className="flex min-w-0 items-center gap-2 sm:gap-4 lg:gap-6">
          <Link
            href="/"
            className="inline-flex shrink-0 items-center gap-2 whitespace-nowrap text-[15.5px] font-bold text-[#3B232B] sm:gap-2.5 sm:text-[16.5px]"
          >
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[rgba(200,159,101,0.55)] bg-[#FFFDFB] text-[12px] font-bold text-[#BE4B66] sm:h-9 sm:w-9 sm:text-[13px]">
              2T
            </span>
            <span className="hidden whitespace-nowrap sm:inline">
              2T <span className="text-[#BE4B66]">CHEM CLASS</span>
            </span>
          </Link>

          <nav
            aria-label="Điều hướng khu vực học tập"
            className="no-scrollbar flex items-center gap-1 overflow-x-auto"
          >
            <Link
              href="/hoc-tap"
              className={`inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1.5 text-[13px] font-bold transition-colors sm:px-3 sm:text-[13.5px] ${
                pathname.startsWith("/hoc-tap")
                  ? "bg-[#FCEEF2] text-[#A63A54]"
                  : "text-[#593D46] hover:bg-[#FDF2F5] hover:text-[#3B232B]"
              }`}
            >
              <BookOpen className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>Lớp học</span>
            </Link>

            <Link
              href="/tai-lieu"
              className={`hidden shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full px-3 py-1.5 text-[13.5px] font-bold transition-colors md:inline-flex ${
                pathname.startsWith("/tai-lieu")
                  ? "bg-[#FCEEF2] text-[#A63A54]"
                  : "text-[#593D46] hover:bg-[#FDF2F5] hover:text-[#3B232B]"
              }`}
            >
              <FileText className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>Kho đề PDF</span>
            </Link>

            <Link
              href="/luyen-de"
              className={`hidden shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full px-3 py-1.5 text-[13.5px] font-bold transition-colors lg:inline-flex ${
                pathname.startsWith("/luyen-de")
                  ? "bg-[#FCEEF2] text-[#A63A54]"
                  : "text-[#593D46] hover:bg-[#FDF2F5] hover:text-[#3B232B]"
              }`}
            >
              <ClipboardCheck className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>Luyện đề</span>
            </Link>

            <Link
              href="/cong-cu-hoa"
              className={`hidden shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full px-3 py-1.5 text-[13.5px] font-bold transition-colors xl:inline-flex ${
                pathname.startsWith("/cong-cu-hoa")
                  ? "bg-[#FCEEF2] text-[#A63A54]"
                  : "text-[#593D46] hover:bg-[#FDF2F5] hover:text-[#3B232B]"
              }`}
            >
              <FlaskConical className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>Công cụ Hóa</span>
            </Link>

            {session.role === "ADMIN" ? (
              <Link
                href="/admin"
                className={`inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1.5 text-[13px] font-bold transition-colors sm:px-3 sm:text-[13.5px] ${
                  pathname.startsWith("/admin")
                    ? "bg-[#FAF3E3] text-[#7C5725]"
                    : "text-[#593D46] hover:bg-[#FAF3E3]/70 hover:text-[#3B232B]"
                }`}
              >
                <Shield className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>Quản trị</span>
              </Link>
            ) : null}
          </nav>
        </div>

        {/* Right: Compact Single-Line User Pill + Home + Mobile Quick Links + Logout */}
        <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
          <div className="hidden max-w-[240px] items-center gap-1.5 rounded-full border border-[rgba(190,75,102,0.16)] bg-[#FFFDFB] px-3 py-1.5 lg:flex">
            <UserCircle2
              className="h-4 w-4 shrink-0 text-[#BE4B66]"
              aria-hidden="true"
            />
            <span className="truncate whitespace-nowrap text-[12.5px] font-bold text-[#3B232B]">
              {session.fullName}
            </span>
          </div>

          <Link
            href="/"
            title="Về Trang chủ"
            className="inline-flex h-8.5 w-8.5 shrink-0 items-center justify-center rounded-full border border-[rgba(190,75,102,0.18)] bg-[#FFFDFB] text-[#593D46] transition-colors hover:bg-[#FCEEF2] hover:text-[#BE4B66] sm:h-9 sm:w-9"
          >
            <Home className="h-4 w-4" aria-hidden="true" />
          </Link>

          <button
            type="button"
            onClick={handleLogout}
            title="Đăng xuất"
            className="inline-flex h-8.5 shrink-0 cursor-pointer items-center justify-center gap-1.5 whitespace-nowrap rounded-full border border-[rgba(190,75,102,0.22)] bg-[#FFFDFB] px-2.5 text-[13px] font-bold text-[#593D46] transition-colors hover:border-[#BE4B66] hover:bg-[#FCEEF2] hover:text-[#A63A54] sm:h-9 sm:px-3.5"
          >
            <LogOut className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span className="hidden whitespace-nowrap sm:inline">Đăng xuất</span>
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label={mobileMenuOpen ? "Đóng menu nhanh" : "Mở menu nhanh"}
            aria-expanded={mobileMenuOpen}
            className="inline-flex h-8.5 w-8.5 shrink-0 cursor-pointer items-center justify-center rounded-full border border-[rgba(190,75,102,0.22)] bg-[#FFFDFB] text-[#3B232B] hover:bg-[#FCEEF2] hover:text-[#BE4B66] lg:hidden"
          >
            {mobileMenuOpen ? (
              <X className="h-4 w-4" />
            ) : (
              <Menu className="h-4 w-4" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile Quick Drawer for Learning Tools */}
      {mobileMenuOpen ? (
        <div className="border-t border-[rgba(190,75,102,0.14)] bg-[#FFFDFB] px-3.5 py-3 shadow-md lg:hidden">
          <p className="mb-2 px-1 text-[11.5px] font-bold text-[#8C5A68]">
            {session.fullName} · Điều hướng nhanh
          </p>
          <div className="grid grid-cols-2 gap-2">
            <Link
              href="/luyen-de"
              onClick={() => setMobileMenuOpen(false)}
              className="inline-flex items-center gap-2 rounded-xl border border-[rgba(190,75,102,0.18)] bg-[#FCF9F7] px-3 py-2 text-[13px] font-bold text-[#3B232B]"
            >
              <ClipboardCheck className="h-4 w-4 text-[#BE4B66]" />
              <span>Luyện đề 3 phần</span>
            </Link>
            <Link
              href="/tai-lieu"
              onClick={() => setMobileMenuOpen(false)}
              className="inline-flex items-center gap-2 rounded-xl border border-[rgba(190,75,102,0.18)] bg-[#FCF9F7] px-3 py-2 text-[13px] font-bold text-[#3B232B]"
            >
              <FileText className="h-4 w-4 text-[#BE4B66]" />
              <span>Kho đề PDF</span>
            </Link>
            <Link
              href="/cong-cu-hoa"
              onClick={() => setMobileMenuOpen(false)}
              className="inline-flex items-center gap-2 rounded-xl border border-[rgba(200,159,101,0.4)] bg-[#FAF3E3]/70 px-3 py-2 text-[13px] font-bold text-[#3B232B]"
            >
              <FlaskConical className="h-4 w-4 text-[#8C6530]" />
              <span>Công cụ Hóa</span>
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-rose-200 bg-rose-50/70 px-3 py-2 text-[13px] font-bold text-[#A63A54]"
            >
              <LogOut className="h-4 w-4" />
              <span>Đăng xuất</span>
            </button>
          </div>
        </div>
      ) : null}
    </header>
  );
}
