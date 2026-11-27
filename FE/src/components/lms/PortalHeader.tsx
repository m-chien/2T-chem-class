"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Bell,
  BookOpen,
  CheckCheck,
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
import { apiFetch } from "@/lib/api";

interface NotificationItem {
  id: string;
  type: string;
  title: string;
  message: string;
  linkUrl?: string | null;
  isRead: boolean;
  createdAt: string;
}

interface PortalHeaderProps {
  session: DemoStudentSession;
}

function formatNotifDate(iso: string) {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  return `${String(d.getDate()).padStart(2, "0")}/${String(d.getMonth() + 1).padStart(2, "0")} · ${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
}

export function PortalHeader({ session }: PortalHeaderProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [unreadCount, setUnreadCount] = useState<number>(
    session.unreadNotifications ?? 0,
  );
  const notifRef = useRef<HTMLDivElement>(null);

  const isStaff =
    session.role === "ADMIN" || session.role === "TEACHER_ASSISTANT";

  useEffect(() => {
    let active = true;
    apiFetch<{ notifications: NotificationItem[]; unreadCount: number }>(
      "/api/student/notifications",
    )
      .then((res) => {
        if (!active) return;
        setNotifications(res.notifications || []);
        setUnreadCount(res.unreadCount || 0);
      })
      .catch(() => null);
    return () => {
      active = false;
    };
  }, [pathname]);

  useEffect(() => {
    if (!notifOpen) return;
    function onClickOutside(e: MouseEvent) {
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) {
        setNotifOpen(false);
      }
    }
    document.addEventListener("mousedown", onClickOutside);
    return () => document.removeEventListener("mousedown", onClickOutside);
  }, [notifOpen]);

  async function markAllRead() {
    setUnreadCount(0);
    setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
    await apiFetch("/api/student/notifications/read-all", {
      method: "PATCH",
    }).catch(() => null);
  }

  async function handleClickNotification(item: NotificationItem) {
    if (!item.isRead) {
      setUnreadCount((c) => Math.max(0, c - 1));
      setNotifications((prev) =>
        prev.map((n) => (n.id === item.id ? { ...n, isRead: true } : n)),
      );
      void apiFetch(`/api/student/notifications/${item.id}/read`, {
        method: "PATCH",
      }).catch(() => null);
    }
    setNotifOpen(false);
    if (item.linkUrl) {
      router.push(item.linkUrl);
    }
  }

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
              href="/ho-so"
              className={`hidden shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full px-3 py-1.5 text-[13.5px] font-bold transition-colors sm:inline-flex ${
                pathname.startsWith("/ho-so")
                  ? "bg-[#FCEEF2] text-[#A63A54]"
                  : "text-[#593D46] hover:bg-[#FDF2F5] hover:text-[#3B232B]"
              }`}
            >
              <UserCircle2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>Hồ sơ</span>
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

            {isStaff ? (
              <Link
                href="/admin"
                className={`inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1.5 text-[13px] font-bold transition-colors sm:px-3 sm:text-[13.5px] ${
                  pathname.startsWith("/admin")
                    ? "bg-[#FAF3E3] text-[#7C5725]"
                    : "text-[#593D46] hover:bg-[#FAF3E3]/70 hover:text-[#3B232B]"
                }`}
              >
                <Shield className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>
                  {session.role === "TEACHER_ASSISTANT" ? "Trợ giảng" : "Quản trị"}
                </span>
              </Link>
            ) : null}
          </nav>
        </div>

        {/* Right: Notification Bell + Profile Pill + Home + Logout */}
        <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
          {/* Interactive Notification Bell */}
          <div className="relative" ref={notifRef}>
            <button
              type="button"
              onClick={() => setNotifOpen((prev) => !prev)}
              aria-label="Thông báo học tập"
              aria-expanded={notifOpen}
              className="relative inline-flex h-8.5 w-8.5 shrink-0 cursor-pointer items-center justify-center rounded-full border border-[rgba(190,75,102,0.18)] bg-[#FFFDFB] text-[#593D46] transition-colors hover:bg-[#FCEEF2] hover:text-[#BE4B66] sm:h-9 sm:w-9"
            >
              <Bell className="h-4 w-4" aria-hidden="true" />
              {unreadCount > 0 ? (
                <span className="absolute -top-0.5 -right-0.5 flex h-4.5 min-w-4.5 items-center justify-center rounded-full bg-[#BE4B66] px-1 text-[10px] font-bold text-white shadow-xs">
                  {unreadCount > 9 ? "9+" : unreadCount}
                </span>
              ) : null}
            </button>

            {notifOpen ? (
              <div className="absolute right-0 mt-2 w-[310px] overflow-hidden rounded-2xl border border-[rgba(190,75,102,0.2)] bg-[#FFFDFB] shadow-[0_18px_40px_-14px_rgba(59,35,43,0.25)] sm:w-[360px]">
                <div className="flex items-center justify-between border-b border-[rgba(190,75,102,0.12)] bg-[#FDF6F8] px-4 py-3">
                  <p className="text-[13.5px] font-bold text-[#3B232B]">
                    Thông báo ({unreadCount} mới)
                  </p>
                  {unreadCount > 0 ? (
                    <button
                      type="button"
                      onClick={() => void markAllRead()}
                      className="inline-flex cursor-pointer items-center gap-1 text-[12px] font-bold text-[#A63A54] hover:underline"
                    >
                      <CheckCheck className="h-3.5 w-3.5" />
                      <span>Đọc tất cả</span>
                    </button>
                  ) : null}
                </div>

                <div className="max-h-[340px] divide-y divide-[rgba(190,75,102,0.1)] overflow-y-auto">
                  {notifications.length === 0 ? (
                    <div className="px-4 py-8 text-center text-[13px] font-medium text-[#593D46]">
                      Chưa có thông báo mới. Khi Cô Thảo giải đáp câu hỏi hoặc xác nhận học phí, thông báo sẽ hiện tại đây!
                    </div>
                  ) : (
                    notifications.map((item) => (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => void handleClickNotification(item)}
                        className={`block w-full cursor-pointer px-4 py-3 text-left transition-colors hover:bg-[#FDF6F8] ${
                          !item.isRead ? "bg-[#FCEEF2]/35" : "bg-[#FFFDFB]"
                        }`}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <p className="text-[13px] leading-snug font-bold text-[#3B232B]">
                            {item.title}
                          </p>
                          {!item.isRead ? (
                            <span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-[#BE4B66]" />
                          ) : null}
                        </div>
                        <p className="mt-1 line-clamp-2 text-[12.5px] leading-relaxed font-medium text-[#593D46]">
                          {item.message}
                        </p>
                        <p className="mt-1 text-[11px] font-semibold text-[#8C5A68]">
                          {formatNotifDate(item.createdAt)}
                        </p>
                      </button>
                    ))
                  )}
                </div>
              </div>
            ) : null}
          </div>

          <Link
            href="/ho-so"
            title="Hồ sơ cá nhân & thiết bị"
            className="hidden max-w-[220px] items-center gap-1.5 rounded-full border border-[rgba(190,75,102,0.16)] bg-[#FFFDFB] px-3 py-1.5 transition-colors hover:border-[#BE4B66] hover:bg-[#FDF2F5] lg:flex"
          >
            <UserCircle2
              className="h-4 w-4 shrink-0 text-[#BE4B66]"
              aria-hidden="true"
            />
            <span className="truncate whitespace-nowrap text-[12.5px] font-bold text-[#3B232B]">
              {session.fullName}
            </span>
          </Link>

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

      {/* Mobile Quick Drawer for Learning Tools & Profile */}
      {mobileMenuOpen ? (
        <div className="border-t border-[rgba(190,75,102,0.14)] bg-[#FFFDFB] px-3.5 py-3 shadow-md lg:hidden">
          <p className="mb-2 px-1 text-[11.5px] font-bold text-[#8C5A68]">
            {session.fullName} · Điều hướng nhanh
          </p>
          <div className="grid grid-cols-2 gap-2">
            <Link
              href="/ho-so"
              onClick={() => setMobileMenuOpen(false)}
              className="inline-flex items-center gap-2 rounded-xl border border-[rgba(190,75,102,0.25)] bg-[#FCEEF2]/70 px-3 py-2 text-[13px] font-bold text-[#A63A54]"
            >
              <UserCircle2 className="h-4 w-4 shrink-0" />
              <span>Hồ sơ &amp; Thiết bị</span>
            </Link>
            <Link
              href="/luyen-de"
              onClick={() => setMobileMenuOpen(false)}
              className="inline-flex items-center gap-2 rounded-xl border border-[rgba(190,75,102,0.18)] bg-[#FCF9F7] px-3 py-2 text-[13px] font-bold text-[#3B232B]"
            >
              <ClipboardCheck className="h-4 w-4 shrink-0 text-[#BE4B66]" />
              <span>Luyện đề 3 phần</span>
            </Link>
            <Link
              href="/tai-lieu"
              onClick={() => setMobileMenuOpen(false)}
              className="inline-flex items-center gap-2 rounded-xl border border-[rgba(190,75,102,0.18)] bg-[#FCF9F7] px-3 py-2 text-[13px] font-bold text-[#3B232B]"
            >
              <FileText className="h-4 w-4 shrink-0 text-[#BE4B66]" />
              <span>Kho đề PDF</span>
            </Link>
            <Link
              href="/cong-cu-hoa"
              onClick={() => setMobileMenuOpen(false)}
              className="inline-flex items-center gap-2 rounded-xl border border-[rgba(200,159,101,0.4)] bg-[#FAF3E3]/70 px-3 py-2 text-[13px] font-bold text-[#3B232B]"
            >
              <FlaskConical className="h-4 w-4 shrink-0 text-[#8C6530]" />
              <span>Công cụ Hóa</span>
            </Link>
          </div>
        </div>
      ) : null}
    </header>
  );
}
