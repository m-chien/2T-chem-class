import Link from "next/link";
import { Mail, MapPin, Phone } from "lucide-react";
import { MAGIC_STATIONS } from "@/data/storybook-data";

export function StorybookFooter() {
  return (
    <footer className="relative border-t border-[rgba(190,75,102,0.14)] bg-[#FDF2F5]/60 font-sans text-[#3B232B]">
      <div className="mx-auto max-w-6xl px-4 pt-12 pb-24 sm:px-6 sm:pb-12 lg:px-8">
        <div className="grid grid-cols-1 gap-9 md:grid-cols-12">
          <div className="md:col-span-5">
            <p className="font-sans text-[19px] font-bold text-[#3B232B]">
              2T <span className="text-[#BE4B66]">CHEM CLASS</span> – Cô Thu Thảo
            </p>
            <p className="mt-1 text-[14.5px] font-semibold text-[#A63A54]">
              GV. Huỳnh Thị Thu Thảo · Chuyên trị mất gốc &amp; Luyện thi 9+ Hóa
            </p>
            <p className="mt-3 max-w-md text-[14.5px] leading-relaxed font-medium text-[#593D46]">
              Đồng hành cùng học sinh Lớp 9, 10, 11, 12 học Hóa đúng lộ trình, hiểu sâu bản chất và tiến bộ rõ rệt sau từng giai đoạn.
            </p>
          </div>

          <div className="md:col-span-4">
            <h3 className="font-sans text-[16px] font-bold text-[#3B232B]">
              Thông tin liên hệ
            </h3>
            <ul className="mt-3.5 space-y-2.5 text-[14.5px] font-medium text-[#593D46]">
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
            <h3 className="font-sans text-[16px] font-bold text-[#3B232B]">
              Điều hướng nhanh
            </h3>
            <ul className="mt-3.5 space-y-2 text-[14.5px] font-semibold text-[#593D46]">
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
                  Kho đề ôn tập miễn phí
                </Link>
              </li>
              <li>
                <Link
                  href="/tai-lieu"
                  className="transition-colors hover:text-[#BE4B66]"
                >
                  Thư viện PDF Lớp 9, 10, 11, 12
                </Link>
              </li>
              <li>
                <Link
                  href="/luyen-de"
                  className="transition-colors hover:text-[#BE4B66]"
                >
                  Phòng luyện đề 3 phần tự chấm
                </Link>
              </li>
              <li>
                <Link
                  href="/cong-cu-hoa"
                  className="transition-colors hover:text-[#BE4B66]"
                >
                  Flashcard &amp; Bảng tuần hoàn Hóa
                </Link>
              </li>
              <li>
                <Link
                  href="/#cam-nhan"
                  className="transition-colors hover:text-[#BE4B66]"
                >
                  Cảm nhận học sinh &amp; phụ huynh
                </Link>
              </li>
              <li>
                <Link
                  href="/login"
                  className="font-bold text-[#A63A54] transition-colors hover:text-[#BE4B66]"
                >
                  Đăng nhập học viên
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-2 border-t border-[rgba(190,75,102,0.14)] pt-5 text-[14px] font-medium text-[#593D46] sm:flex-row">
          <p>© 2026 2T Chem Class – GV. Huỳnh Thị Thu Thảo.</p>
          <p className="font-semibold">
            Hóa học 9 · 10 · 11 · 12 · Đà Nẵng &amp; Online Toàn Quốc
          </p>
        </div>
      </div>
    </footer>
  );
}
