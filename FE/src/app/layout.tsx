import type { Metadata, Viewport } from "next";
import { Lora, Mali, Nunito } from "next/font/google";
import { SITE_NAME, SITE_URL } from "@/lib/seo";
import "./globals.css";

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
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
  metadataBase: new URL(SITE_URL),
  title: {
    default: "2T Chem Class – Cô Thu Thảo | Chuyên trị mất gốc & Luyện thi 9+ Hóa",
    template: "%s | 2T Chem Class – Cô Thu Thảo",
  },
  description:
    "Lớp Hóa Cô Huỳnh Thị Thu Thảo (2T Chem Class). Chuyên trị mất gốc Hóa học & luyện thi 8+, 9+ lớp 9, 10, 11, 12 chuẩn chương trình mới tại 391/40 Trần Cao Vân, Đà Nẵng và học Online toàn quốc.",
  keywords: [
    "2T Chem Class",
    "Cô Huỳnh Thị Thu Thảo",
    "Cô Thu Thảo dạy Hóa",
    "học thêm Hóa Đà Nẵng",
    "chuyên trị mất gốc Hóa",
    "luyện thi THPT Hóa 9+",
    "luyện đề Hóa 3 phần Bộ GD",
    "tài liệu Hóa 10 11 12 miễn phí",
    "học KHTN 9 Đà Nẵng",
  ],
  authors: [{ name: "GV. Huỳnh Thị Thu Thảo" }],
  creator: SITE_NAME,
  publisher: SITE_NAME,
  alternates: {
    canonical: "/",
  },
  openGraph: {
    type: "website",
    locale: "vi_VN",
    url: SITE_URL,
    siteName: SITE_NAME,
    title: "2T Chem Class – Cô Thu Thảo | Chuyên trị mất gốc & Luyện thi 9+ Hóa",
    description:
      "Lớp Hóa 9, 10, 11, 12 cùng Cô Huỳnh Thị Thu Thảo – Đà Nẵng & Online toàn quốc. Kèm Kho đề PDF miễn phí, Luyện đề 3 phần tự chấm và Công cụ tra cứu Hóa.",
    images: [
      {
        url: "/images/banner-2t-chem.png",
        width: 1200,
        height: 630,
        alt: "2T Chem Class – Cô Huỳnh Thị Thu Thảo – Chuyên trị mất gốc & Luyện thi 9+ Hóa",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "2T Chem Class – Cô Thu Thảo | Luyện thi Hóa học 9, 10, 11, 12",
    description:
      "Chuyên trị mất gốc Hóa & luyện thi 9+ THPT tại Đà Nẵng và Online toàn quốc. Kho đề PDF & Luyện đề 3 phần Bộ GD miễn phí.",
    images: ["/images/banner-2t-chem.png"],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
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
