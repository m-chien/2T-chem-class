import type { Metadata } from "next";
import { StudentPortalClient } from "@/components/lms/StudentPortalClient";

export const metadata: Metadata = {
  title: "Cổng Học Viên",
  description:
    "Danh sách khóa học và video bài giảng Hóa học đã được Cô Thảo mở quyền.",
  robots: { index: false, follow: false },
};

export default function StudentPortalPage() {
  return <StudentPortalClient />;
}
