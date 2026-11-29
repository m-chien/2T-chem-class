"use client";

import { useEffect, useState } from "react";
import {
  Check,
  CheckCircle2,
  Clock,
  Copy,
  Loader2,
  MessageCircle,
  QrCode,
  RefreshCw,
  ShieldCheck,
  X,
  XCircle,
} from "lucide-react";
import { apiFetch } from "@/lib/api";

interface CheckoutOrderResponse {
  order: {
    id: string;
    orderCode: string;
    courseId: string;
    courseTitle: string;
    courseSlug: string;
    amount: number;
    durationDays: number;
    status: "PENDING" | "PAID" | "EXPIRED" | "CANCELLED";
  };
  vietQr: {
    qrUrl: string | null;
    bankName: string;
    bankBin: string;
    bankAccountNo: string;
    bankAccountName: string;
    transferMemo: string;
    zaloUrl: string;
    hotlineDisplay: string;
    webhookEnabled: boolean;
  };
}

interface CourseCheckoutModalProps {
  course: { id: string; title: string; slug: string } | null;
  onClose: () => void;
  onPaidSuccess: () => void;
}

const PLANS = [
  { days: 30, label: "1 tháng (30 ngày)", badge: "Linh hoạt" },
  { days: 90, label: "3 tháng (90 ngày)", badge: "Tiết kiệm 10%" },
  { days: 180, label: "1 học kỳ (180 ngày)", badge: "Tiết kiệm 15%" },
  { days: 365, label: "Cả năm (365 ngày)", badge: "Tiết kiệm 20%" },
];

export function CourseCheckoutModal({
  course,
  onClose,
  onPaidSuccess,
}: CourseCheckoutModalProps) {
  const [durationDays, setDurationDays] = useState<number>(30);
  const [orderNonce, setOrderNonce] = useState<number>(0);
  const [cancelling, setCancelling] = useState(false);
  const [cancelledMsg, setCancelledMsg] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [data, setData] = useState<CheckoutOrderResponse | null>(null);
  const [paid, setPaid] = useState(false);
  const [copiedField, setCopiedField] = useState<string | null>(null);

  useEffect(() => {
    if (!course) {
      setData(null);
      setPaid(false);
      setError(null);
      setCancelledMsg(null);
      return;
    }
    let active = true;
    setLoading(true);
    setError(null);
    setCancelledMsg(null);
    setPaid(false);

    apiFetch<CheckoutOrderResponse>("/api/payments/orders", {
      method: "POST",
      body: JSON.stringify({ courseId: course.id, durationDays }),
    })
      .then((res) => {
        if (!active) return;
        setData(res);
      })
      .catch((err) => {
        if (!active) return;
        setError(
          err instanceof Error
            ? err.message
            : "Không thể tạo đơn thanh toán VietQR.",
        );
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [course, durationDays, orderNonce]);

  async function handleCancelOrder() {
    if (!data || cancelling) return;
    setCancelling(true);
    try {
      await apiFetch(
        `/api/payments/orders/${encodeURIComponent(data.order.orderCode)}/cancel`,
        { method: "POST" },
      );
      setCancelledMsg(`Đã hủy đơn ${data.order.orderCode}. Em có thể tạo mã QR mới bất kỳ lúc nào.`);
      setData(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Không thể hủy đơn lúc này.");
    } finally {
      setCancelling(false);
    }
  }

  async function handleRegenerateOrder() {
    if (data && data.order.status === "PENDING") {
      await apiFetch(
        `/api/payments/orders/${encodeURIComponent(data.order.orderCode)}/cancel`,
        { method: "POST" },
      ).catch(() => null);
    }
    setOrderNonce((n) => n + 1);
  }

  // Tự động kiểm tra trạng thái đơn hàng mỗi 4 giây khi đang mở QR
  useEffect(() => {
    if (!data || paid) return;
    const timer = window.setInterval(() => {
      apiFetch<{ order: { status: string } }>(
        `/api/payments/orders/${encodeURIComponent(data.order.orderCode)}`,
      )
        .then((res) => {
          if (res.order.status === "PAID") {
            setPaid(true);
            window.clearInterval(timer);
            onPaidSuccess();
          }
        })
        .catch(() => null);
    }, 4000);
    return () => window.clearInterval(timer);
  }, [data, paid, onPaidSuccess]);

  if (!course) return null;

  function copyValue(key: string, val: string) {
    navigator.clipboard?.writeText(val);
    setCopiedField(key);
    window.setTimeout(() => setCopiedField(null), 1800);
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#3B232B]/45 p-3.5 font-sans backdrop-blur-xs"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="editorial-card relative max-h-[92vh] w-full max-w-lg overflow-y-auto rounded-[24px] bg-[#FFFDFB]">
        <div className="flex items-start justify-between gap-3 border-b border-[rgba(190,75,102,0.16)] bg-[#FDF2F5]/85 px-5 py-4">
          <div>
            <p className="text-[12px] font-bold text-[#A63A54]">
              Mở khóa / Gia hạn học phí qua VietQR
            </p>
            <h3 className="mt-0.5 text-[17.5px] font-bold text-[#3B232B]">
              {course.title}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng"
            className="cursor-pointer rounded-full p-1.5 text-[#593D46] hover:bg-white"
          >
            <X className="h-4.5 w-4.5" />
          </button>
        </div>

        <div className="space-y-4 p-5">
          {paid ? (
            <div className="py-6 text-center">
              <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
                <CheckCircle2 className="h-8 w-8" />
              </span>
              <h4 className="mt-3 font-serif text-[22px] font-bold text-[#3B232B]">
                Thanh toán thành công!
              </h4>
              <p className="mt-1.5 text-[14px] font-medium text-[#593D46]">
                Hệ thống đã tự động mở khóa <strong>{course.title}</strong> (+
                {durationDays} ngày) cho em. Chúc em học thật tốt!
              </p>
              <button
                type="button"
                onClick={onClose}
                className="btn-shimmer mt-5 cursor-pointer rounded-xl bg-[#BE4B66] px-6 py-2.5 text-[14px] font-bold text-[#FFFDFB]"
              >
                Vào học ngay
              </button>
            </div>
          ) : (
            <>
              {/* Chọn gói ngày */}
              <div className="grid grid-cols-2 gap-2">
                {PLANS.map((plan) => (
                  <button
                    key={plan.days}
                    type="button"
                    onClick={() => setDurationDays(plan.days)}
                    className={`cursor-pointer rounded-xl border p-3 text-left transition-all ${
                      durationDays === plan.days
                        ? "border-[#BE4B66] bg-[#FDF2F5]"
                        : "border-[rgba(190,75,102,0.18)] bg-[#FCF9F7]"
                    }`}
                  >
                    <span className="rounded-full bg-[#FAF3E3] px-2 py-0.5 text-[10.5px] font-bold text-[#7C5725]">
                      {plan.badge}
                    </span>
                    <p className="mt-1.5 text-[13.5px] font-bold text-[#3B232B]">
                      {plan.label}
                    </p>
                  </button>
                ))}
              </div>

              {loading ? (
                <div className="flex items-center justify-center gap-2 py-10 text-[14px] font-semibold text-[#593D46]">
                  <Loader2 className="h-5 w-5 animate-spin text-[#BE4B66]" />
                  <span>Đang tạo mã VietQR riêng cho em...</span>
                </div>
              ) : error ? (
                <div className="rounded-xl bg-rose-50 p-4 text-[13.5px] font-semibold text-[#A63A54]">
                  {error}
                </div>
              ) : cancelledMsg ? (
                <div className="space-y-3 rounded-2xl border border-[rgba(190,75,102,0.2)] bg-[#FCF9F7] p-5 text-center">
                  <p className="text-[14px] font-semibold text-[#593D46]">
                    {cancelledMsg}
                  </p>
                  <button
                    type="button"
                    onClick={() => void handleRegenerateOrder()}
                    className="btn-shimmer inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-[#BE4B66] px-4 py-2 text-[13.5px] font-bold text-white hover:bg-[#A63A54]"
                  >
                    <RefreshCw className="h-4 w-4" />
                    <span>Tạo lại mã VietQR mới</span>
                  </button>
                </div>
              ) : data ? (
                <>
                  <div className="flex flex-col items-center gap-4 rounded-2xl border border-[rgba(200,159,101,0.5)] bg-[#FAF3E3]/55 p-4 sm:flex-row sm:items-start">
                    {data.vietQr.qrUrl ? (
                      <div className="shrink-0 overflow-hidden rounded-2xl border border-[rgba(190,75,102,0.2)] bg-white p-2 shadow-xs">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={data.vietQr.qrUrl}
                          alt={`VietQR ${data.order.orderCode}`}
                          className="h-44 w-44 object-contain"
                        />
                      </div>
                    ) : (
                      <div className="flex h-44 w-44 shrink-0 flex-col items-center justify-center rounded-2xl border border-dashed border-[rgba(190,75,102,0.3)] bg-white p-3 text-center">
                        <QrCode className="h-9 w-9 text-[#BE4B66]/70" />
                        <p className="mt-2 text-[12px] font-semibold text-[#593D46]">
                          Cô Thảo chưa điền STK ngân hàng trong /admin
                        </p>
                      </div>
                    )}

                    <div className="min-w-0 flex-1 space-y-2 text-[13px]">
                      <div className="rounded-xl bg-white p-3 space-y-1.5 border border-[rgba(190,75,102,0.14)]">
                        <p>
                          <span className="text-[#593D46]">Số tiền:</span>{" "}
                          <strong className="text-[15.5px] text-[#BE4B66]">
                            {data.order.amount.toLocaleString("vi-VN")}đ
                          </strong>
                        </p>
                        <p>
                          <span className="text-[#593D46]">Ngân hàng:</span>{" "}
                          <strong className="text-[#3B232B]">
                            {data.vietQr.bankName}
                          </strong>
                        </p>
                        <p className="flex flex-wrap items-center gap-1.5">
                          <span className="text-[#593D46]">STK:</span>{" "}
                          <strong className="font-mono text-[#3B232B]">
                            {data.vietQr.bankAccountNo || "Chưa cài đặt"}
                          </strong>
                          {data.vietQr.bankAccountNo ? (
                            <button
                              type="button"
                              onClick={() =>
                                copyValue("acc", data.vietQr.bankAccountNo)
                              }
                              className="inline-flex cursor-pointer items-center gap-1 rounded bg-[#FCEEF2] px-1.5 py-0.5 text-[11px] font-bold text-[#A63A54]"
                            >
                              {copiedField === "acc" ? (
                                <Check className="h-3 w-3" />
                              ) : (
                                <Copy className="h-3 w-3" />
                              )}
                              <span>
                                {copiedField === "acc" ? "Đã copy" : "Copy"}
                              </span>
                            </button>
                          ) : null}
                        </p>
                        <p>
                          <span className="text-[#593D46]">Chủ TK:</span>{" "}
                          <strong className="text-[#3B232B]">
                            {data.vietQr.bankAccountName}
                          </strong>
                        </p>
                        <p className="flex flex-wrap items-center gap-1.5">
                          <span className="text-[#593D46]">Nội dung CK:</span>{" "}
                          <strong className="rounded bg-[#FAF3E3] px-1.5 py-0.5 font-mono text-[#7C5725]">
                            {data.vietQr.transferMemo}
                          </strong>
                          <button
                            type="button"
                            onClick={() =>
                              copyValue("memo", data.vietQr.transferMemo)
                            }
                            className="inline-flex cursor-pointer items-center gap-1 rounded bg-[#FCEEF2] px-1.5 py-0.5 text-[11px] font-bold text-[#A63A54]"
                          >
                            {copiedField === "memo" ? (
                              <Check className="h-3 w-3" />
                            ) : (
                              <Copy className="h-3 w-3" />
                            )}
                            <span>
                              {copiedField === "memo" ? "Đã copy" : "Copy"}
                            </span>
                          </button>
                        </p>
                      </div>

                      <div className="flex items-start gap-1.5 text-[12px] font-medium text-[#593D46]">
                        <Clock className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#8C6530]" />
                        <span>
                          Mã đơn <strong>{data.order.orderCode}</strong> có hiệu lực trong <strong>24 giờ</strong> (tự động hết hạn nếu chưa chuyển khoản).
                        </span>
                      </div>

                      <div className="flex items-start gap-1.5 text-[12px] font-medium text-[#593D46]">
                        <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                        <span>
                          {data.vietQr.webhookEnabled
                            ? "Đang lắng nghe giao dịch tự động (mở khóa trong 3–5 giây sau khi chuyển đúng nội dung & số tiền)."
                            : "Sau khi chuyển khoản đúng nội dung trên, hệ thống tự cập nhật ngay khi Cô xác nhận (hoặc nhắn Zalo kèm ảnh biên lai)."}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => void handleRegenerateOrder()}
                      className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-[rgba(200,159,101,0.55)] bg-[#FAF3E3] px-3.5 py-2 text-[12.5px] font-bold text-[#7C5725] hover:bg-[#F3E5C8]"
                    >
                      <RefreshCw className="h-3.5 w-3.5" />
                      <span>Tạo lại mã QR</span>
                    </button>
                    <button
                      type="button"
                      disabled={cancelling}
                      onClick={() => void handleCancelOrder()}
                      className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50/70 px-3.5 py-2 text-[12.5px] font-bold text-[#A63A54] hover:bg-rose-100 disabled:opacity-55"
                    >
                      <XCircle className="h-3.5 w-3.5" />
                      <span>{cancelling ? "Đang hủy..." : "Hủy đơn này"}</span>
                    </button>
                  </div>

                  <div className="flex flex-col gap-2 sm:flex-row">
                    <a
                      href={data.vietQr.zaloUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-[rgba(190,75,102,0.28)] bg-[#FCEEF2] px-4 py-2.5 text-[13.5px] font-bold text-[#A63A54] hover:bg-[#BE4B66] hover:text-white"
                    >
                      <MessageCircle className="h-4 w-4" />
                      <span>Nhắn Zalo Cô Thảo ({data.vietQr.hotlineDisplay})</span>
                    </a>
                    <button
                      type="button"
                      onClick={onClose}
                      className="cursor-pointer rounded-xl border border-[rgba(190,75,102,0.2)] bg-[#FCF9F7] px-4 py-2.5 text-[13.5px] font-bold text-[#593D46]"
                    >
                      Để sau
                    </button>
                  </div>
                </>
              ) : null}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
