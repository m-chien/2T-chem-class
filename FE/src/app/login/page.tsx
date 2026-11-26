import { Suspense } from "react";
import type { Metadata } from "next";
import { LoginClient } from "@/components/lms/LoginClient";

export const metadata: Metadata = {
  title: "Đăng nhập Học viên | 2T Chem Class – Cô Thu Thảo",
  description:
    "Cổng đăng nhập học viên chính thức của 2T Chem Class bằng tài khoản do Cô Thảo cấp.",
};

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-[#FCF9F7] font-sans text-[15px] font-semibold text-[#593D46]">
          Đang tải cổng đăng nhập...
        </div>
      }
    >
      <LoginClient />
    </Suspense>
  );
}
