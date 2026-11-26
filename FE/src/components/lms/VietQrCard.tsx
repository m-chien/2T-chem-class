"use client";

import { useState } from "react";
import { Check, Copy, MessageCircle, QrCode } from "lucide-react";
import { buildVietQrImageUrl, type VietQrConfig } from "@/lib/vietqr";

interface VietQrCardProps {
  config: VietQrConfig;
  studentUsername: string;
  courseTitle: string;
  amount?: number;
}

export function VietQrCard({
  config,
  studentUsername,
  courseTitle,
  amount,
}: VietQrCardProps) {
  const [copied, setCopied] = useState(false);
  const transferContent = `${config.tuitionNote || "HP 2TChem"} ${studentUsername}`.trim();
  const qrUrl = buildVietQrImageUrl(config, transferContent, amount);

  function copyAccount() {
    if (!config.bankAccountNo) return;
    navigator.clipboard?.writeText(config.bankAccountNo);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2000);
  }

  return (
    <div className="rounded-2xl border border-[rgba(200,159,101,0.5)] bg-[#FAF3E3]/65 p-5 text-left">
      <div className="flex flex-col items-center gap-5 sm:flex-row sm:items-start">
        {qrUrl ? (
          <div className="shrink-0 overflow-hidden rounded-2xl border border-[rgba(190,75,102,0.2)] bg-white p-2 shadow-xs">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={qrUrl}
              alt={`Mã VietQR chuyển khoản ${config.bankName}`}
              className="h-44 w-44 object-contain"
            />
          </div>
        ) : (
          <div className="flex h-44 w-44 shrink-0 flex-col items-center justify-center rounded-2xl border border-dashed border-[rgba(190,75,102,0.3)] bg-[#FFFDFB] p-4 text-center">
            <QrCode className="h-10 w-10 text-[#BE4B66]/70" aria-hidden="true" />
            <p className="mt-2 text-[12.5px] font-semibold text-[#593D46]">
              Cô Thảo chưa điền STK VietQR trong /admin
            </p>
          </div>
        )}

        <div className="min-w-0 flex-1 space-y-2 text-[14px]">
          <p className="text-[15.5px] font-bold text-[#3B232B]">
            Gia hạn học phí cho: {courseTitle}
          </p>
          <p className="font-medium text-[#593D46]">
            Quét mã VietQR bằng app ngân hàng, sau đó gửi ảnh biên lai qua Zalo Cô Thảo để được mở lại bài giảng ngay nhé!
          </p>

          <div className="space-y-1 rounded-xl border border-[rgba(190,75,102,0.14)] bg-[#FFFDFB] p-3 text-[13.5px]">
            <p>
              <span className="font-medium text-[#593D46]">Ngân hàng:</span>{" "}
              <strong className="text-[#3B232B]">{config.bankName}</strong>
            </p>
            <p className="flex flex-wrap items-center gap-2">
              <span className="font-medium text-[#593D46]">Số tài khoản:</span>{" "}
              <strong className="font-mono text-[#A63A54]">
                {config.bankAccountNo || "Nhắn Zalo Cô nhận STK"}
              </strong>
              {config.bankAccountNo ? (
                <button
                  type="button"
                  onClick={copyAccount}
                  className="inline-flex cursor-pointer items-center gap-1 rounded-md bg-[#FCEEF2] px-2 py-0.5 text-[11.5px] font-bold text-[#A63A54] hover:bg-[#BE4B66] hover:text-white"
                >
                  {copied ? (
                    <Check className="h-3 w-3" />
                  ) : (
                    <Copy className="h-3 w-3" />
                  )}
                  <span>{copied ? "Đã copy" : "Copy STK"}</span>
                </button>
              ) : null}
            </p>
            <p>
              <span className="font-medium text-[#593D46]">Chủ tài khoản:</span>{" "}
              <strong className="text-[#3B232B]">{config.bankAccountName}</strong>
            </p>
            <p>
              <span className="font-medium text-[#593D46]">Nội dung CK:</span>{" "}
              <strong className="rounded bg-[#FAF3E3] px-1.5 py-0.5 font-mono text-[#7C5725]">
                {transferContent}
              </strong>
            </p>
          </div>

          <a
            href={config.zaloUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-shimmer inline-flex items-center gap-1.5 rounded-xl bg-[#BE4B66] px-4 py-2 text-[13.5px] font-bold text-[#FFFDFB] hover:bg-[#A63A54]"
          >
            <MessageCircle className="h-4 w-4" aria-hidden="true" />
            <span>Gửi biên lai qua Zalo ({config.hotlineDisplay})</span>
          </a>
        </div>
      </div>
    </div>
  );
}
