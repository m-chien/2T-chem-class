import Link from "next/link";
import { Mail, MapPin, Phone } from "lucide-react";
import { MAGIC_STATIONS } from "@/data/storybook-data";

export function StorybookFooter() {
  return (
    <footer className="relative border-t border-[rgba(190,75,102,0.14)] bg-[#FDF2F5]/60 font-sans text-[#3B232B]">
      <div className="mx-auto max-w-6xl px-4 pt-9 pb-16 sm:px-6 sm:pt-12 sm:pb-12 lg:px-8">
        <div className="grid grid-cols-1 gap-7 md:grid-cols-12 md:gap-9">
          <div className="md:col-span-5">
            <p className="font-sans text-[17.5px] font-bold text-[#3B232B] sm:text-[19px]">
              2T <span className="text-[#BE4B66]">CHEM CLASS</span> – Cô Thu Thảo
            </p>
            <p className="mt-1 text-[13.5px] font-semibold text-[#A63A54] sm:text-[14.5px]">
              GV. Huỳnh Thị Thu Thảo · Chuyên trị mất gốc &amp; Luyện thi 9+ Hóa
            </p>
            <p className="mt-2.5 max-w-md text-[13.5px] leading-relaxed font-medium text-[#593D46] sm:mt-3 sm:text-[14.5px]">
              Đồng hành cùng học sinh Lớp 9, 10, 11, 12 học Hóa đúng lộ trình, hiểu sâu bản chất và tiến bộ rõ rệt sau từng giai đoạn.
            </p>
          </div>

          <div className="md:col-span-4">
            <h3 className="font-sans text-[15px] font-bold text-[#3B232B] sm:text-[16px]">
              Thông tin liên hệ
            </h3>
            <ul className="mt-2.5 space-y-2 text-[13.5px] font-medium text-[#593D46] sm:mt-3.5 sm:space-y-2.5 sm:text-[14.5px]">
              <li className="flex items-start gap-2.5">
                <MapPin
                  className="mt-0.5 h-4 w-4 shrink-0 text-[#BE4B66]"
                  aria-hidden="true"
                />
                <span>{MAGIC_STATIONS.direct.address}</span>
              </li>
              <li className="flex items-start gap-2.5">
                <Phone
                  className="mt-0.5 h-4 w-4 shrink-0 text-[#BE4B66]"
                  aria-hidden="true"
                />
                <a
                  href={MAGIC_STATIONS.direct.hotline}
                  className="font-bold text-[#3B232B] transition-colors hover:text-[#BE4B66]"
                >
                  {MAGIC_STATIONS.direct.hotlineDisplay} (Zalo / Hotline Cô Thảo)
                </a>
              </li>
              <li className="flex items-start gap-2.5">
                <Mail
                  className="mt-0.5 h-4 w-4 shrink-0 text-[#BE4B66]"
                  aria-hidden="true"
                />
                <a
                  href={`mailto:${MAGIC_STATIONS.direct.email}`}
                  className="transition-colors hover:text-[#BE4B66]"
                >
                  {MAGIC_STATIONS.direct.email}
                </a>
              </li>
            </ul>
          </div>

          <div className="md:col-span-3">
            <h3 className="font-sans text-[15px] font-bold text-[#3B232B] sm:text-[16px]">
              Điều hướng nhanh
            </h3>
            <ul className="mt-2.5 grid grid-cols-2 gap-x-4 gap-y-2 text-[13.5px] font-semibold text-[#593D46] sm:mt-3.5 md:block md:space-y-2 md:text-[14.5px]">
              <li>
                <Link
                  href="/#cac-lop-hoc"
                  className="transition-colors hover:text-[#BE4B66]"
                >
                  Các lớp học 2026 – 2027
                </Link>
              </li>
              <li>
                <Link
                  href="/#kho-de-mien-phi"
                  className="transition-colors hover:text-[#BE4B66]"
                >
                  Kho đề ôn tập
                </Link>
              </li>
              <li>
                <Link
                  href="/tai-lieu"
                  className="transition-colors hover:text-[#BE4B66]"
                >
                  Thư viện PDF 9–12
                </Link>
              </li>
              <li>
                <Link
                  href="/luyen-de"
                  className="transition-colors hover:text-[#BE4B66]"
                >
                  Luyện đề 3 phần
                </Link>
              </li>
              <li>
                <Link
                  href="/cong-cu-hoa"
                  className="transition-colors hover:text-[#BE4B66]"
                >
                  Công cụ Hóa học
                </Link>
              </li>
              <li>
                <Link
                  href="/#cam-nhan"
                  className="transition-colors hover:text-[#BE4B66]"
                >
                  Cảm nhận học sinh
                </Link>
              </li>
              <li className="col-span-2 pt-1 md:col-span-1 md:pt-0">
                <Link
                  href="/login"
                  className="font-bold text-[#A63A54] transition-colors hover:text-[#BE4B66]"
                >
                  Đăng nhập học viên →
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-8 flex flex-col items-center justify-between gap-1.5 border-t border-[rgba(190,75,102,0.14)] pt-4 text-center text-[12.5px] font-medium text-[#593D46] sm:mt-10 sm:flex-row sm:pt-5 sm:text-left sm:text-[14px]">
          <p>© 2026 2T Chem Class – GV. Huỳnh Thị Thu Thảo.</p>
          <p className="font-semibold">
            Hóa học 9 · 10 · 11 · 12 · Đà Nẵng &amp; Online Toàn Quốc
          </p>
        </div>
      </div>
    </footer>
  );
}
