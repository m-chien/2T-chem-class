import type { Metadata } from "next";
import { StorybookHeader } from "@/components/storybook/StorybookHeader";
import { StorybookFooter } from "@/components/storybook/StorybookFooter";
import { FloatingMagicMenu } from "@/components/storybook/FloatingMagicMenu";
import { QuizListClient } from "@/components/quiz/QuizListClient";

export const metadata: Metadata = {
  title: "Phòng Luyện Đề Hóa 3 Phần Bộ GD Tự Chấm Online",
  description:
    "Luyện đề Hóa học Online chuẩn cấu trúc 3 phần Bộ GD (Trắc nghiệm, Đúng/Sai 4 ý, Trả lời ngắn) tự chấm điểm tức thì kèm lời giải chi tiết của Cô Thu Thảo.",
  alternates: { canonical: "/luyen-de" },
  openGraph: {
    title: "Phòng Luyện Đề Hóa 3 Phần Tự Chấm Online | 2T Chem Class",
    description:
      "Làm đề Hóa 9, 10, 11, 12 chuẩn 3 phần Bộ GD, chấm điểm ngay và xem lời giải chi tiết từ Cô Thu Thảo.",
    url: "/luyen-de",
  },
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
