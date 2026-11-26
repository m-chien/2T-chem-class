import type { Metadata } from "next";
import { StudentPortalClient } from "@/components/lms/StudentPortalClient";

export const metadata: Metadata = {
  title: "Khu vực Học viên | 2T Chem Class – Cô Thu Thảo",
  description:
    "Danh sách khóa học và video bài giảng Hóa học đã được Cô Thảo mở quyền.",
};

export default function StudentPortalPage() {
  return <StudentPortalClient />;
}
