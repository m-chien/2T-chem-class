import type { Metadata } from "next";
import { StorybookHeader } from "@/components/storybook/StorybookHeader";
import { StorybookFooter } from "@/components/storybook/StorybookFooter";
import { FloatingMagicMenu } from "@/components/storybook/FloatingMagicMenu";
import { ExamBankClient } from "@/components/exams/ExamBankClient";

export const metadata: Metadata = {
  title: "Kho Đề Thi Hóa Học 9, 10, 11, 12 Miễn Phí Có Đáp Án",
  description:
    "Tuyển tập đề thi giữa kì, cuối kì và chuyên đề Hóa học 10, 11, 12 và KHTN 9 chuẩn cấu trúc 3 phần Bộ GD kèm đáp án giải chi tiết miễn phí từ Cô Thu Thảo.",
  alternates: { canonical: "/tai-lieu" },
  openGraph: {
    title: "Kho Đề Thi Hóa Học 9, 10, 11, 12 Miễn Phí | 2T Chem Class",
    description:
      "Tải PDF miễn phí bộ đề ôn tập Hóa 10, 11, 12 và KHTN 9 có đáp án giải chi tiết do Cô Thu Thảo biên soạn.",
    url: "/tai-lieu",
  },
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
