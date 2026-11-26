import type { Metadata, Viewport } from "next";
import { Lora, Mali, Nunito } from "next/font/google";
import "./globals.css";

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#FCF9F7",
};

const lora = Lora({
  subsets: ["vietnamese", "latin"],
  weight: ["500", "600", "700"],
  variable: "--font-serif-editorial",
  display: "swap",
});

const nunito = Nunito({
  subsets: ["vietnamese", "latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-sans-editorial",
  display: "swap",
});

const mali = Mali({
  subsets: ["vietnamese", "latin"],
  weight: ["500"],
  variable: "--font-hand-editorial",
  display: "swap",
});

export const metadata: Metadata = {
  title: "2T Chem Class – Cô Thu Thảo | Luyện thi Hóa học 9, 10, 11, 12",
  description:
    "Lớp Hóa Cô Huỳnh Thị Thu Thảo (2T Chem Class). Chuyên trị mất gốc Hóa học & luyện thi 8+, 9+ lớp 10, 11, 12 và KHTN 9 tại 391/40 Trần Cao Vân, Đà Nẵng và học Online toàn quốc.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="vi"
      data-scroll-behavior="smooth"
      suppressHydrationWarning
      className={`${lora.variable} ${nunito.variable} ${mali.variable}`}
    >
      <body
        suppressHydrationWarning
        className="relative min-h-screen bg-[#FCF9F7] font-sans font-medium tracking-normal text-[#3B232B] antialiased selection:bg-[#F3D8E0] selection:text-[#3B232B]"
      >
        {children}
      </body>
    </html>
  );
}
