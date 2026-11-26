"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { MessageCircle, Phone } from "lucide-react";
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

  return (
    <motion.aside
      aria-label="Thanh liên hệ nhanh Cô Thảo"
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.65, delay: 0.55 }}
      className="fixed bottom-3 left-1/2 z-40 -translate-x-1/2 sm:right-5 sm:bottom-6 sm:left-auto sm:translate-x-0"
    >
      <div className="flex flex-row items-center gap-2 rounded-full border border-[#BE4B66]/35 bg-[#FFFDFB]/95 px-2.5 py-1.5 shadow-lg shadow-rose-900/10 backdrop-blur-md sm:flex-col sm:gap-2 sm:p-2">
        {DOCK_ITEMS.map((item) => (
          <div key={item.id} className="relative flex items-center">
            {/* Crisp Tooltip on Hover (Desktop/Tablet) */}
            <AnimatePresence>
              {hoveredId === item.id ? (
                <motion.span
                  initial={{ opacity: 0, x: 8, scale: 0.96 }}
                  animate={{ opacity: 1, x: 0, scale: 1 }}
                  exit={{ opacity: 0, x: 6, scale: 0.96 }}
                  transition={{ duration: 0.16 }}
                  className="pointer-events-none absolute right-13 hidden rounded-full border border-[#BE4B66]/25 bg-[#3B232B] px-3.5 py-1.5 text-[12.5px] font-semibold whitespace-nowrap text-[#FFFDFB] shadow-md sm:block"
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
  );
}
