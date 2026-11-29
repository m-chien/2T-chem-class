"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowDown,
  ArrowUp,
  CalendarClock,
  CheckCircle2,
  ClipboardCheck,
  Copy,
  ExternalLink,
  Eye,
  EyeOff,
  FileHeart,
  GripVertical,
  ImagePlus,
  MessageCircle,
  Pencil,
  Plus,
  Save,
  Search,
  Send,
  Sparkles,
  Trash2,
  UserPlus,
  Wand2,
  X,
} from "lucide-react";
import { apiFetch, uploadAdminMedia } from "@/lib/api";
import type { GradeFilter } from "@/data/storybook-data";
import { AdminBulkImportQuizModal } from "@/components/lms/AdminScaleTabs";
import { ChemText } from "@/components/quiz/ChemText";

/* =========================================================
   SHARED TYPES FOR ADMIN EXTRA TABS
   ========================================================= */

export type LeadStatusType =
  | "NEW"
  | "CONTACTED"
  | "TRIAL_ATTENDED"
  | "ENROLLED"
  | "ARCHIVED";

export interface AdminLeadItem {
  id: string;
  studentName: string;
  phoneOrZalo: string;
  courseInterest?: string | null;
  note?: string | null;
  adminNote?: string | null;
  status: LeadStatusType;
  createdAt: string;
}

export interface AdminLessonQuestionItem {
  id: string;
  videoTimestamp?: string | null;
  content: string;
  imageUrl?: string | null;
  teacherReply?: string | null;
  replyImageUrl?: string | null;
  repliedBy?: string | null;
  repliedAt?: string | null;
  createdAt: string;
  user: {
    id: string;
    fullName: string;
    username: string;
    gradeLabel?: string | null;
  };
  lesson: {
    id: string;
    title: string;
    chapter: {
      title: string;
      course: { title: string; slug: string };
    };
  };
}

export interface AdminQuizItem {
  id: string;
  slug: string;
  title: string;
  description?: string | null;
  grade: Exclude<GradeFilter, "ALL">;
  durationMin: number;
  isPublic: boolean;
  isPublished?: boolean;
  _count?: { attempts: number };
  questions: Array<{
    id: string;
    part: "PART_1_MCQ" | "PART_2_TRUE_FALSE" | "PART_3_SHORT_ANSWER";
    sortOrder: number;
    prompt: string;
    imageUrl?: string | null;
    optionsJson?: unknown;
    correctAnswer?: string | null;
    explanation?: string | null;
    explanationImageUrl?: string | null;
    points: number;
  }>;
}

export interface StudentEnrollmentExpiry {
  id?: string;
  courseId?: string;
  courseSlug: string;
  courseTitle: string;
  expiresAt?: string | null;
}

export interface StudentParentReportSummary {
  id: string;
  shareToken: string;
  monthLabel: string;
  createdAt: string;
}

const LEAD_STATUS_META: Record<
  LeadStatusType,
  { label: string; badgeClass: string }
> = {
  NEW: { label: "Mới nhắn", badgeClass: "bg-rose-100 text-[#A63A54]" },
  CONTACTED: { label: "Đã tư vấn", badgeClass: "bg-[#FAF3E3] text-[#7C5725]" },
  TRIAL_ATTENDED: {
    label: "Đã học thử",
    badgeClass: "bg-sky-50 text-sky-700",
  },
  ENROLLED: {
    label: "Đã đăng ký",
    badgeClass: "bg-emerald-50 text-emerald-700",
  },
  ARCHIVED: {
    label: "Lưu trữ",
    badgeClass: "bg-slate-100 text-slate-600",
  },
};

function fmtDateShort(iso?: string | null) {
  if (!iso) return "";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  return `${String(d.getDate()).padStart(2, "0")}/${String(d.getMonth() + 1).padStart(2, "0")}/${d.getFullYear()}`;
}

/* =========================================================
   1. LEADS MANAGEMENT TAB (KHÁCH NHẮN TƯ VẤN)
   ========================================================= */

export function AdminLeadsTab({
  leads,
  backendConnected,
  onChangeLeads,
  onConvertLeadToStudent,
  showToast,
}: {
  leads: AdminLeadItem[];
  backendConnected: boolean;
  onChangeLeads: (next: AdminLeadItem[]) => void;
  onConvertLeadToStudent: (lead: AdminLeadItem) => void;
  showToast: (msg: string) => void;
}) {
  const [filterStatus, setFilterStatus] = useState<"ALL" | LeadStatusType>(
    "ALL",
  );
  const [noteDrafts, setNoteDrafts] = useState<Record<string, string>>({});

  const visible =
    filterStatus === "ALL"
      ? leads
      : leads.filter((l) => l.status === filterStatus);

  async function updateLead(
    id: string,
    patch: { status?: LeadStatusType; adminNote?: string },
  ) {
    if (backendConnected) {
      try {
        const res = await apiFetch<{ lead: AdminLeadItem }>(
          `/api/admin/leads/${id}`,
          {
            method: "PATCH",
            body: JSON.stringify(patch),
          },
        );
        onChangeLeads(leads.map((l) => (l.id === id ? res.lead : l)));
        showToast("Đã cập nhật trạng thái khách tư vấn.");
        return;
      } catch (err) {
        showToast(err instanceof Error ? err.message : "Lỗi cập nhật lead.");
        return;
      }
    }
    onChangeLeads(leads.map((l) => (l.id === id ? { ...l, ...patch } : l)));
    showToast("Đã cập nhật trạng thái khách tư vấn.");
  }

  async function deleteLead(id: string) {
    if (backendConnected) {
      try {
        await apiFetch(`/api/admin/leads/${id}`, { method: "DELETE" });
      } catch (err) {
        showToast(err instanceof Error ? err.message : "Lỗi xóa khách tư vấn.");
        return;
      }
    }
    onChangeLeads(leads.filter((l) => l.id !== id));
    showToast("Đã xóa mục tư vấn.");
  }

  return (
    <section className="mt-6 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          {(["ALL", "NEW", "CONTACTED", "TRIAL_ATTENDED", "ENROLLED", "ARCHIVED"] as const).map(
            (st) => (
              <button
                key={st}
                type="button"
                onClick={() => setFilterStatus(st)}
                className={`cursor-pointer rounded-full px-3.5 py-1.5 text-[13px] font-bold transition-colors ${
                  filterStatus === st
                    ? "bg-[#3B232B] text-[#FFFDFB]"
                    : "border border-[rgba(190,75,102,0.2)] bg-[#FFFDFB] text-[#593D46] hover:bg-[#FCEEF2]"
                }`}
              >
                {st === "ALL"
                  ? `Tất cả (${leads.length})`
                  : `${LEAD_STATUS_META[st].label} (${leads.filter((l) => l.status === st).length})`}
              </button>
            ),
          )}
        </div>
        <p className="text-[13px] font-medium text-[#593D46]">
          Gợi ý: Thêm <code>TELEGRAM_BOT_TOKEN</code> &amp;{" "}
          <code>TELEGRAM_CHAT_ID</code> vào <code>BE/.env</code> để nhận báo tin tự động trên điện thoại.
        </p>
      </div>

      {visible.length === 0 ? (
        <div className="editorial-card rounded-2xl bg-[#FFFDFB] p-10 text-center">
          <p className="text-[16px] font-bold text-[#3B232B]">
            Chưa có tin nhắn tư vấn nào ở trạng thái này.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {visible.map((lead) => {
            const meta = LEAD_STATUS_META[lead.status] ?? LEAD_STATUS_META.NEW;
            const cleanDigits = lead.phoneOrZalo.replace(/\D/g, "");
            const noteVal =
              noteDrafts[lead.id] !== undefined
                ? noteDrafts[lead.id]
                : lead.adminNote || "";

            return (
              <article
                key={lead.id}
                className="editorial-card rounded-2xl bg-[#FFFDFB] p-5"
              >
                <div className="flex flex-col justify-between gap-4 border-b border-[rgba(190,75,102,0.12)] pb-4 md:flex-row md:items-center">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-[17.5px] font-bold text-[#3B232B]">
                        {lead.studentName}
                      </h3>
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[12px] font-bold ${meta.badgeClass}`}
                      >
                        {meta.label}
                      </span>
                      <span className="text-[12.5px] font-semibold text-[#8C5A68]">
                        {fmtDateShort(lead.createdAt)}
                      </span>
                    </div>
                    <p className="mt-1 text-[14px] font-medium text-[#593D46]">
                      SĐT / Zalo:{" "}
                      <strong className="font-mono text-[#A63A54]">
                        {lead.phoneOrZalo}
                      </strong>
                      {lead.courseInterest
                        ? ` · Quan tâm: ${lead.courseInterest}`
                        : ""}
                    </p>
                    {lead.note ? (
                      <p className="mt-2 rounded-xl bg-[#FCF9F7] px-3.5 py-2 text-[14px] font-medium text-[#3B232B]">
                        &ldquo;{lead.note}&rdquo;
                      </p>
                    ) : null}
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <select
                      aria-label="Trạng thái tư vấn"
                      value={lead.status}
                      onChange={(e) =>
                        void updateLead(lead.id, {
                          status: e.target.value as LeadStatusType,
                        })
                      }
                      className="rounded-xl border border-[rgba(190,75,102,0.25)] bg-[#FCF9F7] px-3 py-2 text-[13px] font-bold text-[#3B232B]"
                    >
                      {(Object.keys(LEAD_STATUS_META) as LeadStatusType[]).map(
                        (st) => (
                          <option key={st} value={st}>
                            {LEAD_STATUS_META[st].label}
                          </option>
                        ),
                      )}
                    </select>

                    {cleanDigits.length >= 9 ? (
                      <a
                        href={`https://zalo.me/${cleanDigits}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 rounded-xl border border-[rgba(200,159,101,0.55)] bg-[#FAF3E3] px-3 py-2 text-[13px] font-bold text-[#7C5725] hover:bg-[#F3E5C8]"
                      >
                        <MessageCircle className="h-3.5 w-3.5" />
                        <span>Nhắn Zalo</span>
                      </a>
                    ) : null}

                    <button
                      type="button"
                      onClick={() => onConvertLeadToStudent(lead)}
                      className="inline-flex cursor-pointer items-center gap-1 rounded-xl bg-[#BE4B66] px-3.5 py-2 text-[13px] font-bold text-[#FFFDFB] hover:bg-[#A63A54]"
                    >
                      <UserPlus className="h-3.5 w-3.5" />
                      <span>Cấp TK học sinh</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => void deleteLead(lead.id)}
                      className="cursor-pointer rounded-xl border border-rose-200 p-2 text-[#A63A54] hover:bg-rose-50"
                      aria-label="Xóa lead"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>

                <div className="mt-3 flex flex-col gap-2 sm:flex-row">
                  <input
                    type="text"
                    value={noteVal}
                    onChange={(e) =>
                      setNoteDrafts((prev) => ({
                        ...prev,
                        [lead.id]: e.target.value,
                      }))
                    }
                    placeholder="Ghi chú nội bộ của Cô (vd: Hẹn học thử tối T5 19h30...)"
                    className="flex-1 rounded-xl border border-[rgba(190,75,102,0.18)] bg-[#FCF9F7] px-3.5 py-2 text-[13.5px] font-medium text-[#3B232B]"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      void updateLead(lead.id, { adminNote: noteVal })
                    }
                    className="cursor-pointer rounded-xl border border-[rgba(190,75,102,0.24)] bg-[#FCEEF2] px-4 py-2 text-[13px] font-bold text-[#A63A54] hover:bg-[#BE4B66] hover:text-[#FFFDFB]"
                  >
                    Lưu ghi chú
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}

/* =========================================================
   2. LESSON Q&A INBOX TAB (HỎI ĐÁP BÀI TẬP DƯỚI VIDEO)
   ========================================================= */

export function AdminQuestionsTab({
  questions,
  backendConnected,
  onChangeQuestions,
  showToast,
}: {
  questions: AdminLessonQuestionItem[];
  backendConnected: boolean;
  onChangeQuestions: (next: AdminLessonQuestionItem[]) => void;
  showToast: (msg: string) => void;
}) {
  const [replyDrafts, setReplyDrafts] = useState<Record<string, string>>({});
  const [replyImages, setReplyImages] = useState<Record<string, string>>({});
  const [uploadingId, setUploadingId] = useState<string | null>(null);
  const [qaFilter, setQaFilter] = useState<"ALL" | "UNANSWERED" | "ANSWERED">(
    "ALL",
  );
  const [qaQuery, setQaQuery] = useState("");

  const unansweredCount = questions.filter((q) => !q.teacherReply).length;
  const answeredCount = questions.length - unansweredCount;
  const visibleQuestions = questions.filter((q) => {
    if (qaFilter === "UNANSWERED" && q.teacherReply) return false;
    if (qaFilter === "ANSWERED" && !q.teacherReply) return false;
    const term = qaQuery.trim().toLowerCase();
    if (!term) return true;
    return (
      q.content.toLowerCase().includes(term) ||
      q.user.fullName.toLowerCase().includes(term) ||
      q.user.username.toLowerCase().includes(term) ||
      q.lesson.title.toLowerCase().includes(term) ||
      q.lesson.chapter.course.title.toLowerCase().includes(term)
    );
  });

  async function handleUploadReplyImage(qId: string, file?: File) {
    if (!file) return;
    setUploadingId(qId);
    try {
      const up = await uploadAdminMedia(file);
      setReplyImages((prev) => ({ ...prev, [qId]: up.url }));
      showToast("Đã tải ảnh giải tay lên máy chủ!");
    } catch {
      showToast("Không thể tải ảnh giải tay.");
    } finally {
      setUploadingId(null);
    }
  }

  async function submitReply(q: AdminLessonQuestionItem) {
    const text = (replyDrafts[q.id] ?? q.teacherReply ?? "").trim();
    if (!text) {
      showToast("Vui lòng nhập nội dung trả lời cho học sinh.");
      return;
    }

    if (backendConnected) {
      try {
        const res = await apiFetch<{ question: AdminLessonQuestionItem }>(
          `/api/admin/questions/${q.id}/reply`,
          {
            method: "PATCH",
            body: JSON.stringify({
              teacherReply: text,
              replyImageUrl: replyImages[q.id] || q.replyImageUrl || undefined,
            }),
          },
        );
        onChangeQuestions(
          questions.map((item) => (item.id === q.id ? res.question : item)),
        );
        showToast(`Đã gửi giải đáp tới ${q.user.fullName}!`);
        return;
      } catch (err) {
        showToast(err instanceof Error ? err.message : "Lỗi gửi trả lời.");
        return;
      }
    }

    onChangeQuestions(
      questions.map((item) =>
        item.id === q.id
          ? {
              ...item,
              teacherReply: text,
              replyImageUrl: replyImages[q.id] || item.replyImageUrl,
              repliedBy: "Cô Huỳnh Thị Thu Thảo",
              repliedAt: new Date().toISOString(),
            }
          : item,
      ),
    );
    showToast(`Đã gửi giải đáp tới ${q.user.fullName}!`);
  }

  async function deleteQuestion(id: string) {
    if (backendConnected) {
      try {
        await apiFetch(`/api/admin/questions/${id}`, { method: "DELETE" });
      } catch (err) {
        showToast(err instanceof Error ? err.message : "Lỗi xóa câu hỏi.");
        return;
      }
    }
    onChangeQuestions(questions.filter((q) => q.id !== id));
    showToast("Đã xóa câu hỏi.");
  }

  return (
    <section className="mt-6 space-y-4">
      {/* Filter & Search Bar for Q&A Inbox */}
      <div className="flex flex-col justify-between gap-3 md:flex-row md:items-center">
        <div className="flex flex-wrap gap-2">
          {(
            [
              { id: "ALL", label: `Tất cả (${questions.length})` },
              { id: "UNANSWERED", label: `Chưa trả lời (${unansweredCount})` },
              { id: "ANSWERED", label: `Đã trả lời (${answeredCount})` },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setQaFilter(tab.id)}
              className={`cursor-pointer rounded-full px-3.5 py-1.5 text-[13px] font-bold transition-colors ${
                qaFilter === tab.id
                  ? "bg-[#3B232B] text-[#FFFDFB]"
                  : "border border-[rgba(190,75,102,0.2)] bg-[#FFFDFB] text-[#593D46] hover:bg-[#FCEEF2]"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="relative w-full md:w-72">
          <Search
            className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#A63A54]"
            aria-hidden="true"
          />
          <input
            type="search"
            value={qaQuery}
            onChange={(e) => setQaQuery(e.target.value)}
            placeholder="Tìm theo tên HS, bài học, nội dung..."
            className="w-full rounded-full border border-[rgba(190,75,102,0.22)] bg-[#FFFDFB] py-2 pr-4 pl-10 text-[13.5px] font-medium text-[#3B232B] placeholder:text-[#8C5A68]"
          />
        </div>
      </div>

      {visibleQuestions.length === 0 ? (
        <div className="editorial-card rounded-2xl bg-[#FFFDFB] p-10 text-center">
          <p className="text-[16px] font-bold text-[#3B232B]">
            {questions.length === 0
              ? "Chưa có câu hỏi bài tập nào từ học sinh."
              : "Không tìm thấy câu hỏi nào khớp bộ lọc hiện tại."}
          </p>
        </div>
      ) : (
        visibleQuestions.map((q) => {
          const isAnswered = Boolean(q.teacherReply);
          const draft =
            replyDrafts[q.id] !== undefined
              ? replyDrafts[q.id]
              : q.teacherReply || "";
          const replyImg = replyImages[q.id] ?? q.replyImageUrl ?? "";

          return (
            <article
              key={q.id}
              className="editorial-card rounded-2xl bg-[#FFFDFB] p-5"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[12px] font-bold ${
                        isAnswered
                          ? "bg-emerald-50 text-emerald-700"
                          : "bg-rose-100 text-[#A63A54]"
                      }`}
                    >
                      {isAnswered ? "✓ Đã trả lời" : "Chờ Cô giải đáp"}
                    </span>
                    <span className="text-[14px] font-bold text-[#3B232B]">
                      {q.user.fullName}
                    </span>
                    <span className="text-[12.5px] font-medium text-[#593D46]">
                      · {q.lesson.chapter.course.title} → {q.lesson.title}
                      {q.videoTimestamp ? ` (Phút ${q.videoTimestamp})` : ""}
                    </span>
                  </div>
                  <p className="mt-2.5 text-[15px] leading-relaxed font-medium text-[#3B232B]">
                    {q.content}
                  </p>
                  {q.imageUrl ? (
                    <a
                      href={q.imageUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-2.5 inline-block overflow-hidden rounded-xl border border-[rgba(190,75,102,0.2)]"
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={q.imageUrl}
                        alt="Ảnh bài tập học sinh gửi"
                        className="max-h-52 w-auto object-contain"
                      />
                    </a>
                  ) : null}
                </div>

                <button
                  type="button"
                  onClick={() => void deleteQuestion(q.id)}
                  className="cursor-pointer rounded-lg border border-rose-200 p-2 text-[#A63A54] hover:bg-rose-50"
                  aria-label="Xóa câu hỏi"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>

              <div className="mt-4 space-y-2.5 border-t border-[rgba(190,75,102,0.12)] pt-4">
                <textarea
                  rows={2}
                  value={draft}
                  onChange={(e) =>
                    setReplyDrafts((prev) => ({
                      ...prev,
                      [q.id]: e.target.value,
                    }))
                  }
                  placeholder="Nhập câu trả lời giải thích chi tiết của Cô Thảo..."
                  className="w-full rounded-xl border border-[rgba(190,75,102,0.22)] bg-[#FCF9F7] p-3 text-[14px] font-medium text-[#3B232B]"
                />
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-[rgba(200,159,101,0.5)] bg-[#FAF3E3] px-3 py-1.5 text-[12.5px] font-bold text-[#7C5725] hover:bg-[#F3E5C8]">
                      <ImagePlus className="h-3.5 w-3.5" />
                      <span>
                        {uploadingId === q.id
                          ? "Đang tải ảnh..."
                          : replyImg
                            ? "Đổi ảnh giải tay"
                            : "Đính kèm ảnh giải tay"}
                      </span>
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) => {
                          void handleUploadReplyImage(q.id, e.target.files?.[0]);
                          e.target.value = "";
                        }}
                      />
                    </label>
                    {replyImg ? (
                      <a
                        href={replyImg}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-[12.5px] font-bold text-emerald-700 hover:underline"
                      >
                        ✓ Đã gắn ảnh giải tay
                      </a>
                    ) : null}
                  </div>

                  <button
                    type="button"
                    onClick={() => void submitReply(q)}
                    className="btn-shimmer inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-[#BE4B66] px-4 py-2 text-[13.5px] font-bold text-[#FFFDFB] hover:bg-[#A63A54]"
                  >
                    <Send className="h-3.5 w-3.5" />
                    <span>{isAnswered ? "Cập nhật trả lời" : "Gửi giải đáp"}</span>
                  </button>
                </div>
              </div>
            </article>
          );
        })
      )}
    </section>
  );
}

/* =========================================================
   3. PRACTICE QUIZZES 3-PART MANAGER TAB
   ========================================================= */

export function AdminQuizzesTab({
  quizzes,
  backendConnected,
  onChangeQuizzes,
  showToast,
}: {
  quizzes: AdminQuizItem[];
  backendConnected: boolean;
  onChangeQuizzes: (next: AdminQuizItem[]) => void;
  showToast: (msg: string) => void;
}) {
  const [selectedQuizId, setSelectedQuizId] = useState<string>(
    quizzes[0]?.id || "",
  );
  const activeQuiz =
    quizzes.find((q) => q.id === selectedQuizId) ?? quizzes[0] ?? null;

  // Create Quiz form
  const [quizTitle, setQuizTitle] = useState("");
  const [quizGrade, setQuizGrade] =
    useState<Exclude<GradeFilter, "ALL">>("GRADE_12");
  const [quizDuration, setQuizDuration] = useState(20);

  // Add / Edit Question form
  const [editingQuestionId, setEditingQuestionId] = useState<string | null>(
    null,
  );
  const [qPart, setQPart] = useState<
    "PART_1_MCQ" | "PART_2_TRUE_FALSE" | "PART_3_SHORT_ANSWER"
  >("PART_1_MCQ");
  const [qPrompt, setQPrompt] = useState("");
  const [qImageUrl, setQImageUrl] = useState("");
  const [qExplanation, setQExplanation] = useState("");
  const [qExplanationImageUrl, setQExplanationImageUrl] = useState("");
  const [uploadingField, setUploadingField] = useState<
    "prompt" | "explanation" | null
  >(null);
  const [qPoints, setQPoints] = useState(1);
  const [dragQuestionId, setDragQuestionId] = useState<string | null>(null);

  // Part 1 fields
  const [optA, setOptA] = useState("");
  const [optB, setOptB] = useState("");
  const [optC, setOptC] = useState("");
  const [optD, setOptD] = useState("");
  const [correctMcq, setCorrectMcq] = useState("A");

  // Part 2 fields (4 Đúng/Sai statements)
  const [tfItems, setTfItems] = useState([
    { key: "a", text: "", isTrue: true },
    { key: "b", text: "", isTrue: true },
    { key: "c", text: "", isTrue: false },
    { key: "d", text: "", isTrue: true },
  ]);

  // Part 3 field
  const [shortAnswer, setShortAnswer] = useState("");
  const [bulkImportOpen, setBulkImportOpen] = useState(false);
  const [bulkImportMode, setBulkImportMode] = useState<"CREATE_NEW" | "APPEND">(
    "CREATE_NEW",
  );

  // 60+ Quiz Scale & Lifecycle states
  const [quizSearch, setQuizSearch] = useState("");
  const [quizGradeFilter, setQuizGradeFilter] = useState<GradeFilter>("ALL");
  const [editingQuizId, setEditingQuizId] = useState<string | null>(null);
  const [editQuizTitle, setEditQuizTitle] = useState("");
  const [editQuizGrade, setEditQuizGrade] =
    useState<Exclude<GradeFilter, "ALL">>("GRADE_12");
  const [editQuizDuration, setEditQuizDuration] = useState(45);
  const [editQuizDesc, setEditQuizDesc] = useState("");
  const [savingQuizMeta, setSavingQuizMeta] = useState(false);
  const [busyQuizId, setBusyQuizId] = useState<string | null>(null);

  const filteredQuizzes = quizzes.filter((qz) => {
    if (quizGradeFilter !== "ALL" && qz.grade !== quizGradeFilter) return false;
    const term = quizSearch.trim().toLowerCase();
    if (!term) return true;
    return (
      qz.title.toLowerCase().includes(term) ||
      (qz.description || "").toLowerCase().includes(term)
    );
  });

  function startEditQuizMeta(qz: AdminQuizItem) {
    setEditingQuizId(qz.id);
    setEditQuizTitle(qz.title);
    setEditQuizGrade(qz.grade);
    setEditQuizDuration(qz.durationMin);
    setEditQuizDesc(qz.description || "");
  }

  async function handleSaveQuizMeta(e: React.FormEvent) {
    e.preventDefault();
    if (!editingQuizId || !editQuizTitle.trim()) return;
    setSavingQuizMeta(true);
    try {
      if (backendConnected) {
        const res = await apiFetch<{ quiz: AdminQuizItem }>(
          `/api/admin/quizzes/${editingQuizId}`,
          {
            method: "PATCH",
            body: JSON.stringify({
              title: editQuizTitle.trim(),
              grade: editQuizGrade,
              durationMin: Number(editQuizDuration) || 45,
              description: editQuizDesc.trim(),
            }),
          },
        );
        onChangeQuizzes(
          quizzes.map((q) => (q.id === editingQuizId ? res.quiz : q)),
        );
      } else {
        onChangeQuizzes(
          quizzes.map((q) =>
            q.id === editingQuizId
              ? {
                  ...q,
                  title: editQuizTitle.trim(),
                  grade: editQuizGrade,
                  durationMin: Number(editQuizDuration) || 45,
                  description: editQuizDesc.trim(),
                }
              : q,
          ),
        );
      }
      setEditingQuizId(null);
      showToast("Đã lưu thông tin bộ đề!");
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Lỗi cập nhật bộ đề.");
    } finally {
      setSavingQuizMeta(false);
    }
  }

  async function handleToggleQuizPublished(qz: AdminQuizItem) {
    const nextPublished = qz.isPublished === false ? true : false;
    setBusyQuizId(qz.id);
    try {
      if (backendConnected) {
        const res = await apiFetch<{ quiz: AdminQuizItem }>(
          `/api/admin/quizzes/${qz.id}`,
          {
            method: "PATCH",
            body: JSON.stringify({ isPublished: nextPublished }),
          },
        );
        onChangeQuizzes(quizzes.map((q) => (q.id === qz.id ? res.quiz : q)));
      } else {
        onChangeQuizzes(
          quizzes.map((q) =>
            q.id === qz.id ? { ...q, isPublished: nextPublished } : q,
          ),
        );
      }
      showToast(
        nextPublished
          ? `Đã hiện lại đề "${qz.title}" cho học sinh.`
          : `Đã ẩn (lưu trữ) đề "${qz.title}" — học sinh sẽ không thấy nhưng điểm cũ vẫn giữ nguyên.`,
      );
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Lỗi đổi trạng thái đề.");
    } finally {
      setBusyQuizId(null);
    }
  }

  async function handleCloneQuiz(qz: AdminQuizItem) {
    setBusyQuizId(qz.id);
    try {
      if (backendConnected) {
        const res = await apiFetch<{ quiz: AdminQuizItem }>(
          `/api/admin/quizzes/${qz.id}/clone`,
          { method: "POST" },
        );
        onChangeQuizzes([res.quiz, ...quizzes]);
        setSelectedQuizId(res.quiz.id);
        showToast(
          `Đã nhân bản đề "${qz.title}" (đang ở chế độ Ẩn để Cô chỉnh sửa cho năm học mới)!`,
        );
      }
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Lỗi nhân bản bộ đề.");
    } finally {
      setBusyQuizId(null);
    }
  }

  function resetQuestionForm() {
    setEditingQuestionId(null);
    setQPrompt("");
    setQImageUrl("");
    setQExplanation("");
    setQExplanationImageUrl("");
    setOptA("");
    setOptB("");
    setOptC("");
    setOptD("");
    setCorrectMcq("A");
    setShortAnswer("");
    setTfItems([
      { key: "a", text: "", isTrue: true },
      { key: "b", text: "", isTrue: true },
      { key: "c", text: "", isTrue: false },
      { key: "d", text: "", isTrue: true },
    ]);
  }

  function startEditQuestion(q: AdminQuizItem["questions"][number]) {
    setEditingQuestionId(q.id);
    setQPart(q.part);
    setQPrompt(q.prompt || "");
    setQImageUrl(q.imageUrl || "");
    setQExplanation(q.explanation || "");
    setQExplanationImageUrl(q.explanationImageUrl || "");
    setQPoints(q.points || 1);

    if (q.part === "PART_1_MCQ") {
      const opts = Array.isArray(q.optionsJson)
        ? (q.optionsJson as Array<{ key?: string; text?: string }>)
        : [];
      setOptA(opts.find((o) => o.key === "A")?.text || opts[0]?.text || "");
      setOptB(opts.find((o) => o.key === "B")?.text || opts[1]?.text || "");
      setOptC(opts.find((o) => o.key === "C")?.text || opts[2]?.text || "");
      setOptD(opts.find((o) => o.key === "D")?.text || opts[3]?.text || "");
      setCorrectMcq((q.correctAnswer || "A").toUpperCase());
    } else if (q.part === "PART_2_TRUE_FALSE") {
      const opts = Array.isArray(q.optionsJson)
        ? (q.optionsJson as Array<{ key?: string; text?: string; isTrue?: boolean }>)
        : [];
      setTfItems(
        ["a", "b", "c", "d"].map((k, idx) => {
          const found = opts.find((o) => o.key === k) || opts[idx];
          return {
            key: k,
            text: found?.text || "",
            isTrue: found ? Boolean(found.isTrue) : idx !== 2,
          };
        }),
      );
    } else {
      setShortAnswer(q.correctAnswer || "");
    }
    const formEl = document.getElementById("admin-quiz-question-form");
    if (formEl) formEl.scrollIntoView({ behavior: "smooth", block: "center" });
  }

  async function handleUploadQuizImage(
    target: "prompt" | "explanation",
    file?: File,
  ) {
    if (!file) return;
    setUploadingField(target);
    try {
      const up = await uploadAdminMedia(file);
      if (target === "prompt") setQImageUrl(up.url);
      else setQExplanationImageUrl(up.url);
      showToast("Đã tải ảnh minh họa lên máy chủ!");
    } catch {
      showToast("Không thể tải ảnh lúc này.");
    } finally {
      setUploadingField(null);
    }
  }

  async function persistQuestionOrder(
    quizId: string,
    nextQuestions: AdminQuizItem["questions"],
  ) {
    onChangeQuizzes(
      quizzes.map((qz) =>
        qz.id === quizId
          ? {
              ...qz,
              questions: nextQuestions.map((q, idx) => ({
                ...q,
                sortOrder: idx + 1,
              })),
            }
          : qz,
      ),
    );
    if (backendConnected) {
      try {
        await apiFetch(`/api/admin/quizzes/${quizId}/questions/reorder`, {
          method: "PATCH",
          body: JSON.stringify({ orderedIds: nextQuestions.map((q) => q.id) }),
        });
        showToast("Đã lưu thứ tự câu hỏi mới!");
      } catch {
        showToast("Lỗi lưu thứ tự câu hỏi.");
      }
    }
  }

  function handleDropQuestion(targetId: string) {
    if (!activeQuiz || !dragQuestionId || dragQuestionId === targetId) return;
    const list = [...activeQuiz.questions];
    const fromIdx = list.findIndex((q) => q.id === dragQuestionId);
    const toIdx = list.findIndex((q) => q.id === targetId);
    if (fromIdx < 0 || toIdx < 0) return;
    const [moved] = list.splice(fromIdx, 1);
    list.splice(toIdx, 0, moved);
    setDragQuestionId(null);
    void persistQuestionOrder(activeQuiz.id, list);
  }

  function moveQuestionByOffset(questionId: string, delta: -1 | 1) {
    if (!activeQuiz) return;
    const list = [...activeQuiz.questions];
    const idx = list.findIndex((q) => q.id === questionId);
    const targetIdx = idx + delta;
    if (idx < 0 || targetIdx < 0 || targetIdx >= list.length) return;
    const [moved] = list.splice(idx, 1);
    list.splice(targetIdx, 0, moved);
    void persistQuestionOrder(activeQuiz.id, list);
  }

  async function handleCreateQuiz(e: React.FormEvent) {
    e.preventDefault();
    if (!quizTitle.trim()) return;

    if (backendConnected) {
      try {
        const res = await apiFetch<{ quiz: AdminQuizItem }>(
          "/api/admin/quizzes",
          {
            method: "POST",
            body: JSON.stringify({
              title: quizTitle.trim(),
              grade: quizGrade,
              durationMin: Number(quizDuration) || 20,
              isPublic: true,
            }),
          },
        );
        onChangeQuizzes([res.quiz, ...quizzes]);
        setSelectedQuizId(res.quiz.id);
        setQuizTitle("");
        showToast("Đã tạo đề luyện 3 phần mới!");
        return;
      } catch (err) {
        showToast(err instanceof Error ? err.message : "Lỗi tạo đề luyện.");
        return;
      }
    }
  }

  async function handleDeleteQuiz(id: string) {
    if (backendConnected) {
      try {
        await apiFetch(`/api/admin/quizzes/${id}`, { method: "DELETE" });
      } catch (err) {
        showToast(err instanceof Error ? err.message : "Lỗi xóa đề luyện.");
        return;
      }
    }
    const next = quizzes.filter((q) => q.id !== id);
    onChangeQuizzes(next);
    if (selectedQuizId === id) setSelectedQuizId(next[0]?.id || "");
    showToast("Đã xóa đề luyện.");
  }

  async function handleAddQuestion(e: React.FormEvent) {
    e.preventDefault();
    if (!activeQuiz || !qPrompt.trim()) return;

    let optionsJson: unknown = undefined;
    let correctAnswer: string | undefined = undefined;

    if (qPart === "PART_1_MCQ") {
      optionsJson = [
        { key: "A", text: optA.trim() || "Phương án A" },
        { key: "B", text: optB.trim() || "Phương án B" },
        { key: "C", text: optC.trim() || "Phương án C" },
        { key: "D", text: optD.trim() || "Phương án D" },
      ];
      correctAnswer = correctMcq;
    } else if (qPart === "PART_2_TRUE_FALSE") {
      optionsJson = tfItems.map((it) => ({
        key: it.key,
        text: it.text.trim() || `Nhận định ${it.key}`,
        isTrue: it.isTrue,
      }));
    } else {
      correctAnswer = shortAnswer.trim();
    }

    if (backendConnected) {
      try {
        const payload = {
          part: qPart,
          prompt: qPrompt.trim(),
          imageUrl: qImageUrl.trim(),
          optionsJson,
          correctAnswer,
          explanation: qExplanation.trim(),
          explanationImageUrl: qExplanationImageUrl.trim(),
          points: Number(qPoints) || 1,
        };

        if (editingQuestionId) {
          const res = await apiFetch<{
            question: AdminQuizItem["questions"][number];
          }>(`/api/admin/quiz-questions/${editingQuestionId}`, {
            method: "PATCH",
            body: JSON.stringify(payload),
          });
          onChangeQuizzes(
            quizzes.map((qz) =>
              qz.id === activeQuiz.id
                ? {
                    ...qz,
                    questions: qz.questions.map((item) =>
                      item.id === editingQuestionId ? res.question : item,
                    ),
                  }
                : qz,
            ),
          );
          resetQuestionForm();
          showToast("Đã lưu cập nhật câu hỏi!");
          return;
        }

        const res = await apiFetch<{
          question: AdminQuizItem["questions"][number];
        }>(`/api/admin/quizzes/${activeQuiz.id}/questions`, {
          method: "POST",
          body: JSON.stringify({
            ...payload,
            imageUrl: qImageUrl.trim() || undefined,
            explanation: qExplanation.trim() || undefined,
            explanationImageUrl: qExplanationImageUrl.trim() || undefined,
          }),
        });
        onChangeQuizzes(
          quizzes.map((qz) =>
            qz.id === activeQuiz.id
              ? { ...qz, questions: [...qz.questions, res.question] }
              : qz,
          ),
        );
        resetQuestionForm();
        showToast("Đã thêm câu hỏi vào đề luyện!");
      } catch (err) {
        showToast(err instanceof Error ? err.message : "Lỗi lưu câu hỏi.");
      }
    }
  }

  async function handleDeleteQuestion(quizId: string, questionId: string) {
    if (backendConnected) {
      try {
        await apiFetch(`/api/admin/quiz-questions/${questionId}`, {
          method: "DELETE",
        });
      } catch (err) {
        showToast(err instanceof Error ? err.message : "Lỗi xóa câu hỏi.");
        return;
      }
    }
    onChangeQuizzes(
      quizzes.map((qz) =>
        qz.id === quizId
          ? {
              ...qz,
              questions: qz.questions.filter((x) => x.id !== questionId),
            }
          : qz,
      ),
    );
    showToast("Đã xóa câu hỏi.");
  }

  return (
    <section className="mt-6 grid grid-cols-1 items-start gap-7 lg:grid-cols-12">
      {/* LEFT: Create Quiz & List */}
      <div className="space-y-5 lg:col-span-5">
        {/* Prominent 1-Minute Smart PDF/Word Paste Card */}
        <div className="editorial-card rounded-2xl border border-[rgba(200,159,101,0.5)] bg-gradient-to-br from-[#FAF3E3]/85 via-[#FFFDFB] to-[#FDF2F5]/70 p-5">
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#BE4B66] text-white shadow-xs">
              <Wand2 className="h-5 w-5" />
            </div>
            <div className="min-w-0 flex-1">
              <h2 className="font-sans text-[16.5px] font-bold text-[#3B232B]">
                Dán đề từ PDF / Word (Tạo nhanh 1 phút)
              </h2>
              <p className="mt-0.5 text-[12.5px] leading-relaxed font-medium text-[#593D46]">
                Mở file PDF → <kbd className="rounded bg-white px-1 font-mono text-[11px] font-bold">Ctrl+A</kbd> →{" "}
                <kbd className="rounded bg-white px-1 font-mono text-[11px] font-bold">Ctrl+C</kbd> → dán thẳng. Tự tách 3 phần, tự nhận tên đề &amp; điền Key hàng loạt!
              </p>
              <button
                type="button"
                onClick={() => {
                  setBulkImportMode("CREATE_NEW");
                  setBulkImportOpen(true);
                }}
                className="btn-shimmer mt-3 inline-flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-xl bg-[#3B232B] px-4 py-2.5 text-[13.5px] font-bold text-[#FFFDFB] hover:bg-[#593D46]"
              >
                <Sparkles className="h-4 w-4 text-[#F3D79B]" />
                <span>Dán đề PDF / Word tạo đề mới ngay</span>
              </button>
            </div>
          </div>
        </div>

        <form
          onSubmit={handleCreateQuiz}
          className="editorial-card space-y-3.5 rounded-2xl bg-[#FFFDFB] p-5"
        >
          <h2 className="flex items-center gap-2 font-sans text-[16px] font-bold text-[#3B232B]">
            <ClipboardCheck className="h-4.5 w-4.5 text-[#BE4B66]" />
            <span>Hoặc tạo khung đề trống thủ công</span>
          </h2>
          <input
            type="text"
            required
            value={quizTitle}
            onChange={(e) => setQuizTitle(e.target.value)}
            placeholder="Ví dụ: Đề luyện Hóa 12 – Carbohydrate (Đề số 2)"
            className="w-full rounded-xl border border-[rgba(190,75,102,0.22)] bg-[#FCF9F7] px-3.5 py-2.5 text-[14px] font-medium text-[#3B232B]"
          />
          <div className="grid grid-cols-2 gap-3">
            <select
              value={quizGrade}
              onChange={(e) =>
                setQuizGrade(e.target.value as Exclude<GradeFilter, "ALL">)
              }
              className="rounded-xl border border-[rgba(190,75,102,0.22)] bg-[#FCF9F7] px-3 py-2 text-[13.5px] font-semibold text-[#3B232B]"
            >
              <option value="GRADE_12">Hóa 12</option>
              <option value="GRADE_11">Hóa 11</option>
              <option value="GRADE_10">Hóa 10</option>
              <option value="KHTN">KHTN 9</option>
            </select>
            <input
              type="number"
              min={5}
              max={180}
              value={quizDuration}
              onChange={(e) => setQuizDuration(Number(e.target.value))}
              placeholder="Số phút"
              className="rounded-xl border border-[rgba(190,75,102,0.22)] bg-[#FCF9F7] px-3 py-2 text-[13.5px] font-semibold text-[#3B232B]"
            />
          </div>
          <button
            type="submit"
            className="inline-flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-xl bg-[#BE4B66] px-4 py-2.5 text-[13.5px] font-bold text-[#FFFDFB] hover:bg-[#A63A54]"
          >
            <Plus className="h-4 w-4" />
            <span>Tạo khung đề trống</span>
          </button>
        </form>

        {/* Searchable Quiz List (optimized for 60–200 quizzes) */}
        <div className="editorial-card space-y-3 rounded-2xl bg-[#FFFDFB] p-4">
          <div className="flex items-center justify-between gap-2 px-1">
            <p className="text-[13.5px] font-bold text-[#3B232B]">
              Kho đề luyện ({filteredQuizzes.length}/{quizzes.length})
            </p>
            <span className="text-[11.5px] font-medium text-[#8C5A68]">
              Sửa · Ẩn năm cũ · Nhân bản
            </span>
          </div>

          <div className="relative">
            <Search
              className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-[#A63A54]"
              aria-hidden="true"
            />
            <input
              type="search"
              value={quizSearch}
              onChange={(e) => setQuizSearch(e.target.value)}
              placeholder="Tìm tên đề trong kho 60+ đề..."
              className="w-full rounded-xl border border-[rgba(190,75,102,0.2)] bg-[#FCF9F7] py-2 pr-3 pl-9 text-[13px] font-medium text-[#3B232B] placeholder:text-[#8C5A68]"
            />
          </div>

          <div className="flex flex-wrap gap-1.5">
            {(
              [
                { id: "ALL", label: "Tất cả" },
                { id: "GRADE_12", label: "Hóa 12" },
                { id: "GRADE_11", label: "Hóa 11" },
                { id: "GRADE_10", label: "Hóa 10" },
                { id: "KHTN", label: "KHTN 9" },
              ] as const
            ).map((g) => (
              <button
                key={g.id}
                type="button"
                onClick={() => setQuizGradeFilter(g.id)}
                className={`cursor-pointer rounded-full px-2.5 py-1 text-[11.5px] font-bold transition-colors ${
                  quizGradeFilter === g.id
                    ? "bg-[#3B232B] text-white"
                    : "border border-[rgba(190,75,102,0.18)] bg-[#FCF9F7] text-[#593D46] hover:bg-[#FCEEF2]"
                }`}
              >
                {g.label}
              </button>
            ))}
          </div>

          <div className="max-h-[520px] space-y-2 overflow-y-auto pr-0.5">
            {filteredQuizzes.length === 0 ? (
              <p className="py-6 text-center text-[13px] font-medium text-[#8C5A68]">
                Không có đề nào khớp bộ lọc.
              </p>
            ) : (
              filteredQuizzes.map((qz) => {
                const isHidden = qz.isPublished === false;
                const isEditingMeta = editingQuizId === qz.id;
                const isBusy = busyQuizId === qz.id;

                if (isEditingMeta) {
                  return (
                    <form
                      key={qz.id}
                      onSubmit={handleSaveQuizMeta}
                      className="space-y-2.5 rounded-xl border-2 border-[#BE4B66] bg-[#FDF2F5]/60 p-3"
                    >
                      <input
                        type="text"
                        required
                        value={editQuizTitle}
                        onChange={(e) => setEditQuizTitle(e.target.value)}
                        placeholder="Tên bộ đề"
                        className="w-full rounded-lg border border-[rgba(190,75,102,0.25)] bg-white px-2.5 py-1.5 text-[13px] font-bold text-[#3B232B]"
                      />
                      <div className="grid grid-cols-2 gap-2">
                        <select
                          value={editQuizGrade}
                          onChange={(e) =>
                            setEditQuizGrade(
                              e.target.value as Exclude<GradeFilter, "ALL">,
                            )
                          }
                          className="rounded-lg border border-[rgba(190,75,102,0.25)] bg-white px-2 py-1.5 text-[12.5px] font-semibold"
                        >
                          <option value="GRADE_12">Hóa 12</option>
                          <option value="GRADE_11">Hóa 11</option>
                          <option value="GRADE_10">Hóa 10</option>
                          <option value="KHTN">KHTN 9</option>
                        </select>
                        <input
                          type="number"
                          min={5}
                          max={180}
                          value={editQuizDuration}
                          onChange={(e) =>
                            setEditQuizDuration(Number(e.target.value))
                          }
                          className="rounded-lg border border-[rgba(190,75,102,0.25)] bg-white px-2.5 py-1.5 text-[12.5px] font-semibold"
                        />
                      </div>
                      <input
                        type="text"
                        value={editQuizDesc}
                        onChange={(e) => setEditQuizDesc(e.target.value)}
                        placeholder="Mô tả ngắn (tùy chọn)"
                        className="w-full rounded-lg border border-[rgba(190,75,102,0.25)] bg-white px-2.5 py-1.5 text-[12.5px]"
                      />
                      <div className="flex justify-end gap-1.5">
                        <button
                          type="button"
                          onClick={() => setEditingQuizId(null)}
                          className="cursor-pointer rounded-lg border border-[rgba(190,75,102,0.22)] bg-white px-2.5 py-1 text-[12px] font-bold text-[#593D46]"
                        >
                          Hủy
                        </button>
                        <button
                          type="submit"
                          disabled={savingQuizMeta}
                          className="inline-flex cursor-pointer items-center gap-1 rounded-lg bg-[#BE4B66] px-3 py-1 text-[12px] font-bold text-white disabled:opacity-60"
                        >
                          <Save className="h-3 w-3" />
                          <span>Lưu</span>
                        </button>
                      </div>
                    </form>
                  );
                }

                return (
                  <div
                    key={qz.id}
                    className={`rounded-xl px-3.5 py-3 transition-colors ${
                      activeQuiz?.id === qz.id
                        ? "border border-[rgba(190,75,102,0.3)] bg-[#FCEEF2] text-[#A63A54]"
                        : "border border-transparent bg-[#FCF9F7] text-[#3B232B] hover:bg-[#FDF2F5]"
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => setSelectedQuizId(qz.id)}
                      className="w-full cursor-pointer text-left"
                    >
                      <div className="flex items-center gap-1.5">
                        <p className="min-w-0 flex-1 truncate text-[13.5px] font-bold">
                          {qz.title}
                        </p>
                        {isHidden ? (
                          <span className="shrink-0 rounded-full bg-slate-200 px-2 py-0.5 text-[10.5px] font-bold text-slate-700">
                            Đã ẩn
                          </span>
                        ) : null}
                      </div>
                      <p className="mt-0.5 text-[11.5px] font-semibold opacity-80">
                        {qz.questions.length} câu · {qz.durationMin} phút ·{" "}
                        {qz._count?.attempts ?? 0} lượt làm
                      </p>
                    </button>

                    <div className="mt-2 flex flex-wrap items-center gap-1 border-t border-[rgba(190,75,102,0.1)] pt-2">
                      <button
                        type="button"
                        onClick={() => startEditQuizMeta(qz)}
                        className="inline-flex cursor-pointer items-center gap-1 rounded-lg bg-white/85 px-2 py-1 text-[11px] font-bold text-[#593D46] hover:bg-white hover:text-[#A63A54]"
                        title="Sửa tên, khối lớp, thời gian"
                      >
                        <Pencil className="h-3 w-3" />
                        <span>Sửa</span>
                      </button>
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => void handleToggleQuizPublished(qz)}
                        className="inline-flex cursor-pointer items-center gap-1 rounded-lg bg-white/85 px-2 py-1 text-[11px] font-bold text-[#593D46] hover:bg-white hover:text-[#3B232B] disabled:opacity-50"
                        title={
                          isHidden
                            ? "Hiện lại đề cho học sinh"
                            : "Ẩn (lưu trữ) đề năm cũ"
                        }
                      >
                        {isHidden ? (
                          <>
                            <Eye className="h-3 w-3 text-emerald-700" />
                            <span>Hiện lại</span>
                          </>
                        ) : (
                          <>
                            <EyeOff className="h-3 w-3" />
                            <span>Ẩn</span>
                          </>
                        )}
                      </button>
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => void handleCloneQuiz(qz)}
                        className="inline-flex cursor-pointer items-center gap-1 rounded-lg bg-white/85 px-2 py-1 text-[11px] font-bold text-[#7C5725] hover:bg-white disabled:opacity-50"
                        title="Nhân bản bộ đề sang bản mới để chỉnh sửa cho năm học sau"
                      >
                        <Copy className="h-3 w-3" />
                        <span>Nhân bản</span>
                      </button>
                      <Link
                        href={`/luyen-de/${qz.slug}`}
                        target="_blank"
                        className="ml-auto rounded-lg p-1 text-[#593D46] hover:bg-white"
                        title="Mở làm thử đề này"
                      >
                        <ExternalLink className="h-3.5 w-3.5" />
                      </Link>
                      <button
                        type="button"
                        onClick={() => void handleDeleteQuiz(qz.id)}
                        className="cursor-pointer rounded-lg p-1 text-[#A63A54] hover:bg-white"
                        title="Xóa đề"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>

      {/* RIGHT: Add Question & Question List */}
      <div className="space-y-5 lg:col-span-7">
        {activeQuiz ? (
          <>
            <form
              id="admin-quiz-question-form"
              onSubmit={handleAddQuestion}
              className={`editorial-card space-y-4 rounded-2xl p-6 ${
                editingQuestionId
                  ? "border-2 border-[#BE4B66] bg-[#FDF2F5]/40"
                  : "bg-[#FFFDFB]"
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="font-sans text-[17px] font-bold text-[#3B232B]">
                  {editingQuestionId
                    ? `Đang sửa câu hỏi · ${activeQuiz.title}`
                    : `+ Thêm câu hỏi cho: ${activeQuiz.title}`}
                </h3>
                <div className="flex items-center gap-2">
                  {editingQuestionId ? (
                    <button
                      type="button"
                      onClick={resetQuestionForm}
                      className="cursor-pointer rounded-xl border border-[rgba(190,75,102,0.25)] bg-white px-3 py-1.5 text-[12.5px] font-bold text-[#593D46]"
                    >
                      Hủy sửa
                    </button>
                  ) : null}
                  <button
                    type="button"
                    onClick={() => {
                      setBulkImportMode("APPEND");
                      setBulkImportOpen(true);
                    }}
                    className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-[rgba(200,159,101,0.55)] bg-[#FAF3E3] px-3.5 py-2 text-[12.5px] font-bold text-[#7C5725] hover:bg-[#F3E5C8]"
                  >
                    <Wand2 className="h-3.5 w-3.5" />
                    <span>Dán thêm câu từ PDF / Word</span>
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <select
                  value={qPart}
                  onChange={(e) =>
                    setQPart(
                      e.target.value as
                        | "PART_1_MCQ"
                        | "PART_2_TRUE_FALSE"
                        | "PART_3_SHORT_ANSWER",
                    )
                  }
                  className="rounded-xl border border-[rgba(190,75,102,0.22)] bg-[#FCF9F7] px-3 py-2 text-[13.5px] font-bold text-[#3B232B] sm:col-span-2"
                >
                  <option value="PART_1_MCQ">Phần I · Trắc nghiệm A/B/C/D</option>
                  <option value="PART_2_TRUE_FALSE">
                    Phần II · Đúng / Sai 4 ý (a, b, c, d)
                  </option>
                  <option value="PART_3_SHORT_ANSWER">
                    Phần III · Trả lời ngắn (điền số)
                  </option>
                </select>
                <input
                  type="number"
                  step="0.25"
                  min="0.25"
                  value={qPoints}
                  onChange={(e) => setQPoints(Number(e.target.value))}
                  placeholder="Trọng số điểm"
                  className="rounded-xl border border-[rgba(190,75,102,0.22)] bg-[#FCF9F7] px-3 py-2 text-[13.5px] font-semibold text-[#3B232B]"
                />
              </div>

              <textarea
                rows={2}
                required
                value={qPrompt}
                onChange={(e) => setQPrompt(e.target.value)}
                placeholder="Nhập đề bài câu hỏi... (hỗ trợ công thức H2SO4, Fe^{3+}, <=>)"
                className="w-full rounded-xl border border-[rgba(190,75,102,0.22)] bg-[#FCF9F7] p-3 text-[14px] font-medium text-[#3B232B]"
              />
              {qPrompt.trim() ? (
                <div className="rounded-xl border border-[rgba(200,159,101,0.35)] bg-[#FAF3E3]/55 px-3.5 py-2 text-[13.5px] font-medium text-[#3B232B]">
                  <span className="mr-1.5 text-[11.5px] font-bold text-[#7C5725] uppercase">
                    Xem trước công thức:
                  </span>
                  <ChemText text={qPrompt} />
                </div>
              ) : null}

              {/* Upload Question Illustration Image */}
              <div className="flex flex-wrap items-center gap-2.5">
                <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-[rgba(190,75,102,0.24)] bg-[#FCF9F7] px-3 py-1.5 text-[12.5px] font-bold text-[#A63A54] hover:bg-[#FCEEF2]">
                  <ImagePlus className="h-3.5 w-3.5" />
                  <span>
                    {uploadingField === "prompt"
                      ? "Đang tải ảnh đề..."
                      : qImageUrl
                        ? "Đổi ảnh minh họa đề bài"
                        : "Ảnh minh họa đề bài (đồ thị/thí nghiệm)"}
                  </span>
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => {
                      void handleUploadQuizImage("prompt", e.target.files?.[0]);
                      e.target.value = "";
                    }}
                  />
                </label>
                {qImageUrl ? (
                  <div className="flex items-center gap-2">
                    <a
                      href={qImageUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-[12px] font-bold text-emerald-700 hover:underline"
                    >
                      ✓ Xem ảnh đề
                    </a>
                    <button
                      type="button"
                      onClick={() => setQImageUrl("")}
                      className="cursor-pointer text-[12px] font-bold text-[#A63A54] hover:underline"
                    >
                      Gỡ
                    </button>
                  </div>
                ) : null}
              </div>

              {qPart === "PART_1_MCQ" ? (
                <div className="space-y-2.5">
                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                    <input
                      type="text"
                      value={optA}
                      onChange={(e) => setOptA(e.target.value)}
                      placeholder="Đáp án A"
                      className="rounded-xl border border-[rgba(190,75,102,0.2)] bg-[#FCF9F7] px-3 py-2 text-[13.5px]"
                    />
                    <input
                      type="text"
                      value={optB}
                      onChange={(e) => setOptB(e.target.value)}
                      placeholder="Đáp án B"
                      className="rounded-xl border border-[rgba(190,75,102,0.2)] bg-[#FCF9F7] px-3 py-2 text-[13.5px]"
                    />
                    <input
                      type="text"
                      value={optC}
                      onChange={(e) => setOptC(e.target.value)}
                      placeholder="Đáp án C"
                      className="rounded-xl border border-[rgba(190,75,102,0.2)] bg-[#FCF9F7] px-3 py-2 text-[13.5px]"
                    />
                    <input
                      type="text"
                      value={optD}
                      onChange={(e) => setOptD(e.target.value)}
                      placeholder="Đáp án D"
                      className="rounded-xl border border-[rgba(190,75,102,0.2)] bg-[#FCF9F7] px-3 py-2 text-[13.5px]"
                    />
                  </div>
                  <div className="flex items-center gap-2 text-[13.5px] font-bold text-[#3B232B]">
                    <span>Đáp án đúng:</span>
                    {["A", "B", "C", "D"].map((k) => (
                      <button
                        key={k}
                        type="button"
                        onClick={() => setCorrectMcq(k)}
                        className={`h-8 w-8 cursor-pointer rounded-full border font-bold ${
                          correctMcq === k
                            ? "border-[#BE4B66] bg-[#BE4B66] text-white"
                            : "border-[rgba(190,75,102,0.25)] bg-[#FCF9F7]"
                        }`}
                      >
                        {k}
                      </button>
                    ))}
                  </div>
                </div>
              ) : null}

              {qPart === "PART_2_TRUE_FALSE" ? (
                <div className="space-y-2">
                  {tfItems.map((it, idx) => (
                    <div key={it.key} className="flex items-center gap-2">
                      <span className="w-5 font-bold text-[#A63A54]">
                        {it.key})
                      </span>
                      <input
                        type="text"
                        value={it.text}
                        onChange={(e) =>
                          setTfItems((prev) =>
                            prev.map((row, i) =>
                              i === idx ? { ...row, text: e.target.value } : row,
                            ),
                          )
                        }
                        placeholder={`Nội dung nhận định ý ${it.key}...`}
                        className="flex-1 rounded-xl border border-[rgba(190,75,102,0.2)] bg-[#FCF9F7] px-3 py-2 text-[13.5px]"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          setTfItems((prev) =>
                            prev.map((row, i) =>
                              i === idx ? { ...row, isTrue: !row.isTrue } : row,
                            ),
                          )
                        }
                        className={`w-16 shrink-0 cursor-pointer rounded-lg px-2.5 py-2 text-[12.5px] font-bold ${
                          it.isTrue
                            ? "bg-emerald-100 text-emerald-800"
                            : "bg-rose-100 text-[#A63A54]"
                        }`}
                      >
                        {it.isTrue ? "Đúng" : "Sai"}
                      </button>
                    </div>
                  ))}
                </div>
              ) : null}

              {qPart === "PART_3_SHORT_ANSWER" ? (
                <input
                  type="text"
                  required
                  value={shortAnswer}
                  onChange={(e) => setShortAnswer(e.target.value)}
                  placeholder="Nhập đáp số chính xác (vd: 8.2 hoặc 7.04)"
                  className="w-full rounded-xl border border-[rgba(190,75,102,0.22)] bg-[#FCF9F7] px-3.5 py-2.5 font-mono text-[14.5px] font-bold text-[#3B232B]"
                />
              ) : null}

              <input
                type="text"
                value={qExplanation}
                onChange={(e) => setQExplanation(e.target.value)}
                placeholder="Lời giải chi tiết của Cô Thảo (hiện ngay sau khi học sinh nộp bài)..."
                className="w-full rounded-xl border border-[rgba(200,159,101,0.4)] bg-[#FAF3E3]/45 px-3.5 py-2.5 text-[13.5px] font-medium text-[#3B232B]"
              />

              {/* Upload Explanation Solution Image */}
              <div className="flex flex-wrap items-center gap-2.5">
                <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-[rgba(200,159,101,0.5)] bg-[#FAF3E3] px-3 py-1.5 text-[12.5px] font-bold text-[#7C5725] hover:bg-[#F3E5C8]">
                  <ImagePlus className="h-3.5 w-3.5" />
                  <span>
                    {uploadingField === "explanation"
                      ? "Đang tải ảnh lời giải..."
                      : qExplanationImageUrl
                        ? "Đổi ảnh lời giải tay"
                        : "Đính kèm ảnh lời giải tay"}
                  </span>
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => {
                      void handleUploadQuizImage(
                        "explanation",
                        e.target.files?.[0],
                      );
                      e.target.value = "";
                    }}
                  />
                </label>
                {qExplanationImageUrl ? (
                  <div className="flex items-center gap-2">
                    <a
                      href={qExplanationImageUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-[12px] font-bold text-emerald-700 hover:underline"
                    >
                      ✓ Xem ảnh lời giải
                    </a>
                    <button
                      type="button"
                      onClick={() => setQExplanationImageUrl("")}
                      className="cursor-pointer text-[12px] font-bold text-[#A63A54] hover:underline"
                    >
                      Gỡ
                    </button>
                  </div>
                ) : null}
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="submit"
                  className="btn-shimmer inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-[#BE4B66] px-5 py-2.5 text-[14px] font-bold text-[#FFFDFB] hover:bg-[#A63A54]"
                >
                  {editingQuestionId ? (
                    <>
                      <Save className="h-4 w-4" />
                      <span>Lưu cập nhật câu hỏi</span>
                    </>
                  ) : (
                    <>
                      <Plus className="h-4 w-4" />
                      <span>Lưu câu hỏi vào đề</span>
                    </>
                  )}
                </button>
                {editingQuestionId ? (
                  <button
                    type="button"
                    onClick={resetQuestionForm}
                    className="cursor-pointer rounded-xl border border-[rgba(190,75,102,0.22)] bg-white px-4 py-2.5 text-[13.5px] font-bold text-[#593D46]"
                  >
                    Hủy sửa
                  </button>
                ) : null}
              </div>
            </form>

            <div className="editorial-card rounded-2xl bg-[#FFFDFB] p-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-[14.5px] font-bold text-[#3B232B]">
                  Danh sách câu hỏi hiện có ({activeQuiz.questions.length})
                </p>
                <span className="text-[12px] font-medium text-[#8C5A68]">
                  Kéo-thả biểu tượng ⋮⋮ hoặc bấm ↑/↓ để đổi thứ tự
                </span>
              </div>
              <ul className="mt-3 divide-y divide-[rgba(190,75,102,0.12)]">
                {activeQuiz.questions.map((q, idx) => (
                  <li
                    key={q.id}
                    draggable
                    onDragStart={() => setDragQuestionId(q.id)}
                    onDragOver={(e) => e.preventDefault()}
                    onDrop={() => handleDropQuestion(q.id)}
                    onDragEnd={() => setDragQuestionId(null)}
                    className={`flex items-start justify-between gap-2.5 py-3 text-[13.5px] transition-colors ${
                      dragQuestionId === q.id
                        ? "rounded-xl bg-[#FCEEF2]/60 opacity-75"
                        : ""
                    }`}
                  >
                    <div className="flex min-w-0 flex-1 items-start gap-2">
                      <span
                        title="Kéo để sắp xếp thứ tự"
                        className="mt-1 cursor-grab text-[#8C5A68] hover:text-[#BE4B66]"
                      >
                        <GripVertical className="h-4 w-4" />
                      </span>
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="rounded-full bg-[#FCEEF2] px-2 py-0.5 text-[11px] font-bold text-[#A63A54]">
                            {q.part === "PART_1_MCQ"
                              ? "Phần I · TN"
                              : q.part === "PART_2_TRUE_FALSE"
                                ? "Phần II · Đ/S"
                                : "Phần III · Trả lời ngắn"}
                          </span>
                          {q.imageUrl ? (
                            <span className="rounded-full bg-sky-50 px-2 py-0.5 text-[10.5px] font-bold text-sky-700">
                              Có ảnh đề
                            </span>
                          ) : null}
                          {q.explanationImageUrl ? (
                            <span className="rounded-full bg-[#FAF3E3] px-2 py-0.5 text-[10.5px] font-bold text-[#7C5725]">
                              Có ảnh giải
                            </span>
                          ) : null}
                        </div>
                        <p className="mt-1 font-semibold text-[#3B232B]">
                          {idx + 1}. <ChemText text={q.prompt} />
                        </p>
                      </div>
                    </div>
                    <div className="flex shrink-0 items-center gap-1">
                      <button
                        type="button"
                        disabled={idx === 0}
                        onClick={() => moveQuestionByOffset(q.id, -1)}
                        className="cursor-pointer rounded-lg p-1 text-[#593D46] hover:bg-[#FCEEF2] disabled:opacity-30"
                        title="Chuyển lên"
                      >
                        <ArrowUp className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        disabled={idx === activeQuiz.questions.length - 1}
                        onClick={() => moveQuestionByOffset(q.id, 1)}
                        className="cursor-pointer rounded-lg p-1 text-[#593D46] hover:bg-[#FCEEF2] disabled:opacity-30"
                        title="Chuyển xuống"
                      >
                        <ArrowDown className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => startEditQuestion(q)}
                        className="cursor-pointer rounded-lg p-1.5 text-[#593D46] hover:bg-[#FCEEF2] hover:text-[#A63A54]"
                        title="Sửa câu hỏi"
                        aria-label="Sửa câu hỏi"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          void handleDeleteQuestion(activeQuiz.id, q.id)
                        }
                        className="cursor-pointer rounded-lg p-1.5 text-[#A63A54] hover:bg-rose-50"
                        aria-label="Xóa câu hỏi"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          </>
        ) : (
          <div className="editorial-card rounded-2xl bg-[#FFFDFB] p-10 text-center text-[15px] font-semibold text-[#593D46]">
            Hãy bấm <strong>&ldquo;Dán đề PDF / Word tạo đề mới ngay&rdquo;</strong> bên trái để tạo bộ đề chuẩn 3 phần trong 1 phút!
          </div>
        )}
      </div>

      <AdminBulkImportQuizModal
        open={bulkImportOpen}
        quizId={activeQuiz?.id}
        quizTitle={activeQuiz?.title}
        defaultMode={bulkImportMode}
        backendConnected={backendConnected}
        onClose={() => setBulkImportOpen(false)}
        onQuizCreated={(createdQuiz) => {
          onChangeQuizzes([createdQuiz, ...quizzes]);
          setSelectedQuizId(createdQuiz.id);
        }}
        onQuestionsAdded={(targetQuizId, newQuestions) => {
          onChangeQuizzes(
            quizzes.map((qz) =>
              qz.id === targetQuizId
                ? { ...qz, questions: [...qz.questions, ...newQuestions] }
                : qz,
            ),
          );
        }}
        showToast={showToast}
      />
    </section>
  );
}

/* =========================================================
   4. PARENT REPORT GENERATOR MODAL
   ========================================================= */

export function AdminParentReportModal({
  student,
  backendConnected,
  onClose,
  onReportCreated,
  showToast,
}: {
  student: {
    id: string;
    fullName: string;
    gradeLabel: string;
    parentReports?: StudentParentReportSummary[];
  } | null;
  backendConnected: boolean;
  onClose: () => void;
  onReportCreated: (studentId: string, report: StudentParentReportSummary) => void;
  showToast: (msg: string) => void;
}) {
  const [monthLabel, setMonthLabel] = useState("Tháng 11/2026");
  const [attendanceNote, setAttendanceNote] = useState(
    "Đi học đầy đủ, chép bài cẩn thận và chăm hỏi bài.",
  );
  const [targetGoal, setTargetGoal] = useState(
    "Giữ vững phong độ 9+ và luyện chắc câu Đúng/Sai vận dụng.",
  );
  const [teacherComment, setTeacherComment] = useState(
    "Em có tiến bộ rất rõ rệt trong tháng vừa qua, nắm chắc bản chất phương trình và xử lý nhanh dạng bài tập cơ bản.",
  );
  const [saving, setSaving] = useState(false);

  if (!student) return null;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!student || !backendConnected || saving) return;
    setSaving(true);
    try {
      const res = await apiFetch<{ report: StudentParentReportSummary }>(
        `/api/admin/students/${student.id}/reports`,
        {
          method: "POST",
          body: JSON.stringify({
            monthLabel: monthLabel.trim(),
            teacherComment: teacherComment.trim(),
            attendanceNote: attendanceNote.trim() || undefined,
            targetGoal: targetGoal.trim() || undefined,
          }),
        },
      );
      onReportCreated(student.id, res.report);
      showToast(`Đã lập Phiếu báo cáo ${monthLabel} cho ${student.fullName}!`);
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Lỗi lập phiếu báo cáo.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#3B232B]/45 p-4 backdrop-blur-xs"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="editorial-card max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-[24px] bg-[#FFFDFB]">
        <div className="flex items-center justify-between border-b border-[rgba(190,75,102,0.14)] bg-[#FCEEF2]/85 px-6 py-4">
          <div className="flex items-center gap-2">
            <FileHeart className="h-5 w-5 text-[#BE4B66]" />
            <h3 className="text-[17.5px] font-bold text-[#3B232B]">
              Phiếu báo cáo Phụ huynh · {student.fullName}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="cursor-pointer rounded-full p-1 text-[#593D46] hover:bg-white"
          >
            <X className="h-4.5 w-4.5" />
          </button>
        </div>

        <div className="space-y-5 p-6">
          <form onSubmit={handleSubmit} className="space-y-3.5">
            <div>
              <label className="block text-[13px] font-bold text-[#3B232B]">
                Kỳ báo cáo
              </label>
              <input
                type="text"
                required
                value={monthLabel}
                onChange={(e) => setMonthLabel(e.target.value)}
                className="mt-1 w-full rounded-xl border border-[rgba(190,75,102,0.22)] bg-[#FCF9F7] px-3.5 py-2 text-[14px] font-semibold text-[#3B232B]"
              />
            </div>

            <div>
              <label className="block text-[13px] font-bold text-[#3B232B]">
                Nhận xét riêng của Cô Thảo
              </label>
              <textarea
                rows={3}
                required
                value={teacherComment}
                onChange={(e) => setTeacherComment(e.target.value)}
                className="mt-1 w-full rounded-xl border border-[rgba(190,75,102,0.22)] bg-[#FCF9F7] p-3 text-[14px] font-medium text-[#3B232B]"
              />
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label className="block text-[13px] font-bold text-[#3B232B]">
                  Chuyên cần
                </label>
                <input
                  type="text"
                  value={attendanceNote}
                  onChange={(e) => setAttendanceNote(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-[rgba(190,75,102,0.22)] bg-[#FCF9F7] px-3 py-2 text-[13.5px]"
                />
              </div>
              <div>
                <label className="block text-[13px] font-bold text-[#3B232B]">
                  Mục tiêu tháng tới
                </label>
                <input
                  type="text"
                  value={targetGoal}
                  onChange={(e) => setTargetGoal(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-[rgba(190,75,102,0.22)] bg-[#FCF9F7] px-3 py-2 text-[13.5px]"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={saving}
              className="btn-shimmer w-full cursor-pointer rounded-xl bg-[#BE4B66] px-5 py-2.5 text-[14.5px] font-bold text-[#FFFDFB] hover:bg-[#A63A54] disabled:opacity-60"
            >
              {saving
                ? "Đang tổng hợp tiến độ & tạo phiếu..."
                : "Tạo Phiếu báo cáo (tự kéo % video & điểm đề)"}
            </button>
          </form>

          {(student.parentReports?.length ?? 0) > 0 ? (
            <div className="border-t border-[rgba(190,75,102,0.14)] pt-4">
              <p className="text-[13.5px] font-bold text-[#3B232B]">
                Các phiếu đã lập cho {student.fullName}:
              </p>
              <ul className="mt-2.5 space-y-2">
                {student.parentReports?.map((rep) => {
                  const fullUrl =
                    typeof window !== "undefined"
                      ? `${window.location.origin}/bao-cao/${rep.shareToken}`
                      : `/bao-cao/${rep.shareToken}`;
                  return (
                    <li
                      key={rep.id}
                      className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[rgba(200,159,101,0.45)] bg-[#FAF3E3]/55 px-3.5 py-2.5 text-[13px]"
                    >
                      <span className="font-bold text-[#3B232B]">
                        {rep.monthLabel}{" "}
                        <span className="font-medium text-[#593D46]">
                          ({fmtDateShort(rep.createdAt)})
                        </span>
                      </span>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            navigator.clipboard?.writeText(fullUrl);
                            showToast("Đã copy link phiếu gửi Zalo Phụ huynh!");
                          }}
                          className="inline-flex cursor-pointer items-center gap-1 rounded-lg bg-[#3B232B] px-2.5 py-1 text-[12px] font-bold text-[#FFFDFB]"
                        >
                          <Copy className="h-3 w-3" />
                          <span>Copy link</span>
                        </button>
                        <Link
                          href={`/bao-cao/${rep.shareToken}`}
                          target="_blank"
                          className="inline-flex items-center gap-1 rounded-lg bg-[#BE4B66] px-2.5 py-1 text-[12px] font-bold text-[#FFFDFB]"
                        >
                          <ExternalLink className="h-3 w-3" />
                          <span>Mở phiếu</span>
                        </Link>
                      </div>
                    </li>
                  );
                })}
              </ul>
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}

/* =========================================================
   5. TUITION EXPIRY MANAGER MODAL (HẠN HỌC PHÍ TỪNG KHÓA)
   ========================================================= */

export function AdminTuitionModal({
  student,
  backendConnected,
  onClose,
  onExpiryUpdated,
  showToast,
}: {
  student: {
    id: string;
    fullName: string;
    enrollments?: StudentEnrollmentExpiry[];
  } | null;
  backendConnected: boolean;
  onClose: () => void;
  onExpiryUpdated: (
    studentId: string,
    courseSlug: string,
    expiresAt: string | null,
  ) => void;
  showToast: (msg: string) => void;
}) {
  if (!student) return null;

  async function applyExpiry(
    courseSlug: string,
    payload: { addDays?: number; expiresAt?: string | null },
  ) {
    if (!student || !backendConnected) return;
    try {
      const res = await apiFetch<{
        enrollment: { courseSlug: string; expiresAt: string | null };
      }>(
        `/api/admin/students/${student.id}/enrollments/${encodeURIComponent(courseSlug)}`,
        {
          method: "PATCH",
          body: JSON.stringify(payload),
        },
      );
      onExpiryUpdated(
        student.id,
        res.enrollment.courseSlug,
        res.enrollment.expiresAt,
      );
      showToast("Đã cập nhật hạn học phí cho học sinh!");
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Lỗi cập nhật hạn học phí.");
    }
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#3B232B]/45 p-4 backdrop-blur-xs"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="editorial-card max-h-[88vh] w-full max-w-lg overflow-y-auto rounded-[24px] bg-[#FFFDFB]">
        <div className="flex items-center justify-between border-b border-[rgba(190,75,102,0.14)] bg-[#FAF3E3]/85 px-6 py-4">
          <div className="flex items-center gap-2">
            <CalendarClock className="h-5 w-5 text-[#8C6530]" />
            <h3 className="text-[17.5px] font-bold text-[#3B232B]">
              Quản lý Hạn học phí · {student.fullName}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="cursor-pointer rounded-full p-1 text-[#593D46] hover:bg-white"
          >
            <X className="h-4.5 w-4.5" />
          </button>
        </div>

        <div className="space-y-4 p-6">
          {(student.enrollments?.length ?? 0) === 0 ? (
            <p className="text-[14.5px] font-medium text-[#593D46]">
              Học sinh chưa được cấp quyền khóa học nào. Hãy tích chọn khóa học trước nhé!
            </p>
          ) : (
            student.enrollments?.map((en) => {
              const expDate = en.expiresAt ? new Date(en.expiresAt) : null;
              const daysLeft = expDate
                ? Math.ceil(
                    (expDate.getTime() - Date.now()) / (24 * 60 * 60 * 1000),
                  )
                : null;
              const isExpired = daysLeft !== null && daysLeft <= 0;
              const isSoon = daysLeft !== null && daysLeft > 0 && daysLeft <= 7;

              return (
                <div
                  key={en.courseSlug}
                  className="rounded-2xl border border-[rgba(190,75,102,0.16)] bg-[#FCF9F7] p-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="text-[15px] font-bold text-[#3B232B]">
                      {en.courseTitle}
                    </p>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[12px] font-bold ${
                        isExpired
                          ? "bg-rose-100 text-[#A63A54]"
                          : isSoon
                            ? "bg-amber-100 text-amber-800"
                            : "bg-emerald-50 text-emerald-700"
                      }`}
                    >
                      {!expDate
                        ? "Không giới hạn"
                        : isExpired
                          ? `Đã hết hạn (${fmtDateShort(en.expiresAt)})`
                          : `Còn ${daysLeft} ngày (${fmtDateShort(en.expiresAt)})`}
                    </span>
                  </div>

                  <div className="mt-3 flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        void applyExpiry(en.courseSlug, { addDays: 30 })
                      }
                      className="cursor-pointer rounded-lg bg-[#BE4B66] px-3 py-1.5 text-[12.5px] font-bold text-[#FFFDFB] hover:bg-[#A63A54]"
                    >
                      +1 tháng (30 ngày)
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        void applyExpiry(en.courseSlug, { addDays: 90 })
                      }
                      className="cursor-pointer rounded-lg border border-[rgba(190,75,102,0.28)] bg-[#FCEEF2] px-3 py-1.5 text-[12.5px] font-bold text-[#A63A54] hover:bg-[#BE4B66] hover:text-white"
                    >
                      +3 tháng (HK)
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        void applyExpiry(en.courseSlug, { addDays: 365 })
                      }
                      className="cursor-pointer rounded-lg border border-[rgba(200,159,101,0.55)] bg-[#FAF3E3] px-3 py-1.5 text-[12.5px] font-bold text-[#7C5725]"
                    >
                      +1 năm
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        void applyExpiry(en.courseSlug, { expiresAt: null })
                      }
                      className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-[12.5px] font-bold text-emerald-700"
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      <span>Không giới hạn</span>
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
