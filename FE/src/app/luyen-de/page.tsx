import type { Metadata } from "next";
import { StorybookHeader } from "@/components/storybook/StorybookHeader";
import { StorybookFooter } from "@/components/storybook/StorybookFooter";
import { FloatingMagicMenu } from "@/components/storybook/FloatingMagicMenu";
import { QuizListClient } from "@/components/quiz/QuizListClient";

export const metadata: Metadata = {
  title: "Phòng Luyện Đề 3 Phần Tự Chấm | 2T Chem Class – Cô Thảo",
  description:
    "Luyện đề Hóa học Online chuẩn cấu trúc 3 phần Bộ GD (Trắc nghiệm, Đúng/Sai, Trả lời ngắn) tự chấm điểm tức thì cùng lời giải chi tiết của Cô Thu Thảo.",
};

export default function PracticeQuizzesPage() {
  return (
    <div className="flex min-h-screen flex-col bg-[#FCF9F7]">
      <StorybookHeader />
      <div className="flex-1">
        <QuizListClient />
      </div>
      <StorybookFooter />
      <FloatingMagicMenu />
    </div>
  );
}
