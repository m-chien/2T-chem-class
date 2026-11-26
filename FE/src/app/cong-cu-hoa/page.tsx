import type { Metadata } from "next";
import { StorybookHeader } from "@/components/storybook/StorybookHeader";
import { StorybookFooter } from "@/components/storybook/StorybookFooter";
import { FloatingMagicMenu } from "@/components/storybook/FloatingMagicMenu";
import { ChemToolsClient } from "@/components/tools/ChemToolsClient";

export const metadata: Metadata = {
  title: "Công Cụ Ôn Hóa Miễn Phí: Flashcard, Chuỗi Phản Ứng & Tính M",
  description:
    "Flashcard màu sắc kết tủa – nhận biết ion, sơ đồ chuỗi phản ứng Hóa hữu cơ & vô cơ hay thi, bảng tuần hoàn nhanh và máy tính phân tử khối M miễn phí từ 2T Chem Class.",
  alternates: { canonical: "/cong-cu-hoa" },
  openGraph: {
    title: "Công Cụ Ôn Nhanh Hóa 9, 10, 11, 12 Miễn Phí | 2T Chem Class",
    description:
      "Lật thẻ nhớ màu kết tủa, tra chuỗi phản ứng và tính nhanh phân tử khối M chỉ trong 1 giây.",
    url: "/cong-cu-hoa",
  },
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
