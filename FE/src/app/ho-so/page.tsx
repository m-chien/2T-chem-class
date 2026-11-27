import type { Metadata } from "next";
import { StudentProfileClient } from "@/components/lms/StudentProfileClient";

export const metadata: Metadata = {
  title: "Hồ sơ cá nhân & Thiết bị",
  description:
    "Quản lý thông tin cá nhân, mật khẩu, thiết bị đăng nhập, mã kích hoạt khóa học và lịch sử học phí tại 2T Chem Class.",
  robots: { index: false, follow: false },
};

export default function StudentProfilePage() {
  return <StudentProfileClient />;
}
