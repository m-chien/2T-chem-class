"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import {
  Maximize2,
  Pause,
  Play,
  ShieldCheck,
  Volume2,
  VolumeX,
} from "lucide-react";
import type { DemoStudentSession, LmsLesson } from "@/data/lms-mock-data";

interface BunnyWatermarkPlayerProps {
  lesson: LmsLesson;
  student: DemoStudentSession;
  /** Khi gắn Bunny Stream thật, truyền URL iframe Bunny Stream vào đây */
  bunnyEmbedUrl?: string;
  /** Mốc giây đã xem trước đó */
  initialSec?: number;
  /** Yêu cầu tua tới 1 mốc giây cụ thể (từ nút "Tiếp tục" hoặc bấm mốc phút Q&A) */
  seekRequest?: { sec: number; nonce: number } | null;
  /** Gọi định kỳ mỗi ~15 giây hoặc khi tua/dừng để lưu watchedSec lên BE */
  onSaveProgressSec?: (sec: number) => void;
}

const WATERMARK_ZONES = [
  { top: "12%", left: "10%" },
  { top: "16%", left: "54%" },
  { top: "44%", left: "26%" },
  { top: "64%", left: "52%" },
  { top: "68%", left: "12%" },
  { top: "30%", left: "48%" },
];

const PLAYBACK_SPEEDS = [1, 1.25, 1.5, 2];

function formatTime(totalSec: number) {
  const mins = Math.floor(totalSec / 60);
  const secs = Math.floor(totalSec % 60);
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

export function BunnyWatermarkPlayer({
  lesson,
  student,
  bunnyEmbedUrl,
  initialSec = 0,
  seekRequest,
  onSaveProgressSec,
}: BunnyWatermarkPlayerProps) {
  const [zoneIndex, setZoneIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentSec, setCurrentSec] = useState(initialSec);
  const [iframeSeekSec, setIframeSeekSec] = useState<number | null>(null);
  const [speedIndex, setSpeedIndex] = useState(0);
  const [muted, setMuted] = useState(false);

  // Reset timeline when changing lesson
  useEffect(() => {
    setCurrentSec(0);
    setIframeSeekSec(null);
    setIsPlaying(false);
  }, [lesson.id]);

  // Handle explicit seek requests (from Resume button or Q&A timestamp click)
  useEffect(() => {
    if (!seekRequest) return;
    const clamped = Math.max(
      0,
      Math.min(Math.round(seekRequest.sec), Math.max(1, lesson.durationSec)),
    );
    setCurrentSec(clamped);
    if (bunnyEmbedUrl) {
      setIframeSeekSec(clamped);
    } else {
      setIsPlaying(true);
    }
  }, [seekRequest, lesson.durationSec, bunnyEmbedUrl]);

  // Dynamic Anti-Piracy Watermark: shifts smoothly every 4.2 seconds
  useEffect(() => {
    const timer = window.setInterval(() => {
      setZoneIndex((prev) => (prev + 1) % WATERMARK_ZONES.length);
    }, 4200);
    return () => window.clearInterval(timer);
  }, []);

  // Simulated playback clock in UI Preview mode
  useEffect(() => {
    if (!isPlaying || bunnyEmbedUrl) return;
    const speed = PLAYBACK_SPEEDS[speedIndex];
    const interval = window.setInterval(() => {
      setCurrentSec((prev) =>
        prev + speed >= lesson.durationSec ? lesson.durationSec : prev + speed,
      );
    }, 1000);
    return () => window.clearInterval(interval);
  }, [isPlaying, speedIndex, lesson.durationSec, bunnyEmbedUrl]);

  // Track real elapsed viewing seconds when iframe is active (visible tab only)
  useEffect(() => {
    if (!bunnyEmbedUrl) return;
    const interval = window.setInterval(() => {
      if (typeof document !== "undefined" && document.hidden) return;
      setCurrentSec((prev) =>
        prev + 5 >= lesson.durationSec ? lesson.durationSec : prev + 5,
      );
    }, 5000);
    return () => window.clearInterval(interval);
  }, [bunnyEmbedUrl, lesson.durationSec]);

  // Periodically notify parent to persist watchedSec every 15 seconds
  useEffect(() => {
    if (!onSaveProgressSec) return;
    const timer = window.setInterval(() => {
      if (currentSec >= 5 && (isPlaying || Boolean(bunnyEmbedUrl))) {
        onSaveProgressSec(Math.round(currentSec));
      }
    }, 15000);
    return () => window.clearInterval(timer);
  }, [onSaveProgressSec, currentSec, isPlaying, bunnyEmbedUrl]);

  const effectiveEmbedUrl = bunnyEmbedUrl
    ? iframeSeekSec !== null
      ? `${bunnyEmbedUrl}${bunnyEmbedUrl.includes("?") ? "&" : "?"}t=${iframeSeekSec}&autoplay=true`
      : bunnyEmbedUrl
    : undefined;

  const activeZone = WATERMARK_ZONES[zoneIndex];
  const progressPct = Math.min(
    100,
    Math.round((currentSec / Math.max(1, lesson.durationSec)) * 100),
  );
  const watermarkLabel = `${student.fullName} · ${student.phone} · ${student.username}`;

  return (
    <div className="overflow-hidden rounded-[22px] border border-[rgba(190,75,102,0.2)] bg-[#1C1216] shadow-[0_18px_44px_-16px_rgba(59,35,43,0.3)]">
      {/* 16:9 Protected Video Stage */}
      <div className="relative aspect-video w-full overflow-hidden select-none">
        {effectiveEmbedUrl ? (
          <iframe
            key={`${lesson.id}-${iframeSeekSec ?? "base"}`}
            src={effectiveEmbedUrl}
            title={lesson.title}
            loading="lazy"
            allow="accelerometer; gyroscope; autoplay; encrypted-media; picture-in-picture"
            allowFullScreen
            className="h-full w-full border-0"
          />
        ) : (
          /* Interactive Lecture Preview Canvas (Bunny Stream Ready Shell) */
          <div className="relative flex h-full w-full flex-col justify-between bg-gradient-to-br from-[#26161C] via-[#1C1216] to-[#2B1B22] p-3 text-[#FFFDFB] sm:p-8">
            {/* Top Subtle Classroom Chalkboard Header */}
            <div className="flex items-center justify-between gap-2 sm:gap-3">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-2.5 py-0.5 font-sans text-[10.5px] font-bold text-[#FAF3E3] backdrop-blur-xs sm:px-3 sm:py-1 sm:text-[12px]">
                <span className="h-1.5 w-1.5 rounded-full bg-[#E87A96] sm:h-2 sm:w-2" />
                <span className="sm:hidden">Bunny HD 1080p · Preview</span>
                <span className="hidden sm:inline">Bunny Stream HD 1080p · Chế độ xem trước UI</span>
              </span>
              <span className="hidden rounded-full bg-white/10 px-3 py-1 font-mono text-[11.5px] text-white/75 sm:inline-block">
                ID: {lesson.bunnyVideoId}
              </span>
            </div>

            {/* Center Chemistry Board Preview + Play Trigger */}
            <div className="mx-auto flex max-w-2xl flex-col items-center px-2 text-center">
              <button
                type="button"
                onClick={() => setIsPlaying((prev) => !prev)}
                aria-label={isPlaying ? "Tạm dừng bài giảng" : "Phát bài giảng"}
                className="group flex h-12 w-12 cursor-pointer items-center justify-center rounded-full border border-[#FAF3E3]/40 bg-[#BE4B66]/90 text-[#FFFDFB] shadow-[0_0_40px_rgba(190,75,102,0.55)] transition-transform duration-200 hover:scale-108 hover:bg-[#BE4B66] sm:h-18 sm:w-18"
              >
                {isPlaying ? (
                  <Pause className="h-5 w-5 sm:h-7 sm:w-7" />
                ) : (
                  <Play className="ml-0.5 h-5 w-5 fill-current sm:ml-1 sm:h-7 sm:w-7" />
                )}
              </button>

              <p className="mt-2.5 line-clamp-2 font-sans text-[13.5px] leading-snug font-bold text-[#FFFDFB] sm:mt-4 sm:text-[20px]">
                {lesson.title}
              </p>

              {/* Sample Live Formula Slide Preview */}
              {lesson.keyFormulas[0] ? (
                <div className="mt-3 hidden max-w-xl rounded-xl border border-white/12 bg-white/6 px-4 py-2 font-sans text-[13.5px] font-medium text-[#FAF3E3]/90 backdrop-blur-xs sm:block">
                  {lesson.keyFormulas[0]}
                </div>
              ) : null}
            </div>

            {/* Bottom Simulated Controls Bar */}
            <div className="relative z-20 space-y-2.5">
              {/* Scrub Bar */}
              <input
                type="range"
                min={0}
                max={lesson.durationSec}
                value={currentSec}
                onChange={(e) => {
                  const val = Number(e.target.value);
                  setCurrentSec(val);
                  if (onSaveProgressSec && val >= 5) onSaveProgressSec(Math.round(val));
                }}
                aria-label="Thanh thời lượng video"
                className="h-1.5 w-full cursor-pointer accent-[#BE4B66]"
              />

              <div className="flex items-center justify-between gap-3 text-[13px] font-semibold text-white/90">
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => setIsPlaying((prev) => !prev)}
                    className="cursor-pointer rounded-lg p-1 hover:bg-white/10"
                    aria-label={isPlaying ? "Tạm dừng" : "Phát"}
                  >
                    {isPlaying ? (
                      <Pause className="h-4 w-4" />
                    ) : (
                      <Play className="h-4 w-4" />
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={() => setMuted((prev) => !prev)}
                    className="cursor-pointer rounded-lg p-1 hover:bg-white/10"
                    aria-label={muted ? "Bật âm thanh" : "Tắt âm thanh"}
                  >
                    {muted ? (
                      <VolumeX className="h-4 w-4" />
                    ) : (
                      <Volume2 className="h-4 w-4" />
                    )}
                  </button>

                  <span className="tabular-nums text-[12.5px] text-white/80">
                    {formatTime(currentSec)} / {lesson.durationLabel} ({progressPct}%)
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      setSpeedIndex((prev) => (prev + 1) % PLAYBACK_SPEEDS.length)
                    }
                    className="cursor-pointer rounded-md bg-white/12 px-2 py-0.5 text-[12px] font-bold hover:bg-white/20"
                    title="Đổi tốc độ phát"
                  >
                    {PLAYBACK_SPEEDS[speedIndex]}x
                  </button>
                  <span className="rounded-md bg-white/10 p-1 text-white/75">
                    <Maximize2 className="h-3.5 w-3.5" aria-hidden="true" />
                  </span>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ============================================================
            DYNAMIC ANTI-PIRACY WATERMARK OVERLAY (Tên + SĐT học sinh)
            Moves smoothly every 4.2s across safe zones; pointer-events-none
            ============================================================ */}
        <motion.div
          aria-hidden="true"
          animate={{ top: activeZone.top, left: activeZone.left }}
          transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
          className="pointer-events-none absolute z-30 max-w-[82%] truncate rounded-lg bg-black/28 px-2.5 py-0.5 text-[10.5px] font-bold tracking-wide whitespace-nowrap text-white/65 backdrop-blur-[1px] sm:max-w-none sm:px-3 sm:py-1 sm:text-[13px]"
        >
          {watermarkLabel}
        </motion.div>

        {/* Faint Secondary Diagonal Stamp */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute right-3 bottom-12 z-20 rotate-[-8deg] text-[10px] font-semibold tracking-wider text-white/25 sm:right-4 sm:bottom-14 sm:text-[11px]"
        >
          2T CHEM CLASS · {student.phone}
        </div>
      </div>

      {/* Bottom Anti-Share Security Status Bar */}
      <div className="flex flex-wrap items-center justify-between gap-1.5 border-t border-white/10 bg-[#24161B] px-3 py-2 text-[11.5px] font-medium text-[#F3DFE5] sm:gap-2 sm:px-4 sm:py-2.5 sm:text-[12.5px]">
        <span className="inline-flex items-center gap-1.5">
          <ShieldCheck
            className="h-4 w-4 shrink-0 text-[#E6B8C4]"
            aria-hidden="true"
          />
          <span>
            Watermark bảo vệ bản quyền đang bật:{" "}
            <strong className="text-[#FAF3E3]">
              {student.fullName} ({student.phone})
            </strong>
          </span>
        </span>
        <span className="text-white/65">
          {student.deviceLabel}
        </span>
      </div>
    </div>
  );
}
