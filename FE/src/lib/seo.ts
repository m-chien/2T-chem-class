export const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/+$/, "") ||
  "https://2t-chem-class.vercel.app";

export const SITE_NAME = "2T Chem Class – Cô Huỳnh Thị Thu Thảo";

export interface FaqItem {
  question: string;
  answer: string;
}

export const LANDING_FAQ_ITEMS: FaqItem[] = [
  {
    question:
      "Học sinh mất gốc Hóa lớp 9, 10, 11 hoặc 12 có theo kịp lớp Cô Thu Thảo không?",
    answer:
      "Hoàn toàn theo kịp. Cô Thảo giảng chậm từ nền tảng bản chất (cấu tạo nguyên tử, cân bằng phản ứng, tính mol, sơ đồ chuyển hóa) kèm bộ tài liệu viết tay riêng và hỗ trợ hỏi bài 1–1 mỗi ngày qua Zalo nên các bạn mất gốc lấy lại căn bản rất nhanh.",
  },
  {
    question:
      "Lớp 2T Chem Class học Online hay học trực tiếp tại Đà Nẵng?",
    answer:
      "2T Chem Class mở song song cả hai hình thức: lớp học trực tiếp sĩ số nhỏ (≤ 16 bạn/lớp) tại 391/40 Trần Cao Vân, Thanh Khê, Đà Nẵng và lớp học Online toàn quốc kết hợp hệ thống video bài giảng HD lưu trọn năm để em xem lại mọi lúc.",
  },
  {
    question:
      "Học sinh có được học thử và sử dụng kho đề ôn tập 3 phần Bộ GD miễn phí không?",
    answer:
      "Có. Học sinh và phụ huynh có thể sử dụng hoàn toàn miễn phí Kho đề PDF có đáp án chi tiết, Phòng luyện đề Online chuẩn 3 phần Bộ GD (Trắc nghiệm, Đúng/Sai, Trả lời ngắn) và Công cụ Flashcard – Bảng tuần hoàn – Tính nhanh M ngay trên website, đồng thời đăng ký tư vấn xếp lớp học thử cùng Cô Thảo.",
  },
  {
    question:
      "Chương trình Hóa học tại 2T Chem Class có bám sát SGK mới (GDPT 2018) và cấu trúc thi THPT mới không?",
    answer:
      "Tất cả giáo án Hóa 10, Hóa 11, Hóa 12 (2K9 XPS) và KHTN 8–9 đều được Cô Thảo biên soạn bám sát chương trình GDPT 2018 và cấu trúc đề thi 3 phần mới nhất của Bộ GD&ĐT, chú trọng các câu hỏi Đúng/Sai thực tiễn và bài toán trả lời ngắn.",
  },
  {
    question:
      "Phụ huynh theo dõi tiến độ học và điểm số của con bằng cách nào?",
    answer:
      "Hệ thống học tập của 2T Chem Class tự động ghi nhận số video bài giảng con đã hoàn thành, biểu đồ điểm luyện đề 3 phần qua từng lần làm bài và cho phép Cô Thảo gửi Phiếu Báo Cáo Học Tập định kỳ kèm nhận xét chi tiết trực tiếp qua Zalo phụ huynh.",
  },
];
