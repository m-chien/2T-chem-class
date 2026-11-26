import type { Metadata } from "next";
import { ParentReportClient } from "@/components/lms/ParentReportClient";

export const metadata: Metadata = {
  title: "Phiếu Báo Cáo Học Tập Phụ Huynh",
  description:
    "Phiếu tổng hợp tiến độ học tập, điểm luyện đề và nhận xét từ Cô Huỳnh Thị Thu Thảo – 2T Chem Class.",
  robots: { index: false, follow: false },
};

export default async function ParentReportPage({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  const { token } = await params;
  return <ParentReportClient token={token} />;
}
