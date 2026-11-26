import type { Metadata } from "next";
import { StorybookHeader } from "@/components/storybook/StorybookHeader";
import { StorybookFooter } from "@/components/storybook/StorybookFooter";
import { FloatingMagicMenu } from "@/components/storybook/FloatingMagicMenu";
import { ChemToolsClient } from "@/components/tools/ChemToolsClient";

export const metadata: Metadata = {
  title: "Công cụ Ôn Hóa Mini Miễn Phí | 2T Chem Class – Cô Thảo",
  description:
    "Flashcard màu sắc kết tủa – nhận biết ion, sơ đồ chuỗi phản ứng trọng tâm, bảng tuần hoàn nhanh và máy tính phân tử khối M miễn phí từ 2T Chem Class.",
};

export default function ChemToolsPage() {
  return (
    <div className="flex min-h-screen flex-col bg-[#FCF9F7]">
      <StorybookHeader />
      <div className="flex-1">
        <ChemToolsClient />
      </div>
      <StorybookFooter />
      <FloatingMagicMenu />
    </div>
  );
}
