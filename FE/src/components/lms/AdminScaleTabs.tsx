"use client";

import { useEffect, useMemo, useState } from "react";
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Copy,
  ExternalLink,
  FileHeart,
  FileSpreadsheet,
  FileUp,
  KeyRound,
  Lock,
  Pencil,
  Plus,
  QrCode,
  ShieldCheck,
  Sparkles,
  Ticket,
  Trash2,
  Unlock,
  UserCog,
  Users,
  Wand2,
  X,
  XCircle,
} from "lucide-react";
import { apiFetch } from "@/lib/api";
import type { LmsCourse } from "@/data/lms-mock-data";
import type { AdminQuizItem } from "@/components/lms/AdminExtraTabs";
import { ChemText } from "@/components/quiz/ChemText";
import {
  applyPart1AnswerKey,
  applyPart2AnswerKey,
  applyPart3AnswerKey,
  parseVietnameseExamText,
  type ParsedExamQuestionDraft,
} from "@/lib/exam-text-parser";

/* =========================================================
   SHARED TYPES FOR SCALE TABS (PHASE 3)
   ========================================================= */

export interface AdminPaymentOrderItem {
  id: string;
  orderCode: string;
  amount: number;
  durationDays: number;
  status: "PENDING" | "PAID" | "EXPIRED" | "CANCELLED";
  providerRef?: string | null;
  confirmedBy?: string | null;
  paidAt?: string | null;
  createdAt: string;
  user: {
    id: string;
    fullName: string;
    username: string;
    phone?: string | null;
  };
  course: {
    id: string;
    title: string;
    slug: string;
  };
}

export interface AdminVoucherItem {
  id: string;
  code: string;
  durationDays: number;
  maxUses: number;
  usedCount: number;
  isActive: boolean;
  note?: string | null;
  createdBy?: string | null;
  createdAt: string;
  course: {
    id: string;
    title: string;
    slug: string;
  };
}

export interface AdminStaffMember {
  id: string;
  username: string;
  email?: string | null;
  fullName: string;
  phone?: string | null;
  role: "ADMIN" | "TEACHER_ASSISTANT";
  isActive: boolean;
  lastLoginAt?: string | null;
  createdAt?: string;
}

function fmtVnd(amount: number): string {
  return `${amount.toLocaleString("vi-VN")}đ`;
}

function fmtDateTime(iso?: string | null): string {
  if (!iso) return "—";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "—";
  const dd = String(d.getDate()).padStart(2, "0");
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const hh = String(d.getHours()).padStart(2, "0");
  const min = String(d.getMinutes()).padStart(2, "0");
  return `${dd}/${mm}/${d.getFullYear()} · ${hh}:${min}`;
}

/* =========================================================
   1. TAB TÀI CHÍNH: ĐƠN VIETQR TỰ ĐỘNG & MÃ KÍCH HOẠT VOUCHER
   ========================================================= */

export function AdminFinanceVoucherTab({
  orders,
  vouchers,
  courses,
  webhookConfigured,
  backendConnected,
  onChangeOrders,
  onChangeVouchers,
  showToast,
}: {
  orders: AdminPaymentOrderItem[];
  vouchers: AdminVoucherItem[];
  courses: LmsCourse[];
  webhookConfigured: boolean;
  backendConnected: boolean;
  onChangeOrders: (next: AdminPaymentOrderItem[]) => void;
  onChangeVouchers: (next: AdminVoucherItem[]) => void;
  showToast: (msg: string) => void;
}) {
  const [orderFilter, setOrderFilter] = useState<"ALL" | "PENDING" | "PAID">(
    "ALL",
  );
  const [confirmingId, setConfirmingId] = useState<string | null>(null);

  // Create Voucher batch form
  const [vCourseId, setVCourseId] = useState<string>(courses[0]?.id || "");
  const [vDuration, setVDuration] = useState<number>(30);
  const [vMaxUses, setVMaxUses] = useState<number>(1);
  const [vQuantity, setVQuantity] = useState<number>(5);
  const [vPrefix, setVPrefix] = useState<string>("2TCHEM");
  const [vNote, setVNote] = useState<string>("");
  const [creatingVouchers, setCreatingVouchers] = useState(false);
  const [lastBatchCodes, setLastBatchCodes] = useState<string[]>([]);

  const webhookUrl = "https://2t-chem-class-be.vercel.app/api/payments/sepay-webhook";

  const visibleOrders = useMemo(() => {
    if (orderFilter === "ALL") return orders;
    return orders.filter((o) => o.status === orderFilter);
  }, [orders, orderFilter]);

  const paidRevenue = useMemo(
    () =>
      orders
        .filter((o) => o.status === "PAID")
        .reduce((acc, o) => acc + o.amount, 0),
    [orders],
  );

  async function handleConfirmOrder(order: AdminPaymentOrderItem) {
    if (!backendConnected) {
      onChangeOrders(
        orders.map((o) =>
          o.id === order.id
            ? { ...o, status: "PAID", paidAt: new Date().toISOString(), confirmedBy: "admin" }
            : o,
        ),
      );
      showToast(`Đã xác nhận đơn ${order.orderCode} (Demo).`);
      return;
    }

    setConfirmingId(order.id);
    try {
      const res = await apiFetch<{
        ok: boolean;
        order?: Partial<AdminPaymentOrderItem>;
        message?: string;
      }>(`/api/admin/orders/${order.id}/confirm`, {
        method: "POST",
      });
      onChangeOrders(
        orders.map((o) =>
          o.id === order.id
            ? {
                ...o,
                status: "PAID",
                paidAt: res.order?.paidAt || new Date().toISOString(),
                confirmedBy: res.order?.confirmedBy || "admin",
              }
            : o,
        ),
      );
      showToast(
        res.message ||
          `Đã xác nhận đơn ${order.orderCode} & tự động mở khóa học!`,
      );
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Lỗi xác nhận đơn.");
    } finally {
      setConfirmingId(null);
    }
  }

  async function handleCancelOrder(order: AdminPaymentOrderItem) {
    if (!backendConnected) {
      onChangeOrders(
        orders.map((o) =>
          o.id === order.id ? { ...o, status: "CANCELLED" } : o,
        ),
      );
      showToast(`Đã hủy đơn ${order.orderCode}.`);
      return;
    }
    setConfirmingId(order.id);
    try {
      const res = await apiFetch<{ message?: string }>(
        `/api/admin/orders/${order.id}/cancel`,
        { method: "POST" },
      );
      onChangeOrders(
        orders.map((o) =>
          o.id === order.id ? { ...o, status: "CANCELLED" } : o,
        ),
      );
      showToast(res.message || `Đã hủy đơn ${order.orderCode}.`);
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Lỗi hủy đơn.");
    } finally {
      setConfirmingId(null);
    }
  }

  async function handleCreateVouchers(e: React.FormEvent) {
    e.preventDefault();
    const targetCourseId = vCourseId || courses[0]?.id;
    if (!targetCourseId) {
      showToast("Chưa có khóa học nào để tạo mã kích hoạt.");
      return;
    }

    setCreatingVouchers(true);
    try {
      if (backendConnected) {
        const res = await apiFetch<{ vouchers: AdminVoucherItem[] }>(
          "/api/admin/vouchers",
          {
            method: "POST",
            body: JSON.stringify({
              courseId: targetCourseId,
              durationDays: Number(vDuration) || 30,
              maxUses: Number(vMaxUses) || 1,
              quantity: Math.min(50, Math.max(1, Number(vQuantity) || 1)),
              prefix: vPrefix.trim() || "2TCHEM",
              note: vNote.trim() || undefined,
            }),
          },
        );
        onChangeVouchers([...res.vouchers, ...vouchers]);
        setLastBatchCodes(res.vouchers.map((v) => v.code));
        setVNote("");
        showToast(`Đã phát hành ${res.vouchers.length} mã kích hoạt mới!`);
      }
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Lỗi tạo mã kích hoạt.");
    } finally {
      setCreatingVouchers(false);
    }
  }

  async function handleDeleteVoucher(id: string) {
    if (backendConnected) {
      try {
        await apiFetch(`/api/admin/vouchers/${id}`, { method: "DELETE" });
      } catch (err) {
        showToast(err instanceof Error ? err.message : "Lỗi xóa mã.");
        return;
      }
    }
    onChangeVouchers(vouchers.filter((v) => v.id !== id));
    showToast("Đã xóa mã kích hoạt.");
  }

  return (
    <section className="mt-6 space-y-7">
      {/* Top Webhook Status + KPI Summary */}
      <div className="editorial-card rounded-2xl bg-gradient-to-br from-[#FDF2F5]/80 via-[#FFFDFB] to-[#FAF3E3]/65 p-5 sm:p-6">
        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FFFDFB] px-3 py-1 text-[12px] font-bold text-[#A63A54] shadow-xs">
                <QrCode className="h-3.5 w-3.5" />
                <span>Tự động mở khóa VietQR + SePay / Casso Webhook</span>
              </span>
              <span
                className={`rounded-full px-2.5 py-1 text-[11.5px] font-bold ${
                  webhookConfigured
                    ? "bg-emerald-50 text-emerald-700"
                    : "bg-amber-50 text-amber-800"
                }`}
              >
                {webhookConfigured
                  ? "● Webhook đã kích hoạt tự động 24/7"
                  : "● Chưa gắn SEPAY_WEBHOOK_SECRET (đang duyệt tay 1 chạm)"}
              </span>
            </div>
            <p className="mt-2 text-[13.5px] leading-relaxed font-medium text-[#593D46]">
              Khi học sinh quét mã VietQR trên web, SePay/Casso gọi về URL bên dưới kèm{" "}
              <code className="rounded bg-white px-1.5 py-0.5 text-[12px] text-[#A63A54]">
                Authorization: Apikey &lt;SECRET&gt;
              </code>{" "}
              → Hệ thống tự kiểm tra 4 lớp bảo mật tiền thật rồi cộng ngày học trong 3 giây.
            </p>
            <div className="mt-2.5 flex flex-wrap items-center gap-2">
              <code className="rounded-xl border border-[rgba(190,75,102,0.2)] bg-white px-3 py-1.5 text-[12.5px] font-semibold text-[#3B232B]">
                {webhookUrl}
              </code>
              <button
                type="button"
                onClick={() => {
                  navigator.clipboard?.writeText(webhookUrl);
                  showToast("Đã copy URL Webhook để dán vào SePay!");
                }}
                className="inline-flex cursor-pointer items-center gap-1 rounded-xl bg-[#3B232B] px-3 py-1.5 text-[12.5px] font-bold text-[#FFFDFB] hover:bg-[#593D46]"
              >
                <Copy className="h-3.5 w-3.5" />
                <span>Copy URL</span>
              </button>
            </div>
          </div>

          <div className="grid shrink-0 grid-cols-2 gap-3 sm:w-auto">
            <div className="rounded-2xl border border-[rgba(190,75,102,0.16)] bg-[#FFFDFB] px-4 py-3 text-center">
              <p className="text-[11.5px] font-bold text-[#593D46]">
                Đơn đã thu tiền
              </p>
              <p className="mt-0.5 font-serif text-[20px] font-bold text-emerald-700">
                {fmtVnd(paidRevenue)}
              </p>
            </div>
            <div className="rounded-2xl border border-[rgba(190,75,102,0.16)] bg-[#FFFDFB] px-4 py-3 text-center">
              <p className="text-[11.5px] font-bold text-[#593D46]">
                Đơn chờ xác nhận
              </p>
              <p className="mt-0.5 font-serif text-[20px] font-bold text-[#BE4B66]">
                {orders.filter((o) => o.status === "PENDING").length}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* SECTION A: VIETQR ORDERS */}
      <div className="editorial-card rounded-2xl bg-[#FFFDFB] p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[rgba(190,75,102,0.12)] pb-4">
          <div>
            <h2 className="font-sans text-[18px] font-bold text-[#3B232B]">
              Đơn chuyển khoản VietQR ({orders.length})
            </h2>
            <p className="text-[13px] font-medium text-[#593D46]">
              Khi học sinh báo đã chuyển khoản mà chưa cấu hình SePay, Cô bấm{" "}
              <strong>Xác nhận đã nhận tiền</strong> để mở khóa ngay 1 chạm.
            </p>
          </div>
          <div className="flex gap-1.5">
            {(
              [
                { id: "ALL", label: "Tất cả" },
                { id: "PENDING", label: "Chờ CK" },
                { id: "PAID", label: "Đã thu" },
              ] as const
            ).map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => setOrderFilter(f.id)}
                className={`cursor-pointer rounded-full px-3 py-1.5 text-[12.5px] font-bold transition-colors ${
                  orderFilter === f.id
                    ? "bg-[#3B232B] text-[#FFFDFB]"
                    : "border border-[rgba(190,75,102,0.2)] bg-[#FCF9F7] text-[#593D46] hover:bg-[#FCEEF2]"
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>

        {visibleOrders.length === 0 ? (
          <p className="py-8 text-center text-[14px] font-medium text-[#593D46]">
            Chưa có đơn chuyển khoản nào ở mục này.
          </p>
        ) : (
          <div className="mt-4 divide-y divide-[rgba(190,75,102,0.12)]">
            {visibleOrders.map((order) => (
              <div
                key={order.id}
                className="flex flex-col justify-between gap-3 py-4 sm:flex-row sm:items-center"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-lg bg-[#FCEEF2] px-2.5 py-0.5 font-mono text-[13px] font-bold text-[#A63A54]">
                      {order.orderCode}
                    </span>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[11.5px] font-bold ${
                        order.status === "PAID"
                          ? "bg-emerald-50 text-emerald-700"
                          : order.status === "PENDING"
                            ? "bg-amber-50 text-amber-800"
                            : "bg-slate-100 text-slate-600"
                      }`}
                    >
                      {order.status === "PAID"
                        ? "✓ Đã mở khóa"
                        : order.status === "PENDING"
                          ? "Đang chờ CK"
                          : order.status === "EXPIRED"
                            ? "Hết hạn (24h)"
                            : "Đã hủy"}
                    </span>
                    <span className="text-[12px] font-semibold text-[#8C5A68]">
                      {fmtDateTime(order.createdAt)}
                    </span>
                  </div>
                  <p className="mt-1.5 text-[14.5px] font-bold text-[#3B232B]">
                    {order.user.fullName}{" "}
                    <span className="font-mono text-[12.5px] font-semibold text-[#593D46]">
                      (@{order.user.username}
                      {order.user.phone ? ` · ${order.user.phone}` : ""})
                    </span>
                  </p>
                  <p className="text-[13.5px] font-medium text-[#593D46]">
                    Khóa:{" "}
                    <strong className="text-[#3B232B]">
                      {order.course.title}
                    </strong>{" "}
                    · Gói <strong>{order.durationDays} ngày</strong> · Số tiền:{" "}
                    <strong className="text-[#BE4B66]">
                      {fmtVnd(order.amount)}
                    </strong>
                    {order.confirmedBy ? ` · Duyệt bởi: ${order.confirmedBy}` : ""}
                  </p>
                </div>

                {order.status === "PENDING" ? (
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      disabled={confirmingId === order.id}
                      onClick={() => void handleConfirmOrder(order)}
                      className="btn-shimmer inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-[13px] font-bold text-white hover:bg-emerald-700 disabled:opacity-60"
                    >
                      <CheckCircle2 className="h-4 w-4" />
                      <span>
                        {confirmingId === order.id
                          ? "Đang xử lý..."
                          : "Xác nhận đã nhận tiền"}
                      </span>
                    </button>
                    <button
                      type="button"
                      disabled={confirmingId === order.id}
                      onClick={() => void handleCancelOrder(order)}
                      className="inline-flex shrink-0 cursor-pointer items-center gap-1 rounded-xl border border-rose-200 bg-rose-50/70 px-3 py-2 text-[12.5px] font-bold text-[#A63A54] hover:bg-rose-100 disabled:opacity-60"
                    >
                      <XCircle className="h-3.5 w-3.5" />
                      <span>Hủy đơn</span>
                    </button>
                  </div>
                ) : (
                  <span className="text-[12.5px] font-semibold text-emerald-700">
                    {order.paidAt ? `Thu lúc ${fmtDateTime(order.paidAt)}` : ""}
                  </span>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* SECTION B: ACTIVATION VOUCHERS (OFFLINE CASH CLASSES) */}
      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
        <form
          onSubmit={handleCreateVouchers}
          className="editorial-card space-y-4 rounded-2xl bg-[#FFFDFB] p-5 lg:col-span-5"
        >
          <div>
            <h2 className="flex items-center gap-2 font-sans text-[17.5px] font-bold text-[#3B232B]">
              <Ticket className="h-4.5 w-4.5 text-[#BE4B66]" />
              <span>Phát hành Mã kích hoạt (Voucher)</span>
            </h2>
            <p className="mt-1 text-[13px] font-medium text-[#593D46]">
              Dành cho lớp học offline tại Đà Nẵng đóng tiền mặt — in hoặc gửi mã để học sinh tự nhập mở lớp trên web.
            </p>
          </div>

          <div>
            <label className="block text-[13px] font-bold text-[#3B232B]">
              Khóa học áp dụng
            </label>
            <select
              value={vCourseId || courses[0]?.id || ""}
              onChange={(e) => setVCourseId(e.target.value)}
              className="mt-1 w-full rounded-xl border border-[rgba(190,75,102,0.22)] bg-[#FCF9F7] px-3 py-2.5 text-[13.5px] font-semibold text-[#3B232B]"
            >
              {courses.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.cohortTag} — {c.title}
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-3 gap-2.5">
            <div>
              <label className="block text-[12px] font-bold text-[#3B232B]">
                Số ngày học
              </label>
              <select
                value={vDuration}
                onChange={(e) => setVDuration(Number(e.target.value))}
                className="mt-1 w-full rounded-xl border border-[rgba(190,75,102,0.22)] bg-[#FCF9F7] px-2.5 py-2 text-[13px] font-semibold text-[#3B232B]"
              >
                <option value={30}>30 ngày</option>
                <option value={90}>90 ngày</option>
                <option value={180}>180 ngày</option>
                <option value={365}>365 ngày</option>
              </select>
            </div>
            <div>
              <label className="block text-[12px] font-bold text-[#3B232B]">
                Số lượng mã
              </label>
              <input
                type="number"
                min={1}
                max={50}
                value={vQuantity}
                onChange={(e) => setVQuantity(Number(e.target.value))}
                className="mt-1 w-full rounded-xl border border-[rgba(190,75,102,0.22)] bg-[#FCF9F7] px-2.5 py-2 text-[13px] font-bold text-[#3B232B]"
              />
            </div>
            <div>
              <label className="block text-[12px] font-bold text-[#3B232B]">
                Lượt dùng/mã
              </label>
              <input
                type="number"
                min={1}
                max={500}
                value={vMaxUses}
                onChange={(e) => setVMaxUses(Number(e.target.value))}
                className="mt-1 w-full rounded-xl border border-[rgba(190,75,102,0.22)] bg-[#FCF9F7] px-2.5 py-2 text-[13px] font-bold text-[#3B232B]"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <div>
              <label className="block text-[12px] font-bold text-[#3B232B]">
                Tiền tố mã
              </label>
              <input
                type="text"
                maxLength={10}
                value={vPrefix}
                onChange={(e) => setVPrefix(e.target.value.toUpperCase())}
                placeholder="2TCHEM"
                className="mt-1 w-full rounded-xl border border-[rgba(190,75,102,0.22)] bg-[#FCF9F7] px-3 py-2 font-mono text-[13px] font-bold text-[#3B232B]"
              />
            </div>
            <div>
              <label className="block text-[12px] font-bold text-[#3B232B]">
                Ghi chú đợt phát
              </label>
              <input
                type="text"
                value={vNote}
                onChange={(e) => setVNote(e.target.value)}
                placeholder="Vd: Lớp Off T11"
                className="mt-1 w-full rounded-xl border border-[rgba(190,75,102,0.22)] bg-[#FCF9F7] px-3 py-2 text-[13px] font-medium text-[#3B232B]"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={creatingVouchers}
            className="btn-shimmer inline-flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-xl bg-[#BE4B66] px-4 py-2.5 text-[14px] font-bold text-[#FFFDFB] hover:bg-[#A63A54] disabled:opacity-60"
          >
            <Plus className="h-4 w-4" />
            <span>
              {creatingVouchers
                ? "Đang sinh mã..."
                : `Sinh ngay ${vQuantity} mã kích hoạt`}
            </span>
          </button>

          {lastBatchCodes.length > 0 ? (
            <div className="rounded-xl border border-[rgba(200,159,101,0.5)] bg-[#FAF3E3]/75 p-3.5">
              <div className="flex items-center justify-between gap-2">
                <p className="text-[12.5px] font-bold text-[#7C5725]">
                  Vừa sinh {lastBatchCodes.length} mã mới:
                </p>
                <button
                  type="button"
                  onClick={() => {
                    navigator.clipboard?.writeText(lastBatchCodes.join("\n"));
                    showToast("Đã copy toàn bộ danh sách mã kích hoạt!");
                  }}
                  className="inline-flex cursor-pointer items-center gap-1 rounded-lg bg-[#3B232B] px-2.5 py-1 text-[11.5px] font-bold text-white"
                >
                  <Copy className="h-3 w-3" />
                  <span>Copy tất cả</span>
                </button>
              </div>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {lastBatchCodes.map((code) => (
                  <span
                    key={code}
                    className="rounded-md bg-white px-2 py-0.5 font-mono text-[12px] font-bold text-[#A63A54]"
                  >
                    {code}
                  </span>
                ))}
              </div>
            </div>
          ) : null}
        </form>

        <div className="editorial-card rounded-2xl bg-[#FFFDFB] p-5 lg:col-span-7">
          <h3 className="font-sans text-[16.5px] font-bold text-[#3B232B]">
            Danh sách mã kích hoạt hiện có ({vouchers.length})
          </h3>
          {vouchers.length === 0 ? (
            <p className="py-8 text-center text-[14px] font-medium text-[#593D46]">
              Chưa có mã kích hoạt nào. Hãy sinh mã ở form bên trái để phát cho học viên nhé!
            </p>
          ) : (
            <ul className="mt-3 max-h-[460px] divide-y divide-[rgba(190,75,102,0.12)] overflow-y-auto pr-1">
              {vouchers.map((v) => {
                const exhausted = v.usedCount >= v.maxUses;
                return (
                  <li
                    key={v.id}
                    className="flex flex-wrap items-center justify-between gap-3 py-3"
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="rounded-lg bg-[#FCEEF2] px-2.5 py-0.5 font-mono text-[13px] font-bold text-[#A63A54]">
                          {v.code}
                        </span>
                        <span
                          className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${
                            exhausted
                              ? "bg-slate-100 text-slate-600"
                              : "bg-emerald-50 text-emerald-700"
                          }`}
                        >
                          Đã dùng {v.usedCount}/{v.maxUses}
                        </span>
                        <span className="text-[12px] font-semibold text-[#7C5725]">
                          +{v.durationDays} ngày
                        </span>
                      </div>
                      <p className="mt-1 truncate text-[13px] font-semibold text-[#3B232B]">
                        {v.course.title}
                        {v.note ? ` · ${v.note}` : ""}
                      </p>
                    </div>

                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => {
                          navigator.clipboard?.writeText(v.code);
                          showToast(`Đã copy mã ${v.code}!`);
                        }}
                        className="cursor-pointer rounded-lg border border-[rgba(190,75,102,0.2)] bg-[#FCF9F7] p-1.5 text-[#593D46] hover:bg-[#FCEEF2]"
                        title="Copy mã"
                      >
                        <Copy className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => void handleDeleteVoucher(v.id)}
                        className="cursor-pointer rounded-lg border border-rose-200 p-1.5 text-[#A63A54] hover:bg-rose-50"
                        title="Xóa mã"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </div>
    </section>
  );
}

/* =========================================================
   2. TAB ĐỘI NGŨ TRỢ GIẢNG (RBAC: TEACHER_ASSISTANT)
   ========================================================= */

export function AdminStaffTab({
  staff,
  backendConnected,
  onChangeStaff,
  showToast,
}: {
  staff: AdminStaffMember[];
  backendConnected: boolean;
  onChangeStaff: (next: AdminStaffMember[]) => void;
  showToast: (msg: string) => void;
}) {
  const [fullName, setFullName] = useState("");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [creating, setCreating] = useState(false);

  async function handleCreateStaff(e: React.FormEvent) {
    e.preventDefault();
    if (!fullName.trim() || !username.trim() || password.length < 6) {
      showToast("Vui lòng nhập Họ tên, Username và Mật khẩu từ 6 ký tự.");
      return;
    }

    setCreating(true);
    try {
      if (backendConnected) {
        const res = await apiFetch<{ member: AdminStaffMember }>(
          "/api/admin/staff",
          {
            method: "POST",
            body: JSON.stringify({
              fullName: fullName.trim(),
              username: username.trim().toLowerCase(),
              password,
              phone: phone.trim() || undefined,
              email: email.trim() || undefined,
            }),
          },
        );
        onChangeStaff([...staff, res.member]);
        setFullName("");
        setUsername("");
        setPassword("");
        setPhone("");
        setEmail("");
        showToast(`Đã tạo tài khoản Trợ giảng @${res.member.username}!`);
      }
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Lỗi tạo Trợ giảng.");
    } finally {
      setCreating(false);
    }
  }

  async function handleToggleActive(member: AdminStaffMember) {
    if (member.role === "ADMIN") return;
    if (backendConnected) {
      try {
        const res = await apiFetch<{ member: AdminStaffMember }>(
          `/api/admin/staff/${member.id}`,
          {
            method: "PATCH",
            body: JSON.stringify({ isActive: !member.isActive }),
          },
        );
        onChangeStaff(staff.map((m) => (m.id === member.id ? res.member : m)));
        showToast(
          res.member.isActive
            ? `Đã mở lại tài khoản Trợ giảng ${member.fullName}.`
            : `Đã tạm khóa Trợ giảng ${member.fullName}.`,
        );
      } catch (err) {
        showToast(err instanceof Error ? err.message : "Lỗi cập nhật trạng thái.");
      }
    }
  }

  async function handleDeleteStaff(member: AdminStaffMember) {
    if (member.role === "ADMIN") return;
    if (backendConnected) {
      try {
        await apiFetch(`/api/admin/staff/${member.id}`, { method: "DELETE" });
        onChangeStaff(staff.filter((m) => m.id !== member.id));
        showToast(`Đã xóa tài khoản Trợ giảng ${member.fullName}.`);
      } catch (err) {
        showToast(err instanceof Error ? err.message : "Lỗi xóa Trợ giảng.");
      }
    }
  }

  return (
    <section className="mt-6 space-y-6">
      {/* Permission clarity card */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <div className="editorial-card rounded-2xl border-emerald-200 bg-emerald-50/45 p-5">
          <p className="flex items-center gap-2 text-[14.5px] font-bold text-emerald-900">
            <ShieldCheck className="h-4.5 w-4.5 text-emerald-700" />
            <span>Trợ giảng (TEACHER_ASSISTANT) được phép làm:</span>
          </p>
          <ul className="mt-2.5 space-y-1 text-[13.5px] font-medium text-emerald-900/90">
            <li>• Trả lời Hỏi đáp bài tập dưới video (tự báo chuông cho học sinh)</li>
            <li>• Tư vấn &amp; chăm sóc danh sách Leads phụ huynh / học sinh</li>
            <li>• Soạn đề luyện 3 phần, Import Word, tải đề PDF, thêm bài giảng</li>
            <li>• Hỗ trợ học sinh: Reset thiết bị, tạo Phiếu báo cáo phụ huynh</li>
          </ul>
        </div>
        <div className="editorial-card rounded-2xl border-rose-200 bg-[#FDF2F5]/70 p-5">
          <p className="flex items-center gap-2 text-[14.5px] font-bold text-[#A63A54]">
            <Lock className="h-4.5 w-4.5" />
            <span>Chỉ Admin chính (Cô Thảo) mới chạm được:</span>
          </p>
          <ul className="mt-2.5 space-y-1 text-[13.5px] font-medium text-[#593D46]">
            <li>• Đổi số tài khoản ngân hàng VietQR &amp; cấu hình thương hiệu Website</li>
            <li>• Xem doanh thu, duyệt đơn VietQR &amp; phát hành Mã kích hoạt Voucher</li>
            <li>• Xóa khóa học chính &amp; thay đổi poster tuyển sinh trang chủ</li>
            <li>• Tạo, khóa hoặc xóa tài khoản Trợ giảng khác</li>
          </ul>
        </div>
      </div>

      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
        {/* Create T.A. form */}
        <form
          onSubmit={handleCreateStaff}
          className="editorial-card space-y-3.5 rounded-2xl bg-[#FFFDFB] p-5 lg:col-span-5"
        >
          <h2 className="flex items-center gap-2 font-sans text-[17px] font-bold text-[#3B232B]">
            <UserCog className="h-4.5 w-4.5 text-[#BE4B66]" />
            <span>+ Thêm tài khoản Trợ giảng mới</span>
          </h2>
          <input
            type="text"
            required
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            placeholder="Họ tên Trợ giảng (vd: Trợ giảng Minh Anh)"
            className="w-full rounded-xl border border-[rgba(190,75,102,0.22)] bg-[#FCF9F7] px-3.5 py-2.5 text-[14px] font-medium text-[#3B232B]"
          />
          <div className="grid grid-cols-2 gap-2.5">
            <input
              type="text"
              required
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="Username (vd: ta_minhanh)"
              className="w-full rounded-xl border border-[rgba(190,75,102,0.22)] bg-[#FCF9F7] px-3 py-2.5 font-mono text-[13.5px] text-[#3B232B]"
            />
            <input
              type="text"
              required
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Mật khẩu (>= 6 ký tự)"
              className="w-full rounded-xl border border-[rgba(190,75,102,0.22)] bg-[#FCF9F7] px-3 py-2.5 font-mono text-[13.5px] text-[#3B232B]"
            />
          </div>
          <div className="grid grid-cols-2 gap-2.5">
            <input
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="Số điện thoại (tùy chọn)"
              className="w-full rounded-xl border border-[rgba(190,75,102,0.22)] bg-[#FCF9F7] px-3 py-2.5 text-[13.5px] text-[#3B232B]"
            />
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Email (tùy chọn)"
              className="w-full rounded-xl border border-[rgba(190,75,102,0.22)] bg-[#FCF9F7] px-3 py-2.5 text-[13.5px] text-[#3B232B]"
            />
          </div>
          <button
            type="submit"
            disabled={creating}
            className="btn-shimmer inline-flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-xl bg-[#BE4B66] px-4 py-2.5 text-[14px] font-bold text-[#FFFDFB] hover:bg-[#A63A54] disabled:opacity-60"
          >
            <KeyRound className="h-4 w-4" />
            <span>{creating ? "Đang tạo..." : "Cấp quyền Trợ giảng"}</span>
          </button>
        </form>

        {/* Staff list */}
        <div className="editorial-card rounded-2xl bg-[#FFFDFB] p-5 lg:col-span-7">
          <h3 className="font-sans text-[16.5px] font-bold text-[#3B232B]">
            Đội ngũ Quản trị &amp; Trợ giảng ({staff.length})
          </h3>
          <ul className="mt-3 divide-y divide-[rgba(190,75,102,0.12)]">
            {staff.map((m) => (
              <li
                key={m.id}
                className="flex flex-wrap items-center justify-between gap-3 py-3.5"
              >
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-[15px] font-bold text-[#3B232B]">
                      {m.fullName}
                    </span>
                    <span className="rounded-md bg-[#FCF9F7] px-2 py-0.5 font-mono text-[12px] font-semibold text-[#593D46]">
                      @{m.username}
                    </span>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[11.5px] font-bold ${
                        m.role === "ADMIN"
                          ? "bg-[#FAF3E3] text-[#7C5725]"
                          : "bg-[#FCEEF2] text-[#A63A54]"
                      }`}
                    >
                      {m.role === "ADMIN" ? "Admin chính" : "Trợ giảng (T.A)"}
                    </span>
                    {!m.isActive ? (
                      <span className="rounded-full bg-rose-100 px-2 py-0.5 text-[11px] font-bold text-[#A63A54]">
                        Đang khóa
                      </span>
                    ) : null}
                  </div>
                  <p className="mt-1 text-[12.5px] font-medium text-[#593D46]">
                    {m.phone || "Chưa cập nhật SĐT"}
                    {m.email ? ` · ${m.email}` : ""}
                    {m.lastLoginAt
                      ? ` · Đăng nhập gần nhất: ${fmtDateTime(m.lastLoginAt)}`
                      : " · Chưa đăng nhập"}
                  </p>
                </div>

                {m.role === "TEACHER_ASSISTANT" ? (
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => void handleToggleActive(m)}
                      className="inline-flex cursor-pointer items-center gap-1 rounded-xl border border-[rgba(190,75,102,0.22)] bg-[#FCF9F7] px-3 py-1.5 text-[12.5px] font-bold text-[#593D46] hover:bg-[#FCEEF2]"
                    >
                      {m.isActive ? (
                        <>
                          <Lock className="h-3.5 w-3.5" />
                          <span>Khóa</span>
                        </>
                      ) : (
                        <>
                          <Unlock className="h-3.5 w-3.5" />
                          <span>Mở lại</span>
                        </>
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={() => void handleDeleteStaff(m)}
                      className="cursor-pointer rounded-xl border border-rose-200 p-2 text-[#A63A54] hover:bg-rose-50"
                      title="Xóa trợ giảng"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ) : (
                  <span className="text-[12px] font-bold text-[#7C5725]">
                    Tài khoản gốc
                  </span>
                )}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}

/* =========================================================
   3. MODAL NHẬP HÀNG LOẠT HỌC SINH TỪ EXCEL / CSV PASTE
   ========================================================= */

interface BulkCreatedAccount {
  fullName: string;
  username: string;
  password: string;
  phone: string;
  gradeLabel: string;
}

export function AdminBulkImportStudentsModal({
  open,
  courses,
  backendConnected,
  onClose,
  onImported,
  showToast,
}: {
  open: boolean;
  courses: LmsCourse[];
  backendConnected: boolean;
  onClose: () => void;
  onImported: () => void;
  showToast: (msg: string) => void;
}) {
  const [rawLines, setRawLines] = useState("");
  const [courseSlug, setCourseSlug] = useState(courses[0]?.slug || "");
  const [durationDays, setDurationDays] = useState<number>(30);
  const [submitting, setSubmitting] = useState(false);
  const [createdAccounts, setCreatedAccounts] = useState<BulkCreatedAccount[]>(
    [],
  );

  const parsedRows = useMemo(() => {
    return rawLines
      .split(/\r?\n/)
      .map((line) => line.trim())
      .filter(Boolean)
      .map((line) => {
        // Hỗ trợ Copy trực tiếp từ Excel (Tab), CSV (dấu phẩy), hoặc dấu chấm phẩy
        const parts = line.split(/\t|,|;/).map((s) => s.trim());
        return {
          fullName: parts[0] || "",
          phone: parts[1] || "",
          gradeLabel: parts[2] || "Lớp 12 · 2K9",
          email: parts[3] || "",
        };
      })
      .filter((r) => r.fullName.length >= 2);
  }, [rawLines]);

  if (!open) return null;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (parsedRows.length === 0) {
      showToast("Chưa nhận diện được dòng học sinh nào hợp lệ.");
      return;
    }

    setSubmitting(true);
    try {
      if (backendConnected) {
        const res = await apiFetch<{
          count: number;
          created: BulkCreatedAccount[];
        }>("/api/admin/students/bulk-import", {
          method: "POST",
          body: JSON.stringify({
            rows: parsedRows,
            courseSlug: courseSlug || undefined,
            durationDays: durationDays > 0 ? durationDays : undefined,
          }),
        });
        setCreatedAccounts(res.created);
        onImported();
        showToast(`Đã tạo hàng loạt ${res.count} tài khoản học sinh!`);
      }
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Lỗi nhập danh sách.");
    } finally {
      setSubmitting(false);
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
      <div className="editorial-card max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-[24px] bg-[#FFFDFB]">
        <div className="flex items-center justify-between border-b border-[rgba(190,75,102,0.14)] bg-[#FCEEF2]/85 px-6 py-4">
          <div className="flex items-center gap-2">
            <FileSpreadsheet className="h-5 w-5 text-[#BE4B66]" />
            <h3 className="font-sans text-[18px] font-bold text-[#3B232B]">
              Nhập hàng loạt Học sinh từ Excel / CSV
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="cursor-pointer rounded-full p-1 text-[#593D46] hover:bg-white"
            aria-label="Đóng"
          >
            <X className="h-4.5 w-4.5" />
          </button>
        </div>

        <div className="p-6">
          {createdAccounts.length > 0 ? (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-4">
                <p className="text-[14.5px] font-bold text-emerald-900">
                  ✓ Đã tạo thành công {createdAccounts.length} tài khoản học sinh!
                </p>
                <button
                  type="button"
                  onClick={() => {
                    const txt = createdAccounts
                      .map(
                        (a, idx) =>
                          `${idx + 1}. ${a.fullName} | TK: ${a.username} | MK: ${a.password}`,
                      )
                      .join("\n");
                    navigator.clipboard?.writeText(txt);
                    showToast("Đã copy toàn bộ danh sách tài khoản để gửi Zalo lớp!");
                  }}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-[#3B232B] px-3.5 py-2 text-[13px] font-bold text-white"
                >
                  <Copy className="h-3.5 w-3.5" />
                  <span>Copy toàn bộ gửi nhóm Zalo</span>
                </button>
              </div>

              <div className="max-h-72 overflow-y-auto rounded-xl border border-[rgba(190,75,102,0.16)]">
                <table className="w-full text-left text-[13px]">
                  <thead className="bg-[#FCF9F7] font-bold text-[#593D46]">
                    <tr>
                      <th className="px-3 py-2">Họ tên</th>
                      <th className="px-3 py-2">Username</th>
                      <th className="px-3 py-2">Mật khẩu</th>
                      <th className="px-3 py-2">SĐT</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[rgba(190,75,102,0.1)]">
                    {createdAccounts.map((a) => (
                      <tr key={a.username}>
                        <td className="px-3 py-2 font-bold text-[#3B232B]">
                          {a.fullName}
                        </td>
                        <td className="px-3 py-2 font-mono font-bold text-[#A63A54]">
                          {a.username}
                        </td>
                        <td className="px-3 py-2 font-mono font-bold text-emerald-700">
                          {a.password}
                        </td>
                        <td className="px-3 py-2 text-[#593D46]">{a.phone}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setCreatedAccounts([]);
                    setRawLines("");
                  }}
                  className="cursor-pointer rounded-xl border border-[rgba(190,75,102,0.22)] px-4 py-2 text-[13.5px] font-bold text-[#593D46]"
                >
                  Nhập đợt khác
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  className="cursor-pointer rounded-xl bg-[#BE4B66] px-5 py-2 text-[13.5px] font-bold text-white"
                >
                  Xong
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-[13.5px] font-medium text-[#593D46]">
                  Copy trực tiếp từ <strong>Excel / Google Sheets</strong> hoặc dán mỗi dòng 1 học sinh theo thứ tự:{" "}
                  <code className="rounded bg-[#FCEEF2] px-1.5 py-0.5 text-[12px] text-[#A63A54]">
                    Họ tên, SĐT, Lớp, Email (tùy chọn)
                  </code>
                </p>
                <button
                  type="button"
                  onClick={() =>
                    setRawLines(
                      "Nguyễn Minh Thư, 0905123456, Lớp 12 · 2K9, minhthu@gmail.com\nTrần Gia Bảo, 0914222333, Lớp 12 · 2K9\nLê Quỳnh Anh, 0935888999, Lớp 11 · 2K10",
                    )
                  }
                  className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-[rgba(200,159,101,0.5)] bg-[#FAF3E3] px-3 py-1 text-[12px] font-bold text-[#7C5725] hover:bg-[#F3E5C8]"
                >
                  <Sparkles className="h-3 w-3" />
                  <span>Điền 3 dòng mẫu</span>
                </button>
              </div>

              <textarea
                rows={7}
                value={rawLines}
                onChange={(e) => setRawLines(e.target.value)}
                placeholder={
                  "Nguyễn Minh Thư, 0905123456, Lớp 12 · 2K9\nTrần Gia Bảo, 0914222333, Lớp 12 · 2K9"
                }
                className="w-full rounded-xl border border-[rgba(190,75,102,0.24)] bg-[#FCF9F7] p-3.5 font-mono text-[13px] text-[#3B232B]"
              />

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="block text-[12.5px] font-bold text-[#3B232B]">
                    Tự động mở quyền khóa học
                  </label>
                  <select
                    value={courseSlug}
                    onChange={(e) => setCourseSlug(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-[rgba(190,75,102,0.22)] bg-[#FCF9F7] px-3 py-2.5 text-[13.5px] font-semibold text-[#3B232B]"
                  >
                    <option value="">— Chỉ tạo tài khoản miễn phí —</option>
                    {courses.map((c) => (
                      <option key={c.id} value={c.slug}>
                        {c.cohortTag} — {c.title}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-[12.5px] font-bold text-[#3B232B]">
                    Thời hạn học phí mặc định
                  </label>
                  <select
                    value={durationDays}
                    onChange={(e) => setDurationDays(Number(e.target.value))}
                    className="mt-1 w-full rounded-xl border border-[rgba(190,75,102,0.22)] bg-[#FCF9F7] px-3 py-2.5 text-[13.5px] font-semibold text-[#3B232B]"
                  >
                    <option value={30}>30 ngày (1 tháng)</option>
                    <option value={90}>90 ngày (3 tháng)</option>
                    <option value={180}>180 ngày (6 tháng)</option>
                    <option value={365}>365 ngày (Trọn năm)</option>
                    <option value={0}>Không giới hạn thời gian</option>
                  </select>
                </div>
              </div>

              <div className="flex items-center justify-between gap-3 border-t border-[rgba(190,75,102,0.12)] pt-4">
                <span className="inline-flex items-center gap-1.5 text-[13.5px] font-bold text-[#593D46]">
                  <Users className="h-4 w-4 text-[#BE4B66]" />
                  <span>Đã nhận diện: {parsedRows.length} học sinh</span>
                </span>
                <button
                  type="submit"
                  disabled={submitting || parsedRows.length === 0}
                  className="btn-shimmer inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-[#BE4B66] px-5 py-2.5 text-[14px] font-bold text-[#FFFDFB] hover:bg-[#A63A54] disabled:opacity-50"
                >
                  <FileUp className="h-4 w-4" />
                  <span>
                    {submitting
                      ? "Đang tạo tài khoản..."
                      : `Tạo ngay ${parsedRows.length} tài khoản`}
                  </span>
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}

/* =========================================================
   4. MODAL DÁN ĐỀ THÔNG MINH 2 BƯỚC TỪ PDF / WORD (60+ ĐỀ)
   ========================================================= */

const SAMPLE_PDF_PASTE_QUIZ = `2T Chem Class – Cô Thảo Trị Mất Gốc Hóa
ĐỀ ÔN TẬP GIỮA HỌC KÌ I – ĐỀ SỐ 3 Hóa học 11 – Năm học 2026 – 2027 Thời gian làm bài: 45 phút

Phần I: (3 câu; 3 điểm). Trắc nghiệm nhiều lựa chọn.
Câu 1: Hằng số cân bằng KC của một phản ứng thuận nghịch phụ thuộc vào yếu tố nào sau đây?
A. Nồng độ. B. Nhiệt độ. C. Áp suất. D. Chất xúc tác.
................................................................................
Câu 2: Phương trình điện li viết đúng là
A. H2SO4 → 2H+ + SO4− B. NaOH ⇌ Na+ + OH− C. AlCl3 → Al3+ + Cl3- D. HF ⇌ H+ + F-
Câu 3: Cho phương trình: NH3 + H2O ⇌ NH4+ + OH-. Trong phản ứng thuận, theo thuyết Bronsted – Lowry chất nào là base?
A. NH3. B. H2O. C. NH4+. D. OH-.
GV Huỳnh Thị Thu Thảo

Phần II: (1 câu; 1,0 điểm) Trắc nghiệm đúng sai.
Câu 1: Nitric acid là một chất có tính oxi hóa mạnh.
a) Cu không tan trong dung dịch HCl nhưng tan trong dung dịch HNO3 loãng.
b) Cho Al tác dụng với HNO3 đặc, nguội thấy có khí màu nâu đỏ thoát ra.
c) Trong HNO3, nitrogen có số oxi hóa +3.
d) Do có tính oxi hóa mạnh nên HNO3 thường dùng để phá mẫu quặng trong nghiên cứu.

Phần III: (2 câu; 1,0 điểm) Trắc nghiệm trả lời ngắn.
Câu 1: Có 200 mL dung dịch Ba(OH)2 0,05M. Tính giá trị pH?
................................................................................
Câu 2: Trộn 100 mL dung dịch HCl 0,1M với 100 mL dung dịch NaOH 0,1M. Giá trị pH của dung dịch thu được là bao nhiêu?

Phần IV: Tự luận (2,0 điểm).
Câu 1: Cân bằng phản ứng oxi hóa - khử sau bằng phương pháp thăng bằng electron.`;

export function AdminBulkImportQuizModal({
  open,
  quizId,
  quizTitle,
  defaultMode,
  backendConnected,
  onClose,
  onQuestionsAdded,
  onQuizCreated,
  showToast,
}: {
  open: boolean;
  quizId?: string;
  quizTitle?: string;
  defaultMode?: "CREATE_NEW" | "APPEND";
  backendConnected: boolean;
  onClose: () => void;
  onQuestionsAdded?: (quizId: string, added: AdminQuizItem["questions"]) => void;
  onQuizCreated?: (created: AdminQuizItem) => void;
  showToast: (msg: string) => void;
}) {
  const [step, setStep] = useState<"PASTE" | "PREVIEW">("PASTE");
  const [rawText, setRawText] = useState("");
  const [targetMode, setTargetMode] = useState<"CREATE_NEW" | "APPEND">(
    defaultMode ?? (quizId ? "APPEND" : "CREATE_NEW"),
  );
  const [newQuizTitle, setNewQuizTitle] = useState("");
  const [newQuizGrade, setNewQuizGrade] = useState<
    "GRADE_12" | "GRADE_11" | "GRADE_10" | "KHTN"
  >("GRADE_12");
  const [newQuizDuration, setNewQuizDuration] = useState(45);

  const [drafts, setDrafts] = useState<ParsedExamQuestionDraft[]>([]);
  const [essaySectionText, setEssaySectionText] = useState("");
  const [p1Key, setP1Key] = useState("");
  const [p2Key, setP2Key] = useState("");
  const [p3Key, setP3Key] = useState("");
  const [editingDraftId, setEditingDraftId] = useState<string | null>(null);
  const [importing, setImporting] = useState(false);

  useEffect(() => {
    if (open) {
      setStep("PASTE");
      setTargetMode(defaultMode ?? (quizId ? "APPEND" : "CREATE_NEW"));
      setEditingDraftId(null);
    }
  }, [open, defaultMode, quizId]);

  const counts = useMemo(() => {
    let p1 = 0;
    let p2 = 0;
    let p3 = 0;
    let missingP3 = 0;
    for (const d of drafts) {
      if (d.part === "PART_1_MCQ") p1 += 1;
      else if (d.part === "PART_2_TRUE_FALSE") p2 += 1;
      else {
        p3 += 1;
        if (!d.correctAnswer.trim()) missingP3 += 1;
      }
    }
    return { p1, p2, p3, missingP3 };
  }, [drafts]);

  if (!open) return null;

  function handleAnalyzeText() {
    if (rawText.trim().length < 15) {
      showToast(
        "Vui lòng dán nội dung đề từ PDF / Word hoặc bấm 'Dán thử đề mẫu PDF'.",
      );
      return;
    }
    const parsed = parseVietnameseExamText(rawText);
    if (parsed.questions.length === 0) {
      showToast(
        "Chưa nhận diện được câu hỏi nào (hãy đảm bảo trong đề có 'Câu 1:', 'Câu 2:', ...).",
      );
      return;
    }
    setDrafts(parsed.questions);
    setEssaySectionText(parsed.essaySectionText);
    setNewQuizTitle(
      parsed.detectedTitle ||
        `Đề luyện Hóa ${parsed.detectedGrade === "GRADE_11" ? "11" : parsed.detectedGrade === "GRADE_10" ? "10" : parsed.detectedGrade === "KHTN" ? "KHTN 9" : "12"} mới`,
    );
    setNewQuizGrade(parsed.detectedGrade);
    setNewQuizDuration(parsed.detectedDurationMin || 45);
    setP1Key("");
    setP2Key("");
    setP3Key("");
    setEditingDraftId(null);
    setStep("PREVIEW");
  }

  function updateDraft(
    tempId: string,
    updater: (prev: ParsedExamQuestionDraft) => ParsedExamQuestionDraft,
  ) {
    setDrafts((prev) =>
      prev.map((d) => (d.tempId === tempId ? updater(d) : d)),
    );
  }

  function removeDraft(tempId: string) {
    setDrafts((prev) => prev.filter((d) => d.tempId !== tempId));
    if (editingDraftId === tempId) setEditingDraftId(null);
  }

  async function handleSaveImported() {
    if (drafts.length === 0) {
      showToast("Không còn câu hỏi nào để lưu.");
      return;
    }
    const effectiveMode = quizId ? targetMode : "CREATE_NEW";
    if (effectiveMode === "CREATE_NEW" && newQuizTitle.trim().length < 3) {
      showToast("Vui lòng nhập Tên đề luyện (ít nhất 3 ký tự).");
      return;
    }

    const payloadQuestions = drafts.map((d) => ({
      part: d.part,
      prompt: d.prompt.trim(),
      optionsJson:
        d.part === "PART_1_MCQ"
          ? d.mcqOptions
          : d.part === "PART_2_TRUE_FALSE"
            ? d.tfItems
            : undefined,
      correctAnswer:
        d.part === "PART_2_TRUE_FALSE"
          ? null
          : d.correctAnswer.trim() || null,
      explanation: d.explanation.trim() || null,
      points: d.points,
    }));

    setImporting(true);
    try {
      if (backendConnected) {
        if (effectiveMode === "CREATE_NEW") {
          const createdRes = await apiFetch<{ quiz: AdminQuizItem }>(
            "/api/admin/quizzes",
            {
              method: "POST",
              body: JSON.stringify({
                title: newQuizTitle.trim(),
                grade: newQuizGrade,
                durationMin: Number(newQuizDuration) || 45,
                isPublic: true,
              }),
            },
          );
          const bulkRes = await apiFetch<{
            importedCount: number;
            questions: AdminQuizItem["questions"];
          }>(`/api/admin/quizzes/${createdRes.quiz.id}/bulk-questions`, {
            method: "POST",
            body: JSON.stringify({ questions: payloadQuestions }),
          });
          onQuizCreated?.({
            ...createdRes.quiz,
            questions: bulkRes.questions,
          });
          setRawText("");
          setDrafts([]);
          onClose();
          showToast(
            `Đã tạo bộ đề "${createdRes.quiz.title}" kèm ${bulkRes.importedCount} câu hỏi!`,
          );
        } else if (quizId) {
          const bulkRes = await apiFetch<{
            importedCount: number;
            questions: AdminQuizItem["questions"];
          }>(`/api/admin/quizzes/${quizId}/bulk-questions`, {
            method: "POST",
            body: JSON.stringify({ questions: payloadQuestions }),
          });
          onQuestionsAdded?.(quizId, bulkRes.questions);
          setRawText("");
          setDrafts([]);
          onClose();
          showToast(
            `Đã lưu ${bulkRes.importedCount} câu hỏi vào đề "${quizTitle}"!`,
          );
        }
      }
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Lỗi khi lưu bộ đề.");
    } finally {
      setImporting(false);
    }
  }

  let p1Counter = 0;
  let p2Counter = 0;
  let p3Counter = 0;

  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#3B232B]/50 p-3 backdrop-blur-xs sm:p-4"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="editorial-card flex max-h-[92vh] w-full max-w-4xl flex-col overflow-hidden rounded-[24px] bg-[#FFFDFB]">
        {/* Header */}
        <div className="flex shrink-0 items-center justify-between gap-3 border-b border-[rgba(190,75,102,0.14)] bg-[#FCEEF2]/85 px-6 py-4">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <Wand2 className="h-4.5 w-4.5 text-[#BE4B66]" />
              <h3 className="truncate font-sans text-[17.5px] font-bold text-[#3B232B]">
                Dán đề thông minh từ PDF / Word (Chuẩn 3 phần)
              </h3>
            </div>
            <div className="mt-1 flex flex-wrap items-center gap-2 text-[12px] font-bold">
              <span
                className={
                  step === "PASTE" ? "text-[#A63A54]" : "text-emerald-700"
                }
              >
                {step === "PASTE" ? "●" : "✓"} Bước 1: Dán nguyên văn PDF/Word
              </span>
              <span className="text-[#8C5A68]">→</span>
              <span
                className={
                  step === "PREVIEW" ? "text-[#A63A54]" : "text-[#8C5A68]"
                }
              >
                {step === "PREVIEW" ? "●" : "○"} Bước 2: Điền Key nhanh &amp; Xem
                trước công thức
              </span>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="cursor-pointer rounded-full p-1.5 text-[#593D46] hover:bg-white"
            aria-label="Đóng"
          >
            <X className="h-4.5 w-4.5" />
          </button>
        </div>

        {/* Body */}
        {step === "PASTE" ? (
          <div className="flex-1 space-y-4 overflow-y-auto p-6">
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[rgba(200,159,101,0.45)] bg-[#FAF3E3]/70 px-4 py-3.5 text-[13px] font-medium text-[#593D46]">
              <div className="space-y-1">
                <p className="font-bold text-[#7C5725]">
                  Chỉ cần mở file PDF đề của Cô → Ctrl + A → Ctrl + C → Ctrl + V thẳng vào ô dưới!
                </p>
                <p className="text-[12.5px]">
                  Hệ thống <strong>tự xóa tiêu đề trang, tên GV, dấu chấm viết tay</strong>, tự tách{" "}
                  <strong>Phần I (A/B/C/D cùng 1 dòng)</strong>, <strong>Phần II (a/b/c/d)</strong>,{" "}
                  <strong>Phần III</strong> và tách riêng <strong>Phần IV Tự luận</strong>.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setRawText(SAMPLE_PDF_PASTE_QUIZ)}
                className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-full bg-[#3B232B] px-3.5 py-1.5 text-[12px] font-bold text-[#FFFDFB] hover:bg-[#593D46]"
              >
                <Sparkles className="h-3.5 w-3.5" />
                <span>Dán thử đề mẫu PDF</span>
              </button>
            </div>

            <textarea
              rows={14}
              value={rawText}
              onChange={(e) => setRawText(e.target.value)}
              placeholder="Nhấn Ctrl + V để dán nguyên văn đề Hóa từ file PDF hoặc Word vào đây..."
              className="w-full rounded-2xl border border-[rgba(190,75,102,0.24)] bg-[#FCF9F7] p-4 font-mono text-[13px] leading-relaxed text-[#3B232B] focus:border-[#BE4B66] focus:outline-none"
            />

            <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
              <span className="text-[12.5px] font-medium text-[#8C5A68]">
                {rawText.trim().length > 0
                  ? `Đã dán ${rawText.trim().length.toLocaleString("vi-VN")} ký tự`
                  : "Chưa có dữ liệu — có thể thử với nút Dán thử đề mẫu PDF ở trên"}
              </span>
              <div className="flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={onClose}
                  className="cursor-pointer rounded-xl border border-[rgba(190,75,102,0.22)] px-4 py-2.5 text-[13.5px] font-bold text-[#593D46]"
                >
                  Hủy
                </button>
                <button
                  type="button"
                  disabled={rawText.trim().length < 15}
                  onClick={handleAnalyzeText}
                  className="btn-shimmer inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-[#BE4B66] px-5 py-2.5 text-[14px] font-bold text-[#FFFDFB] hover:bg-[#A63A54] disabled:opacity-50"
                >
                  <span>Phân tích &amp; Xem trước</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>
        ) : (
          <>
            <div className="flex-1 space-y-5 overflow-y-auto p-5 sm:p-6">
              {/* Target destination: Create New Quiz vs Append */}
              <div className="rounded-2xl border border-[rgba(190,75,102,0.18)] bg-[#FCF9F7] p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="text-[13px] font-bold text-[#3B232B]">
                    Nơi lưu {drafts.length} câu hỏi vừa tách:
                  </p>
                  {quizId ? (
                    <div className="flex flex-wrap gap-1.5">
                      <button
                        type="button"
                        onClick={() => setTargetMode("CREATE_NEW")}
                        className={`cursor-pointer rounded-full px-3 py-1 text-[12px] font-bold transition-colors ${
                          targetMode === "CREATE_NEW"
                            ? "bg-[#BE4B66] text-white"
                            : "border border-[rgba(190,75,102,0.22)] bg-white text-[#593D46]"
                        }`}
                      >
                        + Tạo bộ đề mới
                      </button>
                      <button
                        type="button"
                        onClick={() => setTargetMode("APPEND")}
                        className={`cursor-pointer rounded-full px-3 py-1 text-[12px] font-bold transition-colors ${
                          targetMode === "APPEND"
                            ? "bg-[#3B232B] text-white"
                            : "border border-[rgba(190,75,102,0.22)] bg-white text-[#593D46]"
                        }`}
                      >
                        Thêm vào đề đang chọn ({quizTitle?.slice(0, 28)}...)
                      </button>
                    </div>
                  ) : null}
                </div>

                {!quizId || targetMode === "CREATE_NEW" ? (
                  <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-12">
                    <input
                      type="text"
                      value={newQuizTitle}
                      onChange={(e) => setNewQuizTitle(e.target.value)}
                      placeholder="Tên bộ đề luyện (hệ thống tự nhận diện)"
                      className="rounded-xl border border-[rgba(190,75,102,0.22)] bg-white px-3.5 py-2 text-[13.5px] font-bold text-[#3B232B] sm:col-span-7"
                    />
                    <select
                      value={newQuizGrade}
                      onChange={(e) =>
                        setNewQuizGrade(
                          e.target.value as
                            | "GRADE_12"
                            | "GRADE_11"
                            | "GRADE_10"
                            | "KHTN",
                        )
                      }
                      className="rounded-xl border border-[rgba(190,75,102,0.22)] bg-white px-3 py-2 text-[13px] font-bold text-[#3B232B] sm:col-span-3"
                    >
                      <option value="GRADE_12">Hóa 12</option>
                      <option value="GRADE_11">Hóa 11</option>
                      <option value="GRADE_10">Hóa 10</option>
                      <option value="KHTN">KHTN 9</option>
                    </select>
                    <div className="relative sm:col-span-2">
                      <input
                        type="number"
                        min={5}
                        max={180}
                        value={newQuizDuration}
                        onChange={(e) =>
                          setNewQuizDuration(Number(e.target.value))
                        }
                        className="w-full rounded-xl border border-[rgba(190,75,102,0.22)] bg-white py-2 pr-10 pl-3 text-[13px] font-bold text-[#3B232B]"
                      />
                      <span className="pointer-events-none absolute top-1/2 right-2.5 -translate-y-1/2 text-[11px] font-bold text-[#8C5A68]">
                        phút
                      </span>
                    </div>
                  </div>
                ) : (
                  <p className="mt-2 text-[13px] font-semibold text-[#A63A54]">
                    Sẽ nối thêm {drafts.length} câu hỏi vào cuối bộ đề:{" "}
                    <strong>{quizTitle}</strong>
                  </p>
                )}

                {/* Detected summary badges */}
                <div className="mt-3 flex flex-wrap items-center gap-2 text-[12px] font-bold">
                  <span className="rounded-full bg-[#FCEEF2] px-2.5 py-0.5 text-[#A63A54]">
                    Phần I (TN): {counts.p1} câu
                  </span>
                  <span className="rounded-full bg-sky-50 px-2.5 py-0.5 text-sky-800">
                    Phần II (Đ/S): {counts.p2} câu
                  </span>
                  <span className="rounded-full bg-[#FAF3E3] px-2.5 py-0.5 text-[#7C5725]">
                    Phần III (Trả lời ngắn): {counts.p3} câu
                  </span>
                  {counts.missingP3 > 0 ? (
                    <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2.5 py-0.5 text-amber-900">
                      <AlertCircle className="h-3.5 w-3.5" />
                      <span>
                        Còn {counts.missingP3} câu Phần III chưa có đáp số
                      </span>
                    </span>
                  ) : null}
                </div>

                {essaySectionText ? (
                  <div className="mt-3 flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50/90 px-3 py-2 text-[12px] font-medium text-amber-900">
                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" />
                    <span>
                      <strong>Đã tự động tách riêng Phần IV (Tự luận)</strong> để
                      không bị dính vào Phần III trắc nghiệm chấm tự động.
                    </span>
                  </div>
                ) : null}
              </div>

              {/* Quick Answer Key Bar */}
              <div className="rounded-2xl border border-[rgba(200,159,101,0.45)] bg-[#FAF3E3]/55 p-4">
                <p className="text-[13.5px] font-bold text-[#7C5725]">
                  ⚡ Nhập nhanh Bảng đáp án (Key) — điền 1 dòng cho cả phần rồi bấm Áp dụng (hoặc bấm trực tiếp từng câu bên dưới):
                </p>
                <div className="mt-3 space-y-2">
                  {counts.p1 > 0 ? (
                    <div className="flex flex-col gap-2 sm:flex-row">
                      <input
                        type="text"
                        value={p1Key}
                        onChange={(e) => setP1Key(e.target.value)}
                        placeholder="Key Phần I (vd: 1B 2C 3C 4D 5A 6A 7A 8B 9B 10A 11B 12B hoặc BCCDA...)"
                        className="flex-1 rounded-xl border border-[rgba(190,75,102,0.22)] bg-white px-3 py-2 text-[13px] font-semibold text-[#3B232B]"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          if (!p1Key.trim()) return;
                          setDrafts((prev) => applyPart1AnswerKey(prev, p1Key));
                          showToast("Đã áp dụng Key đáp án Phần I!");
                        }}
                        className="shrink-0 cursor-pointer rounded-xl bg-[#3B232B] px-3.5 py-2 text-[12.5px] font-bold text-white hover:bg-[#593D46]"
                      >
                        Áp Key Phần I
                      </button>
                    </div>
                  ) : null}

                  {counts.p2 > 0 ? (
                    <div className="flex flex-col gap-2 sm:flex-row">
                      <input
                        type="text"
                        value={p2Key}
                        onChange={(e) => setP2Key(e.target.value)}
                        placeholder="Key Phần II (vd: 1: SSĐĐ, 2: ĐSSĐ hoặc SSĐĐ ĐSSĐ)"
                        className="flex-1 rounded-xl border border-[rgba(190,75,102,0.22)] bg-white px-3 py-2 text-[13px] font-semibold text-[#3B232B]"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          if (!p2Key.trim()) return;
                          setDrafts((prev) => applyPart2AnswerKey(prev, p2Key));
                          showToast("Đã áp dụng Key Đúng/Sai Phần II!");
                        }}
                        className="shrink-0 cursor-pointer rounded-xl bg-[#3B232B] px-3.5 py-2 text-[12.5px] font-bold text-white hover:bg-[#593D46]"
                      >
                        Áp Key Phần II
                      </button>
                    </div>
                  ) : null}

                  {counts.p3 > 0 ? (
                    <div className="flex flex-col gap-2 sm:flex-row">
                      <input
                        type="text"
                        value={p3Key}
                        onChange={(e) => setP3Key(e.target.value)}
                        placeholder="Key Phần III cách nhau bằng dấu | (vd: 1: 13 | 2: 7 | 3: 0.78 | 4: 0.74)"
                        className="flex-1 rounded-xl border border-[rgba(190,75,102,0.22)] bg-white px-3 py-2 text-[13px] font-semibold text-[#3B232B]"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          if (!p3Key.trim()) return;
                          setDrafts((prev) => applyPart3AnswerKey(prev, p3Key));
                          showToast("Đã áp dụng đáp số Phần III!");
                        }}
                        className="shrink-0 cursor-pointer rounded-xl bg-[#3B232B] px-3.5 py-2 text-[12.5px] font-bold text-white hover:bg-[#593D46]"
                      >
                        Áp Key Phần III
                      </button>
                    </div>
                  ) : null}
                </div>
              </div>

              {/* Editable Question Preview List */}
              <div className="space-y-3">
                {drafts.map((q) => {
                  const numInPart =
                    q.part === "PART_1_MCQ"
                      ? ++p1Counter
                      : q.part === "PART_2_TRUE_FALSE"
                        ? ++p2Counter
                        : ++p3Counter;
                  const isEditing = editingDraftId === q.tempId;

                  return (
                    <div
                      key={q.tempId}
                      className="rounded-2xl border border-[rgba(190,75,102,0.16)] bg-white p-4 shadow-2xs"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex flex-wrap items-center gap-2">
                          <span
                            className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                              q.part === "PART_1_MCQ"
                                ? "bg-[#FCEEF2] text-[#A63A54]"
                                : q.part === "PART_2_TRUE_FALSE"
                                  ? "bg-sky-50 text-sky-800"
                                  : "bg-[#FAF3E3] text-[#7C5725]"
                            }`}
                          >
                            {q.part === "PART_1_MCQ"
                              ? `Phần I · Câu ${numInPart}`
                              : q.part === "PART_2_TRUE_FALSE"
                                ? `Phần II · Câu ${numInPart}`
                                : `Phần III · Câu ${numInPart}`}
                          </span>
                          {q.part === "PART_1_MCQ" ? (
                            <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-bold text-emerald-700">
                              Đáp án: {q.correctAnswer}
                            </span>
                          ) : null}
                        </div>

                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() =>
                              setEditingDraftId(isEditing ? null : q.tempId)
                            }
                            className={`inline-flex cursor-pointer items-center gap-1 rounded-lg px-2 py-1 text-[11.5px] font-bold ${
                              isEditing
                                ? "bg-[#BE4B66] text-white"
                                : "border border-[rgba(190,75,102,0.2)] text-[#593D46] hover:bg-[#FCEEF2]"
                            }`}
                          >
                            <Pencil className="h-3 w-3" />
                            <span>{isEditing ? "Xong" : "Sửa chữ"}</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => removeDraft(q.tempId)}
                            className="cursor-pointer rounded-lg p-1.5 text-[#A63A54] hover:bg-rose-50"
                            title="Xóa câu này khỏi danh sách nhập"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>

                      {/* Prompt */}
                      {isEditing ? (
                        <textarea
                          rows={2}
                          value={q.prompt}
                          onChange={(e) =>
                            updateDraft(q.tempId, (prev) => ({
                              ...prev,
                              prompt: e.target.value,
                            }))
                          }
                          className="mt-2.5 w-full rounded-xl border border-[rgba(190,75,102,0.24)] bg-[#FCF9F7] p-2.5 text-[13.5px] font-medium text-[#3B232B]"
                        />
                      ) : (
                        <p className="mt-2 text-[14px] leading-relaxed font-semibold text-[#3B232B]">
                          <ChemText text={q.prompt} />
                        </p>
                      )}

                      {/* Part I Options */}
                      {q.part === "PART_1_MCQ" && q.mcqOptions ? (
                        <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
                          {q.mcqOptions.map((opt, oIdx) => {
                            const isCorrect = q.correctAnswer === opt.key;
                            return isEditing ? (
                              <div
                                key={opt.key}
                                className="flex items-center gap-1.5"
                              >
                                <span className="font-bold text-[#A63A54]">
                                  {opt.key}.
                                </span>
                                <input
                                  type="text"
                                  value={opt.text}
                                  onChange={(e) =>
                                    updateDraft(q.tempId, (prev) => ({
                                      ...prev,
                                      mcqOptions: prev.mcqOptions?.map(
                                        (item, idx) =>
                                          idx === oIdx
                                            ? { ...item, text: e.target.value }
                                            : item,
                                      ),
                                    }))
                                  }
                                  className="flex-1 rounded-lg border border-[rgba(190,75,102,0.2)] bg-[#FCF9F7] px-2.5 py-1.5 text-[13px]"
                                />
                              </div>
                            ) : (
                              <button
                                key={opt.key}
                                type="button"
                                onClick={() =>
                                  updateDraft(q.tempId, (prev) => ({
                                    ...prev,
                                    correctAnswer: opt.key,
                                  }))
                                }
                                className={`flex cursor-pointer items-center gap-2 rounded-xl border px-3 py-2 text-left text-[13px] transition-colors ${
                                  isCorrect
                                    ? "border-emerald-400 bg-emerald-50 font-bold text-emerald-900"
                                    : "border-[rgba(190,75,102,0.16)] bg-[#FCF9F7] font-medium text-[#3B232B] hover:border-[#BE4B66]"
                                }`}
                              >
                                <span
                                  className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[11.5px] font-bold ${
                                    isCorrect
                                      ? "bg-emerald-600 text-white"
                                      : "bg-white text-[#593D46]"
                                  }`}
                                >
                                  {opt.key}
                                </span>
                                <span className="min-w-0 flex-1">
                                  <ChemText text={opt.text} />
                                </span>
                              </button>
                            );
                          })}
                        </div>
                      ) : null}

                      {/* Part II Statements */}
                      {q.part === "PART_2_TRUE_FALSE" && q.tfItems ? (
                        <div className="mt-3 space-y-2">
                          {q.tfItems.map((it, sIdx) => (
                            <div
                              key={it.key}
                              className="flex items-start justify-between gap-2.5 rounded-xl border border-[rgba(190,75,102,0.14)] bg-[#FCF9F7] px-3 py-2 text-[13px]"
                            >
                              {isEditing ? (
                                <input
                                  type="text"
                                  value={it.text}
                                  onChange={(e) =>
                                    updateDraft(q.tempId, (prev) => ({
                                      ...prev,
                                      tfItems: prev.tfItems?.map((row, idx) =>
                                        idx === sIdx
                                          ? { ...row, text: e.target.value }
                                          : row,
                                      ),
                                    }))
                                  }
                                  className="flex-1 rounded-lg border border-[rgba(190,75,102,0.2)] bg-white px-2.5 py-1 text-[13px]"
                                />
                              ) : (
                                <p className="flex-1 font-medium text-[#3B232B]">
                                  <strong className="text-[#A63A54]">
                                    {it.key})
                                  </strong>{" "}
                                  <ChemText text={it.text} />
                                </p>
                              )}
                              <button
                                type="button"
                                onClick={() =>
                                  updateDraft(q.tempId, (prev) => ({
                                    ...prev,
                                    tfItems: prev.tfItems?.map((row, idx) =>
                                      idx === sIdx
                                        ? { ...row, isTrue: !row.isTrue }
                                        : row,
                                    ),
                                  }))
                                }
                                className={`shrink-0 cursor-pointer rounded-full px-3 py-1 text-[11.5px] font-bold transition-colors ${
                                  it.isTrue
                                    ? "bg-emerald-600 text-white"
                                    : "bg-rose-600 text-white"
                                }`}
                              >
                                {it.isTrue ? "Đúng" : "Sai"}
                              </button>
                            </div>
                          ))}
                        </div>
                      ) : null}

                      {/* Part III Short Answer */}
                      {q.part === "PART_3_SHORT_ANSWER" ? (
                        <div className="mt-3 flex flex-wrap items-center gap-2">
                          <label className="text-[12.5px] font-bold text-[#7C5725]">
                            Đáp số chuẩn:
                          </label>
                          <input
                            type="text"
                            value={q.correctAnswer}
                            onChange={(e) =>
                              updateDraft(q.tempId, (prev) => ({
                                ...prev,
                                correctAnswer: e.target.value,
                              }))
                            }
                            placeholder="Nhập số (vd: 13 hoặc 0.78)"
                            className={`w-52 rounded-xl border px-3 py-1.5 text-[13.5px] font-bold ${
                              q.correctAnswer.trim()
                                ? "border-emerald-300 bg-emerald-50/70 text-emerald-900"
                                : "border-amber-300 bg-amber-50 text-amber-900"
                            }`}
                          />
                        </div>
                      ) : null}

                      {/* Explanation when editing */}
                      {isEditing ? (
                        <input
                          type="text"
                          value={q.explanation}
                          onChange={(e) =>
                            updateDraft(q.tempId, (prev) => ({
                              ...prev,
                              explanation: e.target.value,
                            }))
                          }
                          placeholder="Lời giải chi tiết của Cô (tùy chọn — có thể bổ sung sau)"
                          className="mt-2.5 w-full rounded-xl border border-[rgba(190,75,102,0.2)] bg-[#FCF9F7] px-3 py-1.5 text-[12.5px]"
                        />
                      ) : q.explanation ? (
                        <p className="mt-2 text-[12px] font-medium text-[#593D46]">
                          <strong className="text-[#7C5725]">Lời giải:</strong>{" "}
                          <ChemText text={q.explanation} />
                        </p>
                      ) : null}
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Sticky Footer */}
            <div className="flex shrink-0 flex-wrap items-center justify-between gap-3 border-t border-[rgba(190,75,102,0.14)] bg-[#FCF9F7] px-6 py-4">
              <button
                type="button"
                onClick={() => setStep("PASTE")}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-[rgba(190,75,102,0.22)] bg-white px-4 py-2 text-[13px] font-bold text-[#593D46] hover:bg-[#FCEEF2]"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                <span>Quay lại dán lại</span>
              </button>

              <button
                type="button"
                disabled={importing || drafts.length === 0}
                onClick={() => void handleSaveImported()}
                className="btn-shimmer inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-[#BE4B66] px-5 py-2.5 text-[14px] font-bold text-[#FFFDFB] hover:bg-[#A63A54] disabled:opacity-50"
              >
                <FileUp className="h-4 w-4" />
                <span>
                  {importing
                    ? "Đang lưu bộ đề..."
                    : !quizId || targetMode === "CREATE_NEW"
                      ? `Tạo bộ đề mới & Lưu ${drafts.length} câu`
                      : `Lưu ${drafts.length} câu vào đề`}
                </span>
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

/* =========================================================
   5. MODAL TẠO HÀNG LOẠT PHIẾU BÁO CÁO PHỤ HUYNH CHO CẢ LỚP
   ========================================================= */

interface BulkCreatedReportItem {
  id: string;
  shareToken: string;
  monthLabel: string;
  studentId: string;
  studentName: string;
  phone: string;
  parentPhone: string;
  percent: number;
  averageQuizScore: number | null;
}

export function AdminBulkParentReportModal({
  open,
  courses,
  backendConnected,
  onClose,
  onCreated,
  showToast,
}: {
  open: boolean;
  courses: LmsCourse[];
  backendConnected: boolean;
  onClose: () => void;
  onCreated: () => void;
  showToast: (msg: string) => void;
}) {
  const [courseSlug, setCourseSlug] = useState(courses[0]?.slug || "");
  const [monthLabel, setMonthLabel] = useState(() => {
    const now = new Date();
    return `Tháng ${now.getMonth() + 1}/${now.getFullYear()}`;
  });
  const [teacherComment, setTeacherComment] = useState(
    "Con theo bài khá đều đặn trong tháng vừa qua, nắm chắc kiến thức trọng tâm trên lớp. Phụ huynh nhắc con ôn thêm phần câu hỏi Đúng/Sai và hoàn thành đủ đề luyện 3 phần trên web nhé!",
  );
  const [attendanceNote, setAttendanceNote] = useState(
    "Tham gia học đầy đủ và hoàn thành bài tập đúng hạn.",
  );
  const [targetGoal, setTargetGoal] = useState(
    "Giữ vững phong độ 8.5–9+ và tăng tốc giải đề chuẩn Bộ GD.",
  );
  const [submitting, setSubmitting] = useState(false);
  const [createdReports, setCreatedReports] = useState<BulkCreatedReportItem[]>(
    [],
  );

  if (!open) return null;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const targetSlug = courseSlug || courses[0]?.slug;
    if (!targetSlug || submitting) return;
    setSubmitting(true);
    try {
      if (backendConnected) {
        const res = await apiFetch<{
          count: number;
          courseTitle: string;
          reports: BulkCreatedReportItem[];
        }>("/api/admin/reports/bulk", {
          method: "POST",
          body: JSON.stringify({
            courseSlug: targetSlug,
            monthLabel: monthLabel.trim(),
            teacherComment: teacherComment.trim(),
            attendanceNote: attendanceNote.trim() || undefined,
            targetGoal: targetGoal.trim() || undefined,
          }),
        });
        setCreatedReports(res.reports);
        onCreated();
        showToast(
          `Đã tạo hàng loạt ${res.count} phiếu báo cáo tháng cho lớp "${res.courseTitle}"!`,
        );
      }
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : "Không thể tạo hàng loạt phiếu.",
      );
    } finally {
      setSubmitting(false);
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
      <div className="editorial-card max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-[24px] bg-[#FFFDFB]">
        <div className="flex items-center justify-between border-b border-[rgba(190,75,102,0.14)] bg-[#FCEEF2]/85 px-6 py-4">
          <div className="flex items-center gap-2">
            <FileHeart className="h-5 w-5 text-[#BE4B66]" />
            <h3 className="font-sans text-[18px] font-bold text-[#3B232B]">
              Tạo hàng loạt Phiếu báo cáo Phụ huynh cho cả lớp
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="cursor-pointer rounded-full p-1 text-[#593D46] hover:bg-white"
            aria-label="Đóng"
          >
            <X className="h-4.5 w-4.5" />
          </button>
        </div>

        <div className="p-6">
          {createdReports.length > 0 ? (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-4">
                <p className="text-[14.5px] font-bold text-emerald-900">
                  ✓ Đã lập xong {createdReports.length} phiếu báo cáo kèm biểu đồ tiến bộ theo tháng!
                </p>
                <button
                  type="button"
                  onClick={() => {
                    const origin =
                      typeof window !== "undefined"
                        ? window.location.origin
                        : "https://2t-chem-class.vercel.app";
                    const txt = createdReports
                      .map(
                        (r, idx) =>
                          `${idx + 1}. ${r.studentName}${r.parentPhone ? ` (PH: ${r.parentPhone})` : ""}: ${origin}/bao-cao/${r.shareToken}`,
                      )
                      .join("\n");
                    navigator.clipboard?.writeText(txt);
                    showToast("Đã copy toàn bộ link phiếu để gửi Zalo Phụ huynh!");
                  }}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-[#3B232B] px-3.5 py-2 text-[13px] font-bold text-white"
                >
                  <Copy className="h-3.5 w-3.5" />
                  <span>Copy toàn bộ link gửi Zalo</span>
                </button>
              </div>

              <ul className="max-h-72 divide-y divide-[rgba(190,75,102,0.12)] overflow-y-auto rounded-xl border border-[rgba(190,75,102,0.16)] bg-[#FCF9F7]">
                {createdReports.map((r) => (
                  <li
                    key={r.id}
                    className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 text-[13px]"
                  >
                    <div>
                      <p className="font-bold text-[#3B232B]">{r.studentName}</p>
                      <p className="text-[12px] font-medium text-[#593D46]">
                        Tiến độ: {r.percent}%
                        {r.averageQuizScore !== null
                          ? ` · Điểm TB: ${r.averageQuizScore}/10`
                          : ""}
                        {r.parentPhone ? ` · SĐT PH: ${r.parentPhone}` : ""}
                      </p>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => {
                          const url = `${window.location.origin}/bao-cao/${r.shareToken}`;
                          navigator.clipboard?.writeText(url);
                          showToast(`Đã copy link phiếu của ${r.studentName}!`);
                        }}
                        className="inline-flex cursor-pointer items-center gap-1 rounded-lg bg-[#3B232B] px-2.5 py-1 text-[11.5px] font-bold text-white"
                      >
                        <Copy className="h-3 w-3" />
                        <span>Copy</span>
                      </button>
                      <a
                        href={`/bao-cao/${r.shareToken}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 rounded-lg bg-[#BE4B66] px-2.5 py-1 text-[11.5px] font-bold text-white"
                      >
                        <ExternalLink className="h-3 w-3" />
                        <span>Mở</span>
                      </a>
                    </div>
                  </li>
                ))}
              </ul>

              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setCreatedReports([])}
                  className="cursor-pointer rounded-xl border border-[rgba(190,75,102,0.22)] px-4 py-2 text-[13.5px] font-bold text-[#593D46]"
                >
                  Tạo cho lớp khác
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  className="cursor-pointer rounded-xl bg-[#BE4B66] px-5 py-2 text-[13.5px] font-bold text-white"
                >
                  Xong
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <p className="text-[13.5px] leading-relaxed font-medium text-[#593D46]">
                Hệ thống sẽ tự động kéo <strong>% hoàn thành video</strong>,{" "}
                <strong>điểm luyện đề 3 phần</strong> và{" "}
                <strong>biểu đồ cột tiến bộ theo từng tháng</strong> của riêng từng học sinh trong lớp đã chọn để lập phiếu trong 1 chạm.
              </p>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="block text-[13px] font-bold text-[#3B232B]">
                    Chọn lớp / khóa học *
                  </label>
                  <select
                    value={courseSlug || courses[0]?.slug || ""}
                    onChange={(e) => setCourseSlug(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-[rgba(190,75,102,0.22)] bg-[#FCF9F7] px-3 py-2.5 text-[13.5px] font-semibold text-[#3B232B]"
                  >
                    {courses.map((c) => (
                      <option key={c.id} value={c.slug}>
                        {c.cohortTag} — {c.title}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-[13px] font-bold text-[#3B232B]">
                    Kỳ báo cáo *
                  </label>
                  <input
                    type="text"
                    required
                    value={monthLabel}
                    onChange={(e) => setMonthLabel(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-[rgba(190,75,102,0.22)] bg-[#FCF9F7] px-3.5 py-2.5 text-[14px] font-semibold text-[#3B232B]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[13px] font-bold text-[#3B232B]">
                  Nhận xét chung của Cô Thảo cho cả lớp *
                </label>
                <textarea
                  rows={3}
                  required
                  value={teacherComment}
                  onChange={(e) => setTeacherComment(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-[rgba(190,75,102,0.22)] bg-[#FCF9F7] p-3 text-[13.5px] font-medium text-[#3B232B]"
                />
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="block text-[13px] font-bold text-[#3B232B]">
                    Ghi chú chuyên cần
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

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={onClose}
                  className="cursor-pointer rounded-xl border border-[rgba(190,75,102,0.22)] px-4 py-2 text-[13.5px] font-bold text-[#593D46]"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="btn-shimmer inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-[#BE4B66] px-5 py-2.5 text-[14px] font-bold text-white hover:bg-[#A63A54] disabled:opacity-60"
                >
                  <FileHeart className="h-4 w-4" />
                  <span>
                    {submitting
                      ? "Đang tổng hợp & tạo phiếu..."
                      : "Tạo hàng loạt phiếu cho cả lớp"}
                  </span>
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
