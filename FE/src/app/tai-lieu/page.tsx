import type { Metadata } from "next";
import { StorybookHeader } from "@/components/storybook/StorybookHeader";
import { StorybookFooter } from "@/components/storybook/StorybookFooter";
import { FloatingMagicMenu } from "@/components/storybook/FloatingMagicMenu";
import { ExamBankClient } from "@/components/exams/ExamBankClient";

export const metadata: Metadata = {
  title: "Tủ Sách Phép Thuật Miễn Phí | 2T Chem Class – Cô Thảo",
  description:
    "Kho đề ôn tập miễn phí Hóa học 10, 11, 12 và KHTN có đáp án chi tiết của Cô Thảo – 2T Chem Class.",
};

export default function FreeDocumentsPage() {
  return (
    <div className="flex min-h-screen flex-col bg-[#FCF9F7]">
      <StorybookHeader />
      <div className="flex-1">
        <ExamBankClient />
      </div>
      <StorybookFooter />
      <FloatingMagicMenu />
    </div>
  );
}
