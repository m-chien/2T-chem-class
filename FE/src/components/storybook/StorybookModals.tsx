"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion } from "framer-motion";
import {
  CheckCircle2,
  Clock,
  Download,
  FileText,
  Heart,
  MessageCircle,
  Sparkles,
  X,
  ZoomIn,
} from "lucide-react";
import {
  BRAND_IMAGES,
  MAGIC_ROOM_COURSES,
  MAGIC_STATIONS,
  type EnchantedScrollExam,
  type MagicRoomCourse,
} from "@/data/storybook-data";
import { apiFetch } from "@/lib/api";
import { EDITORIAL_EASE } from "@/components/motion/StorybookMotion";

/* ==========================================
   1. LOVE LETTER / HEARTFELT CHAT MODAL
   ========================================== */

interface LoveLetterModalProps {
  open: boolean;
  defaultRoom?: string;
  courses?: MagicRoomCourse[];
  teacherAvatarUrl?: string;
  onClose: () => void;
}

export function LoveLetterModal({
  open,
  defaultRoom,
  courses = MAGIC_ROOM_COURSES,
  teacherAvatarUrl = BRAND_IMAGES.teacherAvatar,
  onClose,
}: LoveLetterModalProps) {
  const roomOptions = courses.length > 0 ? courses : MAGIC_ROOM_COURSES;
  const [studentName, setStudentName] = useState("");
  const [phoneOrZalo, setPhoneOrZalo] = useState("");
  const [selectedRoom, setSelectedRoom] = useState(
    defaultRoom || roomOptions[0].roomTitle,
  );
  const [message, setMessage] = useState("");
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);

  useEffect(() => {
    if (open) {
      setSelectedRoom(defaultRoom || roomOptions[0].roomTitle);
      setSent(false);
    }
  }, [open, defaultRoom, roomOptions]);

  useEffect(() => {
    if (!open) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [open, onClose]);

  async function handleSendLetter(e: React.FormEvent) {
    e.preventDefault();
    if (!studentName.trim() || !phoneOrZalo.trim() || sending) return;
    setSending(true);
    try {
      await apiFetch("/api/public/trial-registrations", {
        method: "POST",
        body: JSON.stringify({
          studentName: studentName.trim(),
          phoneOrZalo: phoneOrZalo.trim(),
          courseInterest: selectedRoom,
          note: message.trim() || undefined,
        }),
      });
    } catch {
      // Nếu BE chưa bật ở môi trường preview tĩnh vẫn xác nhận thân thiện
    } finally {
      setSending(false);
      setSent(true);
    }
  }

  return (
    <AnimatePresence>
      {open ? (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-labelledby="love-letter-title"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="fixed inset-0 z-50 flex items-end justify-center bg-[#3B232B]/40 p-2.5 font-sans backdrop-blur-xs sm:items-center sm:p-4"
          onClick={(e) => {
            if (e.target === e.currentTarget) onClose();
          }}
        >
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 14, scale: 0.97 }}
            transition={{ duration: 0.35, ease: EDITORIAL_EASE }}
            className="editorial-card relative max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-[22px] bg-[#FFFDFB] sm:max-h-[92vh] sm:rounded-[24px]"
          >
            <div className="flex items-start justify-between gap-2 border-b border-[rgba(190,75,102,0.16)] bg-gradient-to-r from-[#FCEEF2]/85 via-[#FFFDFB] to-[#FAF3E3]/75 px-4 py-3.5 sm:px-6 sm:py-4">
              <div className="flex items-center gap-2.5 sm:gap-3">
                <div className="relative h-10 w-10 shrink-0 overflow-hidden rounded-full border border-[rgba(200,159,101,0.5)] sm:h-11 sm:w-11">
                  <Image
                    src={teacherAvatarUrl}
                    alt="Cô Thảo"
                    fill
                    sizes="44px"
                    className="object-cover object-top"
                  />
                </div>
                <div>
                  <h3
                    id="love-letter-title"
                    className="font-sans text-[17px] font-bold tracking-normal text-[#3B232B] sm:text-[19px]"
                  >
                    Gửi lời nhắn tới Cô Thảo
                  </h3>
                  <p className="font-sans text-[12.5px] font-medium text-[#593D46] sm:text-[13.5px]">
                    Cô sẽ nhắn Zalo / Messenger sớm nhất
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Đóng hộp thoại"
                className="cursor-pointer rounded-full p-1.5 text-[#593D46] transition-colors hover:bg-[#FCEEF2] hover:text-[#BE4B66]"
              >
                <X className="h-4.5 w-4.5" />
              </button>
            </div>

            <div className="p-4 sm:p-6">
              {sent ? (
                <div className="py-4 text-center">
                  <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#FCEEF2] text-[#BE4B66]">
                    <Heart className="h-6 w-6 fill-[#BE4B66]/25" aria-hidden="true" />
                  </span>
                  <h4 className="mt-4 font-sans text-[20px] font-bold text-[#3B232B]">
                    Đã gửi phong thư tới Cô Thảo
                  </h4>
                  <p className="mx-auto mt-2 max-w-sm text-[15px] leading-relaxed font-medium text-[#593D46]">
                    Cảm ơn <strong className="text-[#3B232B]">{studentName}</strong>. Cô sẽ liên hệ qua số/Zalo{" "}
                    <strong className="text-[#A63A54]">{phoneOrZalo}</strong> để tư vấn chi tiết về{" "}
                    <strong className="text-[#3B232B]">{selectedRoom}</strong>.
                  </p>
                  <button
                    type="button"
                    onClick={onClose}
                    className="btn-shimmer mt-6 inline-flex cursor-pointer items-center justify-center rounded-xl bg-[#BE4B66] px-6 py-2.5 text-[14.5px] font-bold text-[#FFFDFB] hover:bg-[#A63A54]"
                  >
                    Quay lại trang chủ
                  </button>
                </div>
              ) : (
                <>
                  <div className="mb-4 grid grid-cols-2 gap-2 sm:mb-5 sm:gap-2.5">
                    <a
                      href={MAGIC_STATIONS.direct.messenger}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-[rgba(190,75,102,0.22)] bg-[#FCEEF2]/80 px-2.5 py-2.5 text-[12.5px] font-bold whitespace-nowrap text-[#A63A54] transition-colors hover:bg-[#FCEEF2] sm:px-3 sm:text-[13.5px]"
                    >
                      <MessageCircle className="h-3.5 w-3.5 shrink-0 sm:h-4 sm:w-4" aria-hidden="true" />
                      <span>Nhắn Messenger</span>
                    </a>
                    <a
                      href={MAGIC_STATIONS.direct.zalo}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-[rgba(200,159,101,0.45)] bg-[#FAF3E3]/85 px-2.5 py-2.5 text-[12.5px] font-bold whitespace-nowrap text-[#3B232B] transition-colors hover:bg-[#FAF3E3] sm:px-3 sm:text-[13.5px]"
                    >
                      <Sparkles className="h-3.5 w-3.5 shrink-0 text-[#8C6530] sm:h-4 sm:w-4" aria-hidden="true" />
                      <span>Zalo {MAGIC_STATIONS.direct.hotlineDisplay}</span>
                    </a>
                  </div>

                  <form onSubmit={handleSendLetter} className="space-y-4">
                    <div>
                      <label
                        htmlFor="letter-name"
                        className="block text-[14px] font-bold text-[#3B232B]"
                      >
                        Họ tên học sinh (hoặc Phụ huynh){" "}
                        <span className="text-[#BE4B66]">*</span>
                      </label>
                      <input
                        id="letter-name"
                        type="text"
                        required
                        value={studentName}
                        onChange={(e) => setStudentName(e.target.value)}
                        placeholder="Ví dụ: Bảo Trâm (2K10)"
                        className="mt-1.5 w-full rounded-xl border border-[rgba(190,75,102,0.24)] bg-[#FDF9F6] px-3.5 py-2.5 text-[15px] font-medium text-[#3B232B] placeholder:text-[#7A5C66]"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="letter-phone"
                        className="block text-[14px] font-bold text-[#3B232B]"
                      >
                        Số điện thoại / Zalo{" "}
                        <span className="text-[#BE4B66]">*</span>
                      </label>
                      <input
                        id="letter-phone"
                        type="tel"
                        required
                        value={phoneOrZalo}
                        onChange={(e) => setPhoneOrZalo(e.target.value)}
                        placeholder="Ví dụ: 0778 666 762"
                        className="mt-1.5 w-full rounded-xl border border-[rgba(190,75,102,0.24)] bg-[#FDF9F6] px-3.5 py-2.5 text-[15px] font-medium text-[#3B232B] placeholder:text-[#7A5C66]"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="letter-room"
                        className="block text-[14px] font-bold text-[#3B232B]"
                      >
                        Căn phòng quan tâm
                      </label>
                      <select
                        id="letter-room"
                        value={selectedRoom}
                        onChange={(e) => setSelectedRoom(e.target.value)}
                        className="mt-1.5 w-full rounded-xl border border-[rgba(190,75,102,0.24)] bg-[#FDF9F6] px-3.5 py-2.5 text-[15px] font-medium text-[#3B232B]"
                      >
                        {roomOptions.map((room) => (
                          <option key={room.id} value={room.roomTitle}>
                            {room.roomTitle} — {room.alchemyBadge}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label
                        htmlFor="letter-msg"
                        className="block text-[14px] font-bold text-[#3B232B]"
                      >
                        Điều em muốn nhắn thêm (tùy chọn)
                      </label>
                      <textarea
                        id="letter-msg"
                        rows={2}
                        value={message}
                        onChange={(e) => setMessage(e.target.value)}
                        placeholder="Ví dụ: Em đang cần lấy gốc Hóa hữu cơ và muốn học thử 1 buổi..."
                        className="mt-1.5 w-full rounded-xl border border-[rgba(190,75,102,0.24)] bg-[#FDF9F6] px-3.5 py-2.5 text-[15px] font-medium text-[#3B232B] placeholder:text-[#7A5C66]"
                      />
                    </div>

                    <button
                      type="submit"
                      disabled={sending}
                      className="btn-shimmer w-full cursor-pointer rounded-xl bg-[#BE4B66] px-5 py-3 text-[15px] font-bold text-[#FFFDFB] transition-colors hover:bg-[#A63A54] disabled:opacity-65"
                    >
                      {sending ? "Đang gửi phong thư..." : "Gửi phong thư cho Cô Thảo"}
                    </button>
                  </form>
                </>
              )}
            </div>
          </motion.div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}

/* ==========================================
   2. MAGIC ROOM SYLLABUS MODAL ("Xem giáo án")
   ========================================== */

interface RoomSyllabusModalProps {
  course: MagicRoomCourse | null;
  onClose: () => void;
  onOpenLetter: (roomTitle: string) => void;
  onZoomPoster?: (poster: { src: string; alt: string; title: string }) => void;
}

export function RoomSyllabusModal({
  course,
  onClose,
  onOpenLetter,
  onZoomPoster,
}: RoomSyllabusModalProps) {
  useEffect(() => {
    if (!course) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [course, onClose]);

  return (
    <AnimatePresence>
      {course ? (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-labelledby="room-syllabus-title"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="fixed inset-0 z-50 flex items-end justify-center bg-[#3B232B]/40 p-2.5 font-sans backdrop-blur-xs sm:items-center sm:p-4"
          onClick={(e) => {
            if (e.target === e.currentTarget) onClose();
          }}
        >
          <motion.div
            initial={{ opacity: 0, y: 22, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 14, scale: 0.97 }}
            transition={{ duration: 0.35, ease: EDITORIAL_EASE }}
            className="editorial-card relative max-h-[88vh] w-full max-w-xl overflow-y-auto rounded-[22px] bg-[#FDF9F6] sm:max-h-[90vh] sm:rounded-[24px]"
          >
            <div className="sticky top-0 z-10 flex items-start justify-between gap-2 border-b border-[rgba(190,75,102,0.16)] bg-[#FCEEF2]/95 px-4 py-3.5 backdrop-blur-md sm:px-6 sm:py-4">
              <div>
                <span className="font-sans text-[12px] font-bold text-[#A63A54] sm:text-[13px]">
                  Giáo án · {course.alchemyBadge}
                </span>
                <h3
                  id="room-syllabus-title"
                  className="mt-0.5 font-sans text-[18px] leading-snug font-bold tracking-normal text-[#3B232B] sm:text-[21px]"
                >
                  {course.roomTitle}
                </h3>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Đóng giáo án"
                className="cursor-pointer rounded-full p-1.5 text-[#593D46] transition-colors hover:bg-white/85 hover:text-[#BE4B66]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="space-y-4 p-4 sm:space-y-5 sm:p-6">
              <p className="font-sans text-[15.5px] leading-snug font-bold not-italic text-[#A63A54]">
                {course.enchantedSubtitle}
              </p>

              <p className="font-sans text-[15px] leading-relaxed font-medium text-[#593D46]">
                {course.description}
              </p>

              <div className="flex items-center gap-2.5 rounded-xl border border-[rgba(190,75,102,0.18)] bg-[#FFFDFB] px-4 py-3 text-[14.5px] font-semibold text-[#3B232B]">
                <Clock
                  className="h-4.5 w-4.5 shrink-0 text-[#BE4B66]"
                  aria-hidden="true"
                />
                <span>{course.schedule}</span>
              </div>

              {/* Matching Official Schedule Poster Thumbnail */}
              <button
                type="button"
                onClick={() => {
                  if (onZoomPoster) {
                    onZoomPoster({
                      src: course.posterImage,
                      alt: course.posterCaption,
                      title: course.posterCaption,
                    });
                  }
                }}
                className="group relative block w-full cursor-pointer overflow-hidden rounded-2xl border border-[rgba(190,75,102,0.18)] bg-[#FFFDFB] p-2 text-left transition-colors hover:border-[#BE4B66]/45"
              >
                <div className="relative aspect-[16/10] w-full overflow-hidden rounded-xl bg-[#FCEEF2]">
                  <Image
                    src={course.posterImage}
                    alt={course.posterCaption}
                    fill
                    sizes="(max-width: 640px) 90vw, 520px"
                    className="object-cover object-top transition-transform duration-300 group-hover:scale-[1.02]"
                  />
                  <span className="absolute right-2.5 bottom-2.5 inline-flex items-center gap-1 rounded-full bg-[#FFFDFB]/94 px-3 py-1 text-[12px] font-bold text-[#3B232B] shadow-xs">
                    <ZoomIn className="h-3.5 w-3.5 text-[#BE4B66]" aria-hidden="true" />
                    <span>Phóng to lịch học</span>
                  </span>
                </div>
                <p className="mt-2 px-1 text-[13px] font-semibold text-[#593D46]">
                  {course.posterCaption}
                </p>
              </button>

              <div>
                <h4 className="font-sans text-[16.5px] font-bold text-[#3B232B]">
                  Lộ trình chương học trọng tâm
                </h4>
                <ul className="mt-2.5 space-y-2">
                  {course.syllabusChapters.map((chap) => (
                    <li
                      key={chap}
                      className="rounded-xl border border-[rgba(200,159,101,0.3)] bg-[#FAF3E3]/55 px-4 py-2.5 text-[14.5px] leading-relaxed font-medium text-[#3B232B]"
                    >
                      <span className="mr-2 font-bold text-[#A88049]">✦</span>
                      {chap}
                    </li>
                  ))}
                </ul>
              </div>

              <div>
                <h4 className="font-sans text-[16.5px] font-bold text-[#3B232B]">
                  Quyền lợi học viên trong lớp
                </h4>
                <ul className="mt-2.5 space-y-2">
                  {course.magicPerks.map((perk) => (
                    <li
                      key={perk}
                      className="flex items-start gap-2.5 text-[14.5px] leading-relaxed font-medium text-[#593D46]"
                    >
                      <span
                        aria-hidden="true"
                        className="mt-1 text-[11px] text-[#BE4B66]"
                      >
                        ✦
                      </span>
                      <span>{perk}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="border-t border-[rgba(190,75,102,0.15)] pt-5">
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onOpenLetter(course.roomTitle);
                  }}
                  className="btn-shimmer inline-flex w-full cursor-pointer items-center justify-center gap-2.5 rounded-2xl bg-[#BE4B66] px-6 py-3.5 text-[15.5px] font-bold text-[#FFFDFB] shadow-[0_12px_28px_-10px_rgba(190,75,102,0.5)] transition-colors hover:bg-[#A63A54]"
                >
                  <MessageCircle
                    className="h-4.5 w-4.5 text-[#FAF3E3]"
                    aria-hidden="true"
                  />
                  <span>Nhắn tin cô tư vấn lớp này</span>
                </button>
              </div>
            </div>
          </motion.div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}

/* ==========================================
   3. ENCHANTED SCROLL EXAM READER MODAL
   ========================================== */

interface EnchantedScrollModalProps {
  scroll: EnchantedScrollExam | null;
  onClose: () => void;
}

export function EnchantedScrollModal({
  scroll,
  onClose,
}: EnchantedScrollModalProps) {
  const [downloaded, setDownloaded] = useState(false);

  useEffect(() => {
    setDownloaded(false);
  }, [scroll]);

  useEffect(() => {
    if (!scroll) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [scroll, onClose]);

  return (
    <AnimatePresence>
      {scroll ? (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-labelledby="scroll-modal-title"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="fixed inset-0 z-50 flex items-end justify-center bg-[#3B232B]/40 p-2.5 font-sans backdrop-blur-xs sm:items-center sm:p-4"
          onClick={(e) => {
            if (e.target === e.currentTarget) onClose();
          }}
        >
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 14, scale: 0.97 }}
            transition={{ duration: 0.35, ease: EDITORIAL_EASE }}
            className="editorial-card relative max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-[22px] bg-[#FFFDFB] sm:rounded-[24px]"
          >
            <div className="flex items-start justify-between gap-2 border-b border-[rgba(200,159,101,0.28)] bg-[#FAF3E3]/80 px-4 py-3.5 sm:px-6 sm:py-4">
              <div className="flex items-start gap-2.5 sm:gap-3">
                <span className="mt-0.5 flex h-9 min-w-9 shrink-0 items-center justify-center rounded-full border border-[rgba(190,75,102,0.3)] bg-[#FFFDFB] px-2 font-sans text-[12px] font-bold text-[#A63A54] sm:h-10 sm:min-w-10 sm:text-[12.5px]">
                  {scroll.sealSymbol}
                </span>
                <div>
                  <p className="text-[12px] font-bold text-[#A63A54] sm:text-[13px]">
                    {scroll.code} · {scroll.gradeLabel} · {scroll.categoryLabel}
                  </p>
                  <h3
                    id="scroll-modal-title"
                    className="mt-0.5 font-sans text-[17px] leading-snug font-bold tracking-normal text-[#3B232B] sm:text-[19px]"
                  >
                    {scroll.title}
                  </h3>
                </div>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Đóng xem trước đề"
                className="cursor-pointer rounded-full p-1.5 text-[#593D46] transition-colors hover:bg-white/80 hover:text-[#BE4B66]"
              >
                <X className="h-4.5 w-4.5" />
              </button>
            </div>

            <div className="space-y-4 p-4 sm:p-6">
              <p className="text-[15px] leading-relaxed font-medium text-[#593D46]">
                {scroll.description}
              </p>

              <div className="grid grid-cols-3 gap-2 rounded-2xl border border-[rgba(190,75,102,0.16)] bg-[#FDF9F6] p-3.5 text-center">
                <div>
                  <p className="text-[12.5px] font-semibold text-[#593D46]">
                    Số câu hỏi
                  </p>
                  <p className="mt-0.5 text-[16.5px] font-bold text-[#3B232B]">
                    {scroll.questionCount} câu
                  </p>
                </div>
                <div className="border-x border-[rgba(190,75,102,0.16)]">
                  <p className="text-[12.5px] font-semibold text-[#593D46]">
                    Thời gian
                  </p>
                  <p className="mt-0.5 text-[16.5px] font-bold text-[#3B232B]">
                    {scroll.durationMin} phút
                  </p>
                </div>
                <div>
                  <p className="text-[12.5px] font-semibold text-[#593D46]">
                    Đáp án
                  </p>
                  <p className="mt-0.5 text-[16.5px] font-bold text-[#A63A54]">
                    Giải tay đủ
                  </p>
                </div>
              </div>

              <div className="rounded-2xl border border-[rgba(200,159,101,0.3)] bg-[#FAF3E3]/55 p-4 text-[14.5px] font-medium text-[#593D46]">
                <p className="flex items-center gap-1.5 text-[15px] font-bold text-[#3B232B]">
                  <FileText className="h-4 w-4 text-[#BE4B66]" aria-hidden="true" />
                  <span>Cấu trúc đề ({scroll.updatedLabel}):</span>
                </p>
                <ul className="mt-2 space-y-1">
                  <li>✦ Phần I: Trắc nghiệm nhiều phương án lựa chọn</li>
                  <li>✦ Phần II: Trắc nghiệm Đúng / Sai gắn tình huống thí nghiệm</li>
                  <li>✦ Phần III: Câu hỏi trả lời ngắn kèm hướng dẫn giải chi tiết</li>
                </ul>
              </div>

              {downloaded ? (
                <div className="flex items-center gap-2 rounded-xl border border-[rgba(200,159,101,0.45)] bg-[#FAF3E3] px-4 py-3 text-[14px] font-semibold text-[#3B232B]">
                  <CheckCircle2
                    className="h-4 w-4 shrink-0 text-[#8C6530]"
                    aria-hidden="true"
                  />
                  <span>
                    Bộ đề này chưa đính kèm file PDF. Cô Thảo có thể tải PDF lên trực tiếp trong trang Quản trị (/admin → Kho đề PDF).
                  </span>
                </div>
              ) : null}

              <div className="flex flex-col gap-2.5 sm:flex-row">
                {scroll.pdfUrl &&
                scroll.pdfUrl !== "#" &&
                scroll.pdfUrl !== "/tai-lieu" ? (
                  <a
                    href={scroll.pdfUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    download
                    onClick={() => {
                      void apiFetch(
                        `/api/public/exams/${encodeURIComponent(scroll.id)}/download`,
                        { method: "POST" },
                      ).catch(() => null);
                    }}
                    className="btn-shimmer inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-[#BE4B66] px-5 py-2.5 text-[14.5px] font-bold text-[#FFFDFB] transition-colors hover:bg-[#A63A54]"
                  >
                    <Download className="h-4 w-4 text-[#FAF3E3]" aria-hidden="true" />
                    <span>Tải PDF đề &amp; đáp án</span>
                  </a>
                ) : (
                  <button
                    type="button"
                    onClick={() => setDownloaded(true)}
                    className="btn-shimmer inline-flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#BE4B66] px-5 py-2.5 text-[14.5px] font-bold text-[#FFFDFB] transition-colors hover:bg-[#A63A54]"
                  >
                    <Download className="h-4 w-4 text-[#FAF3E3]" aria-hidden="true" />
                    <span>Tải PDF đề &amp; đáp án</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={onClose}
                  className="cursor-pointer rounded-xl border border-[rgba(190,75,102,0.22)] bg-[#FDF9F6] px-5 py-2.5 text-[14.5px] font-bold text-[#593D46] transition-colors hover:bg-[#FCEEF2]"
                >
                  Đóng lại
                </button>
              </div>
            </div>
          </motion.div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}

/* ==========================================
   4. POSTER LIGHTBOX MODAL (Zoom Lịch Học)
   ========================================== */

interface PosterLightboxModalProps {
  poster: { src: string; alt: string; title: string } | null;
  onClose: () => void;
}

export function PosterLightboxModal({
  poster,
  onClose,
}: PosterLightboxModalProps) {
  useEffect(() => {
    if (!poster) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [poster, onClose]);

  return (
    <AnimatePresence>
      {poster ? (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label={poster.title}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="fixed inset-0 z-[65] flex items-center justify-center bg-[#3B232B]/70 p-4 font-sans backdrop-blur-sm"
          onClick={(e) => {
            if (e.target === e.currentTarget) onClose();
          }}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.94 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            transition={{ duration: 0.3, ease: EDITORIAL_EASE }}
            className="relative flex max-h-[92vh] w-full max-w-4xl flex-col overflow-hidden rounded-[24px] border border-[rgba(255,253,251,0.3)] bg-[#FFFDFB] shadow-2xl"
          >
            <div className="flex items-center justify-between gap-4 border-b border-[rgba(190,75,102,0.16)] bg-[#FCEEF2]/85 px-5 py-3.5">
              <p className="truncate font-sans text-[15.5px] font-bold text-[#3B232B]">
                {poster.title}
              </p>
              <button
                type="button"
                onClick={onClose}
                aria-label="Đóng ảnh phóng to"
                className="cursor-pointer rounded-full bg-white/80 p-1.5 text-[#3B232B] transition-colors hover:bg-[#BE4B66] hover:text-[#FFFDFB]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="overflow-auto bg-[#FDF9F6] p-3 sm:p-5">
              <Image
                src={poster.src}
                alt={poster.alt}
                width={1600}
                height={1200}
                className="mx-auto h-auto max-h-[78vh] w-auto rounded-xl object-contain"
              />
            </div>
          </motion.div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
