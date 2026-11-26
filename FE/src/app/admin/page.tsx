import type { Metadata } from "next";
import { AdminDashboardClient } from "@/components/lms/AdminDashboardClient";

export const metadata: Metadata = {
  title: "Quản trị Lớp học",
  description:
    "Trang quản trị nội bộ dành cho Cô Thảo: quản lý học sinh, reset thiết bị chống share, bài giảng Bunny Stream và kho đề PDF.",
  robots: { index: false, follow: false },
};

export default function AdminDashboardPage() {
  return <AdminDashboardClient />;
}
