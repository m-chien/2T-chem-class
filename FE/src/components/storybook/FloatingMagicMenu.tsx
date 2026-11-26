"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { MessageCircle, Phone, X } from "lucide-react";
import { MAGIC_STATIONS } from "@/data/storybook-data";
import { TACTILE_SPRING } from "@/components/motion/StorybookMotion";

interface DockItem {
  id: string;
  label: string;
  href: string;
  icon: React.ReactNode;
}

const DOCK_ITEMS: DockItem[] = [
  {
    id: "zalo",
    label: "Nhắn Zalo Cô Thảo",
    href: MAGIC_STATIONS.direct.zalo,
    icon: (
      <span className="font-sans text-[11.5px] font-extrabold tracking-tight">
        Zalo
      </span>
    ),
  },
  {
    id: "messenger",
    label: "Messenger 2T Chem",
    href: MAGIC_STATIONS.direct.messenger,
    icon: (
      <MessageCircle
        className="h-[18px] w-[18px]"
        strokeWidth={2.2}
        aria-hidden="true"
      />
    ),
  },
  {
    id: "tiktok",
    label: "TikTok Mẹo Hóa",
    href: MAGIC_STATIONS.direct.tiktok,
    icon: (
      <svg
        width="17"
        height="17"
        viewBox="0 0 24 24"
        fill="none"
        aria-hidden="true"
      >
        <path
          d="M9 12A4 4 0 1 0 13 16V4C14.3 6.2 16.5 7.7 19 8"
          stroke="currentColor"
          strokeWidth="2.3"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    ),
  },
  {
    id: "hotline",
    label: `Hotline ${MAGIC_STATIONS.direct.hotlineDisplay}`,
    href: MAGIC_STATIONS.direct.hotline,
    icon: (
      <Phone
        className="h-[18px] w-[18px]"
        strokeWidth={2.2}
        aria-hidden="true"
      />
    ),
  },
];

export function FloatingMagicMenu() {
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [showMobileFab, setShowMobileFab] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      setShowMobileFab(window.scrollY > 140);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <>
      {/* MOBILE (< sm): Sleek Bottom-Right Speed-Dial FAB (Appears after Hero scroll so Screen 1 stays 100% unobstructed!) */}
      <AnimatePresence>
        {showMobileFab ? (
          <motion.div
            initial={{ opacity: 0, scale: 0.85, y: 14 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.85, y: 14 }}
            transition={{ duration: 0.22 }}
            className="fixed right-3 bottom-4 z-40 sm:hidden"
          >
        <AnimatePresence>
          {mobileOpen ? (
            <>
              <motion.button
                type="button"
                aria-label="Đóng bảng liên hệ nhanh"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setMobileOpen(false)}
                className="fixed inset-0 -z-10 bg-[#3B232B]/20 backdrop-blur-[1px]"
              />
              <motion.div
                initial={{ opacity: 0, y: 12, scale: 0.94 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 8, scale: 0.94 }}
                transition={{ duration: 0.18 }}
                className="mb-2.5 flex flex-col items-end gap-2"
              >
                {DOCK_ITEMS.map((item) => (
                  <a
                    key={item.id}
                    href={item.href}
                    target={item.id === "hotline" ? undefined : "_blank"}
                    rel={item.id === "hotline" ? undefined : "noopener noreferrer"}
                    onClick={() => setMobileOpen(false)}
                    className="inline-flex items-center gap-2.5 rounded-full border border-[rgba(190,75,102,0.28)] bg-[#FFFDFB]/96 py-1.5 pr-2 pl-3.5 text-[13px] font-bold text-[#3B232B] shadow-[0_10px_24px_-10px_rgba(59,35,43,0.3)] backdrop-blur-md"
                  >
                    <span className="whitespace-nowrap">{item.label}</span>
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#FCEEF2] text-[#BE4B66]">
                      {item.icon}
                    </span>
                  </a>
                ))}
              </motion.div>
            </>
          ) : null}
        </AnimatePresence>

        <div className="flex justify-end">
          <motion.button
            type="button"
            aria-label={mobileOpen ? "Đóng liên hệ nhanh" : "Liên hệ nhanh Cô Thảo"}
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen((prev) => !prev)}
            whileTap={{ scale: 0.93 }}
            className="flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border border-[#FFFDFB]/85 bg-[#BE4B66]/95 text-[#FFFDFB] shadow-[0_10px_24px_-6px_rgba(190,75,102,0.58)] backdrop-blur-xs"
          >
            {mobileOpen ? (
              <X className="h-5 w-5" aria-hidden="true" />
            ) : (
              <MessageCircle className="h-5 w-5" aria-hidden="true" />
            )}
          </motion.button>
        </div>
          </motion.div>
        ) : null}
      </AnimatePresence>

      {/* DESKTOP / TABLET (sm+): Vertical Right-Edge Floating Dock */}
      <motion.aside
        aria-label="Thanh liên hệ nhanh Cô Thảo"
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.65, delay: 0.55 }}
        className="fixed right-5 bottom-6 z-40 hidden sm:block"
      >
        <div className="flex flex-col items-center gap-2 rounded-full border border-[#BE4B66]/35 bg-[#FFFDFB]/95 p-2 shadow-lg shadow-rose-900/10 backdrop-blur-md">
          {DOCK_ITEMS.map((item) => (
            <div key={item.id} className="relative flex items-center">
              <AnimatePresence>
                {hoveredId === item.id ? (
                  <motion.span
                    initial={{ opacity: 0, x: 8, scale: 0.96 }}
                    animate={{ opacity: 1, x: 0, scale: 1 }}
                    exit={{ opacity: 0, x: 6, scale: 0.96 }}
                    transition={{ duration: 0.16 }}
                    className="pointer-events-none absolute right-13 rounded-full border border-[#BE4B66]/25 bg-[#3B232B] px-3.5 py-1.5 text-[12.5px] font-semibold whitespace-nowrap text-[#FFFDFB] shadow-md"
                  >
                    {item.label}
                  </motion.span>
                ) : null}
              </AnimatePresence>

              <motion.a
                href={item.href}
                target={item.id === "hotline" ? undefined : "_blank"}
                rel={item.id === "hotline" ? undefined : "noopener noreferrer"}
                aria-label={item.label}
                onMouseEnter={() => setHoveredId(item.id)}
                onMouseLeave={() => setHoveredId(null)}
                onFocus={() => setHoveredId(item.id)}
                onBlur={() => setHoveredId(null)}
                whileHover={{ scale: 1.08 }}
                whileTap={{ scale: 0.94 }}
                transition={TACTILE_SPRING}
                className="flex h-10 w-10 items-center justify-center rounded-full bg-[#FCEEF2] text-[#BE4B66] transition-colors duration-200 hover:bg-[#BE4B66] hover:text-[#FFFDFB] focus-visible:bg-[#BE4B66] focus-visible:text-[#FFFDFB]"
              >
                {item.icon}
              </motion.a>
            </div>
          ))}
        </div>
      </motion.aside>
    </>
  );
}
