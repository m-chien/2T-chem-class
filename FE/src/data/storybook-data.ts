export type GradeFilter = "ALL" | "GRADE_12" | "GRADE_11" | "GRADE_10" | "KHTN";

export interface WishMilestone {
  id: string;
  highlight: string;
  title: string;
  caption: string;
}

export interface MagicRoomCourse {
  id: string;
  slug: string;
  shortTabLabel: string;
  alchemyBadge: string;
  roomTitle: string;
  enchantedSubtitle: string;
  grade: Exclude<GradeFilter, "ALL">;
  giftTagLabel: string;
  giftTagSub: string;
  schedule: string;
  description: string;
  posterImage: string;
  posterCaption: string;
  cardHighlights: string[];
  magicPerks: string[];
  syllabusChapters: string[];
  doorLink: string;
}

export interface PosterShowcaseItem {
  id: string;
  title: string;
  subtitle: string;
  badge: string;
  imageSrc: string;
  imageAlt: string;
  aspectClass: string;
}

export interface EnchantedScrollExam {
  id: string;
  code: string;
  title: string;
  shortSpineLabel: string;
  grade: Exclude<GradeFilter, "ALL">;
  gradeLabel: string;
  categoryLabel: string;
  questionCount: number;
  durationMin: number;
  bookmarkTone: "rose" | "champagne" | "lavender" | "plum";
  sealSymbol: string;
  updatedLabel: string;
  description: string;
  isFeatured: boolean;
  pdfUrl?: string | null;
  downloadCount?: number;
}

export interface StickyNoteFeedback {
  id: string;
  studentName: string;
  cohortLabel: string;
  scoreSeal: string;
  oneWordTag?: string;
  featured?: boolean;
  content: string;
}

export const BRAND_IMAGES = {
  teacherAvatar: "/images/co-thao-avatar.jpg",
  mainBanner: "/images/banner-2t-chem.png",
  schedulePoster: "/images/lich-hoc-2026-2027.jpg",
  enrollmentPoster: "/images/tuyen-sinh-thang-11-12.jpg",
};

export const POSTER_SHOWCASE: PosterShowcaseItem[] = [
  {
    id: "poster-schedule",
    title: "Lịch học năm học 2026 – 2027",
    subtitle:
      "Khung giờ chi tiết các lớp 12A, 12B, 11A, 11B, 10 và Lớp 9 cùng Cô Thu Thảo.",
    badge: "Lịch học 2026–2027",
    imageSrc: BRAND_IMAGES.schedulePoster,
    imageAlt: "Poster lịch học năm học 2026 – 2027 của 2T Chem Class Cô Thu Thảo",
    aspectClass: "aspect-[3/2]",
  },
  {
    id: "poster-enrollment",
    title: "Tuyển sinh & Lớp nhỏ tối đa 16 học sinh",
    subtitle:
      "Lịch học chi tiết Khối 12, 11, 10 và hình ảnh thực tế lớp học tại 391/40 Trần Cao Vân.",
    badge: "Sĩ số tối đa 16 HS",
    imageSrc: BRAND_IMAGES.enrollmentPoster,
    imageAlt:
      "Poster tuyển sinh tháng 11 và 12 kèm lịch học hóa các lớp và hình lớp học thực tế",
    aspectClass: "aspect-[4/5]",
  },
];

export const WISH_MILESTONES: WishMilestone[] = [
  {
    id: "wish-1",
    highlight: "4+ năm",
    title: "Kinh nghiệm giảng dạy",
    caption: "Đồng hành luyện thi Hóa THPT & THCS",
  },
  {
    id: "wish-2",
    highlight: "200+",
    title: "Học sinh tiến bộ rõ rệt",
    caption: "Hết sợ mất gốc, tự tin làm chủ bài thi",
  },
  {
    id: "wish-3",
    highlight: "95%",
    title: "Đạt mục tiêu 8+, 9+",
    caption: "Chắc nền tảng lý thuyết & vận dụng cao",
  },
  {
    id: "wish-4",
    highlight: "≤ 16 HS",
    title: "Tài liệu viết tay riêng",
    caption: "Lớp nhỏ kèm sát năng lực từng bạn",
  },
];

export const MAGIC_ROOM_COURSES: MagicRoomCourse[] = [
  {
    id: "room-2k9-xps",
    slug: "2k9-xps-hoa-thpt",
    shortTabLabel: "Lớp 12 · 2K9 XPS",
    alchemyBadge: "Hóa 12 · Luyện thi THPT",
    roomTitle: "Khóa 2K9 XPS – Luyện thi Hóa THPT",
    enchantedSubtitle: "Xuất phát sớm, nắm chắc nền tảng và chinh phục mốc 8+, 9+",
    grade: "GRADE_12",
    giftTagLabel: "Ưu đãi 2K9",
    giftTagSub: "Tặng sổ tay 9+",
    schedule: "12A: 17h30 T2,4,6 · 12B: 19h30 T3,7,CN · 12C: 9h T7,CN",
    description:
      "Lộ trình học bài bản dành cho học sinh 2K9 ôn thi tốt nghiệp THPT. Cô Thảo dạy chắc từng chuyên đề từ Ester – Carbohydrate – Amine đến Pin điện hóa và luyện đều 3 dạng câu hỏi chuẩn cấu trúc đề thi mới của Bộ Giáo dục.",
    posterImage: BRAND_IMAGES.schedulePoster,
    posterCaption: "Lịch học các ca Lớp 12A, 12B, 12C – Năm học 2026–2027",
    cardHighlights: [
      "Luyện trọn 3 dạng đề thi mới: Trắc nghiệm, Đúng/Sai và Trả lời ngắn",
      "Tặng bộ tài liệu & sổ tay phản ứng viết tay riêng do Cô Thảo biên soạn",
      "Chấm chữa kỹ từng lỗi sai, hỗ trợ hỏi bài 1–1 mỗi ngày trong nhóm lớp",
    ],
    magicPerks: [
      "Tổng ôn trọn bộ Hóa 12 theo đúng cấu trúc đề thi mới của Bộ GD",
      "Rèn kỹ năng đọc biểu đồ thực nghiệm & xử lý câu hỏi Đúng/Sai không mất điểm oan",
      "Bộ sổ tay sơ đồ phản ứng & bí kíp giải nhanh viết tay do chính Cô Thảo biên soạn",
      "Chấm chữa bài tập chi tiết, hỗ trợ giải đáp 1–1 mỗi ngày trong nhóm riêng 2K9",
      "Video bài giảng rõ nét lưu trữ trọn năm, dễ dàng xem lại trước kì thi",
    ],
    syllabusChapters: [
      "Chương 1: Ester – Lipid & Bài toán thủy phân trọng tâm",
      "Chương 2: Carbohydrate & Chuỗi phản ứng ứng dụng thực tế",
      "Chương 3: Hợp chất Nitrogen (Amine, Amino acid, Peptide)",
      "Chương 4: Polymer, Pin điện hóa & Điện phân nâng cao 9+",
    ],
    doorLink: "https://m.me/2tchemclass",
  },
  {
    id: "room-2k10-hoa-11",
    slug: "2k10-hoa-11",
    shortTabLabel: "Lớp 11 · 2K10",
    alchemyBadge: "Hóa 11 · Chương trình mới",
    roomTitle: "Khóa 2K10 – Hóa học 11",
    enchantedSubtitle: "Nắm chắc Hóa Vô cơ và làm chủ nền tảng Hóa Hữu cơ",
    grade: "GRADE_11",
    giftTagLabel: "Khai giảng 2K10",
    giftTagSub: "Tặng bộ đề GKI",
    schedule: "11A: 19h30 T2,6 · 11B: 17h30 T5 & 15h30 CN",
    description:
      "Lớp 11 là năm bản lề quyết định nền tảng Hóa Hữu cơ cho lớp 12. Cô Thảo giảng chậm, dễ hiểu từng phần Cân bằng hóa học, pH, Nitrogen – Sulfur và Hydrocarbon để học sinh hiểu bản chất thay vì học thuộc máy móc.",
    posterImage: BRAND_IMAGES.schedulePoster,
    posterCaption: "Lịch học các ca Lớp 11A & 11B – Năm học 2026–2027",
    cardHighlights: [
      "Hiểu rõ Cân bằng hóa học, Chuẩn độ pH và chuyên đề Nitrogen – Sulfur",
      "Nắm chắc Đại cương Hữu cơ, Đồng phân và cách gọi tên IUPAC",
      "Ôn luyện trọn bộ đề kiểm tra Giữa kì, Cuối kì bám sát cấu trúc trường",
    ],
    magicPerks: [
      "Làm chủ Cân bằng hóa học, Chuẩn độ Acid – Base & chương Nitrogen – Sulfur",
      "Khơi mở tư duy Đại cương Hữu cơ, Đồng phân & Danh pháp chuẩn IUPAC",
      "Trọn bộ đề ôn GKI – CKI bám sát cấu trúc trường có chữa chi tiết từng câu",
      "Hỏi bài bất cứ lúc nào cô đều kiên nhẫn vẽ sơ đồ giải thích lại từng bước",
    ],
    syllabusChapters: [
      "Chương 1: Cân bằng hóa học, pH & Phép chuẩn độ Acid – Base",
      "Chương 2: Nitrogen – Sulfur & Hóa học môi trường",
      "Chương 3: Đại cương Hóa học Hữu cơ & Đồng phân",
      "Chương 4: Hydrocarbon, Dẫn xuất Halogen – Alcohol – Phenol",
    ],
    doorLink: "https://m.me/2tchemclass",
  },
  {
    id: "room-2k11-hoa-10",
    slug: "2k11-hoa-10",
    shortTabLabel: "Lớp 10 · 2K11",
    alchemyBadge: "Hóa 10 · Xây gốc",
    roomTitle: "Khóa 2K11 – Hóa học 10",
    enchantedSubtitle: "Lấy gốc vững chắc và khởi đầu cấp 3 thật nhẹ nhàng",
    grade: "GRADE_10",
    giftTagLabel: "Lấy gốc Hóa 10",
    giftTagSub: "Tặng 1 buổi thử",
    schedule: "10A: 19h30 T5 & 17h30 CN · 10B: 15h00 T2,4",
    description:
      "Dành cho các bạn học sinh 2K11 mới lên cấp 3 còn bỡ ngỡ với chương trình Hóa THPT mới. Cô Thảo hướng dẫn cặn kẽ từ Cấu tạo nguyên tử, Bảng tuần hoàn đến Phản ứng Oxi hóa – Khử để các em nắm chắc gốc ngay từ học kì I.",
    posterImage: BRAND_IMAGES.schedulePoster,
    posterCaption: "Lịch học các ca Lớp 10A & 10B – Năm học 2026–2027",
    cardHighlights: [
      "Nắm chắc Cấu tạo nguyên tử, Cấu hình electron và Bảng tuần hoàn",
      "Thành thạo Liên kết hóa học và cân bằng Oxi hóa – Khử trong 3 bước",
      "Tài liệu tóm tắt dễ học, có đánh giá tiến bộ gửi phụ huynh định kỳ",
    ],
    magicPerks: [
      "Xây nền tảng vững chắc từ Cấu tạo nguyên tử, Cấu hình e & Bảng tuần hoàn",
      "Thành thạo Liên kết hóa học & Cân bằng Oxi hóa – Khử gọn nhẹ trong 3 bước",
      "Tài liệu tóm tắt sinh động giúp học sinh mới lên lớp 10 hết ngại môn Hóa",
      "Kiểm tra định kỳ và trao đổi tiến bộ đều đặn giúp bố mẹ hoàn toàn yên tâm",
    ],
    syllabusChapters: [
      "Chương 1: Cấu tạo nguyên tử & Cấu hình electron",
      "Chương 2: Bảng tuần hoàn các nguyên tố hóa học",
      "Chương 3: Liên kết hóa học & Quy tắc Octet",
      "Chương 4: Phản ứng Oxi hóa – Khử, Enthalpy & Nhóm Halogen",
    ],
    doorLink: "https://m.me/2tchemclass",
  },
  {
    id: "room-offline-danang",
    slug: "lop-hoc-truc-tiep-da-nang",
    shortTabLabel: "Lớp 9 & Học trực tiếp",
    alchemyBadge: "Offline · Đà Nẵng",
    roomTitle: "Lớp học trực tiếp tại Đà Nẵng (Hóa & KHTN 9)",
    enchantedSubtitle: "Sĩ số tối đa 16 học sinh tại 391/40 Trần Cao Vân, Thanh Khê",
    grade: "KHTN",
    giftTagLabel: "Tối đa 16 HS / lớp",
    giftTagSub: "Kèm sát tại bàn",
    schedule: "Lớp 9: 19h30 T4 & 13h30 CN · Các ca Hóa 10, 11, 12",
    description:
      "Lớp học trực tiếp với sĩ số nhỏ tối đa 16 học sinh tại 391/40 Trần Cao Vân, Thanh Khê, Đà Nẵng. Dành cho học sinh Lớp 9 (phân môn Hóa KHTN) và THPT (Hóa 10, 11, 12), giúp cô trực tiếp kiểm tra vở ghi và hướng dẫn từng em tại lớp.",
    posterImage: BRAND_IMAGES.enrollmentPoster,
    posterCaption: "Chi tiết lớp học trực tiếp tối đa 16 HS tại 391/40 Trần Cao Vân",
    cardHighlights: [
      "Sĩ số tối đa 16 học sinh/lớp, cô theo sát từng bạn từ mất gốc đến 9+",
      "Nhận dạy phân môn Hóa KHTN Lớp 9 và đầy đủ các lớp Hóa 10, 11, 12",
      "Chấm chữa vở bài tập tại lớp & tặng trọn kho đề PDF tự luyện",
    ],
    magicPerks: [
      "Sĩ số tối đa 16 học sinh/lớp, cô theo sát năng lực từng bạn ngay tại lớp",
      "Dạy phân môn Hóa KHTN 9 và đầy đủ các lớp Hóa THPT 10, 11, 12",
      "Chấm chữa bài tập trực tiếp, rèn kỹ năng trình bày sạch đẹp không mất điểm oan",
      "Học sinh Offline vẫn được tặng kèm kho tài liệu viết tay & đề luyện PDF",
      "Báo cáo tình hình học tập thường xuyên tới phụ huynh",
    ],
    syllabusChapters: [
      "Lớp 9 (KHTN): Lấy gốc Mol, Phương trình, Oxide – Acid – Base – Muối",
      "Lớp 10 & 11: Bám sát đề kiểm tra giữa kì & cuối kì các trường Đà Nẵng",
      "Lớp 12: Rèn tốc độ làm đề trực tiếp & sửa lỗi lý thuyết ngay tại lớp",
    ],
    doorLink: "https://zalo.me/0778666762",
  },
];

export const ENCHANTED_SCROLLS: EnchantedScrollExam[] = [
  {
    id: "scroll-11-gki-01",
    code: "H11-01",
    title: "Đề ôn tập GKI Hóa 11 – Số 1",
    shortSpineLabel: "GKI Hóa 11 · Số 1",
    grade: "GRADE_11",
    gradeLabel: "Hóa 11",
    categoryLabel: "Giữa kì I",
    questionCount: 28,
    durationMin: 50,
    bookmarkTone: "rose",
    sealSymbol: "N₂",
    updatedLabel: "Cấu trúc mới 2025",
    description:
      "Ôn trọng tâm Cân bằng hóa học, pH dung dịch và Nitrogen – Ammonia. Chuẩn ma trận 3 phần kèm đáp án chi tiết.",
    isFeatured: true,
  },
  {
    id: "scroll-11-gki-02",
    code: "H11-02",
    title: "Đề ôn tập GKI Hóa 11 – Số 2",
    shortSpineLabel: "GKI Hóa 11 · Số 2",
    grade: "GRADE_11",
    gradeLabel: "Hóa 11",
    categoryLabel: "Giữa kì I",
    questionCount: 28,
    durationMin: 50,
    bookmarkTone: "champagne",
    sealSymbol: "NH₃",
    updatedLabel: "Cấu trúc mới 2025",
    description:
      "Tăng cường câu hỏi Đúng/Sai thực tiễn về chuyển dịch cân bằng Le Chatelier, hiện tượng phú dưỡng và muối Ammonium.",
    isFeatured: true,
  },
  {
    id: "scroll-11-gki-03",
    code: "H11-03",
    title: "Đề ôn tập GKI Hóa 11 – Số 3",
    shortSpineLabel: "GKI Hóa 11 · Số 3",
    grade: "GRADE_11",
    gradeLabel: "Hóa 11",
    categoryLabel: "Giữa kì I",
    questionCount: 28,
    durationMin: 50,
    bookmarkTone: "lavender",
    sealSymbol: "pH",
    updatedLabel: "Cấu trúc mới 2025",
    description:
      "Đề mức khá – giỏi gồm bài toán chuẩn độ Acid – Base, tính hằng số cân bằng Kc và sản xuất Nitric acid.",
    isFeatured: true,
  },
  {
    id: "scroll-11-gki-04",
    code: "H11-04",
    title: "Đề ôn tập GKI Hóa 11 – Số 4",
    shortSpineLabel: "GKI Hóa 11 · Số 4",
    grade: "GRADE_11",
    gradeLabel: "Hóa 11",
    categoryLabel: "Giữa kì I",
    questionCount: 28,
    durationMin: 50,
    bookmarkTone: "plum",
    sealSymbol: "SO₂",
    updatedLabel: "Cấu trúc mới 2025",
    description:
      "Tổng hợp các bẫy lý thuyết hay sai chương Nitrogen – Sulfur, mưa acid và nhận biết ion trong dung dịch.",
    isFeatured: true,
  },
  {
    id: "scroll-11-gki-05",
    code: "H11-05",
    title: "Đề ôn tập GKI Hóa 11 – Số 5",
    shortSpineLabel: "GKI Hóa 11 · Số 5",
    grade: "GRADE_11",
    gradeLabel: "Hóa 11",
    categoryLabel: "Giữa kì I",
    questionCount: 28,
    durationMin: 50,
    bookmarkTone: "rose",
    sealSymbol: "H₂SO₄",
    updatedLabel: "Cấu trúc mới 2025",
    description:
      "Đề tổng ôn bấm giờ 50 phút trước kì thi thật, kèm hướng dẫn giải chi tiết mọi câu trả lời ngắn.",
    isFeatured: true,
  },
  {
    id: "scroll-12-xps-01",
    code: "H12-01",
    title: "Đề thi thử 2K9 XPS – Ester & Carbohydrate",
    shortSpineLabel: "Hóa 12 · Đề 01",
    grade: "GRADE_12",
    gradeLabel: "Hóa 12",
    categoryLabel: "Thi thử THPT",
    questionCount: 28,
    durationMin: 50,
    bookmarkTone: "champagne",
    sealSymbol: "RCOOR'",
    updatedLabel: "Chuẩn Bộ GD",
    description:
      "Phủ trọn chương Ester – Lipid & Carbohydrate, rèn kỹ năng đọc biểu đồ thực nghiệm và giải nhanh bài toán chất béo.",
    isFeatured: true,
  },
  {
    id: "scroll-12-xps-02",
    code: "H12-02",
    title: "Chuyên đề Amine, Amino Acid & Peptide",
    shortSpineLabel: "Hóa 12 · Amine",
    grade: "GRADE_12",
    gradeLabel: "Hóa 12",
    categoryLabel: "Chuyên đề",
    questionCount: 32,
    durationMin: 50,
    bookmarkTone: "rose",
    sealSymbol: "NH₂",
    updatedLabel: "Luyện thi 9+",
    description:
      "Tổng hợp mẹo nhớ tính lưỡng tính, phản ứng màu Biuret và bài toán tính khối lượng muối cực gọn.",
    isFeatured: false,
  },
  {
    id: "scroll-12-pin-03",
    code: "H12-03",
    title: "Chuyên đề Pin Điện Hóa & Điện Phân 9+",
    shortSpineLabel: "Hóa 12 · Điện phân",
    grade: "GRADE_12",
    gradeLabel: "Hóa 12",
    categoryLabel: "Chuyên đề",
    questionCount: 40,
    durationMin: 60,
    bookmarkTone: "champagne",
    sealSymbol: "E°",
    updatedLabel: "Tài liệu 2T",
    description:
      "Thế điện cực chuẩn, pin Galvani và các bài toán điện phân dung dịch phân loại từ 8.0 đến 9.5+.",
    isFeatured: false,
  },
  {
    id: "scroll-10-gki-01",
    code: "H10-01",
    title: "Đề ôn tập GKI Hóa 10 – Nguyên tử & Bảng tuần hoàn",
    shortSpineLabel: "Hóa 10 · Số 1",
    grade: "GRADE_10",
    gradeLabel: "Hóa 10",
    categoryLabel: "Giữa kì I",
    questionCount: 28,
    durationMin: 45,
    bookmarkTone: "lavender",
    sealSymbol: "Na",
    updatedLabel: "GDPT 2018",
    description:
      "Ôn chắc cấu hình electron, đồng vị nguyên tử khối trung bình và quy luật biến đổi trong Bảng tuần hoàn.",
    isFeatured: false,
  },
  {
    id: "scroll-10-gki-02",
    code: "H10-02",
    title: "Phiếu Cân Bằng Oxi Hóa – Khử 3 Bước",
    shortSpineLabel: "Hóa 10 · OXHK",
    grade: "GRADE_10",
    gradeLabel: "Hóa 10",
    categoryLabel: "Chuyên đề",
    questionCount: 35,
    durationMin: 50,
    bookmarkTone: "plum",
    sealSymbol: "Fe",
    updatedLabel: "Tài liệu Cô Thảo",
    description:
      "Gỡ rối hoàn toàn cách xác định số oxi hóa và cân bằng phương trình theo phương pháp thăng bằng electron.",
    isFeatured: false,
  },
  {
    id: "scroll-khtn-9-01",
    code: "KHTN-01",
    title: "Đề ôn tập KHTN 9 – Kim loại, Acid & Base",
    shortSpineLabel: "KHTN 9 · Số 1",
    grade: "KHTN",
    gradeLabel: "KHTN 9",
    categoryLabel: "Giữa kì I",
    questionCount: 24,
    durationMin: 45,
    bookmarkTone: "rose",
    sealSymbol: "Cu",
    updatedLabel: "Chuẩn KHTN mới",
    description:
      "Giúp các bạn lớp 9 nắm vững dãy hoạt động kim loại, nhận biết hóa chất và tính toán theo phương trình hóa học.",
    isFeatured: false,
  },
];

export const STICKY_NOTE_FEEDBACKS: StickyNoteFeedback[] = [
  {
    id: "fb-bao-uyen",
    studentName: "Bảo Uyên",
    cohortLabel: "Học sinh lớp Hóa Cô Thảo",
    scoreSeal: "Giải Nhất HSG · Từ 7–8 lên 9+",
    oneWordTag: "1 từ về lớp: \"Cuốn\"",
    featured: true,
    content:
      "Đầu năm lớp 10 điểm số của em chỉ ở ngưỡng 7 đến 8 điểm. Sau khi học cô khoảng 2–3 tháng, điểm của em đã thay đổi rất rõ rệt lên mức 9+. Không chỉ giúp em hiểu bài và biết cách làm bài, cô còn truyền cho em cảm giác hứng thú khi học môn Hóa. Nhờ cô củng cố nền tảng kiến thức vững chắc, em đã thử sức thi HSG và đạt Giải Nhất như hằng mong ước! Nếu dùng một từ miêu tả lớp mình, em chọn từ \"cuốn\" — càng học càng thấy hay, không bị chán xíu nào, nhiều lúc học xong vẫn còn muốn học tiếp luôn ạ.",
  },
  {
    id: "fb-hs-quay-lai-12",
    studentName: "Học sinh lớp 10 → 12",
    cohortLabel: "Đăng ký quay lại ôn thi THPT cùng Cô",
    scoreSeal: "Giữ vững 9+ suốt lớp 11",
    oneWordTag: "Nhắn tin đăng ký hè lớp 12",
    content:
      "Dạ, cô Thảo ơi, hè này cô còn nhận dạy lớp 12 không ạ, cô cho em đăng ký một suất với ạ! Nhờ kiến thức cô dạy năm lớp 10 mà em vẫn áp dụng được vào năm lớp 11, nên điểm Hóa của em dù không đi học thêm vẫn đều ổn trên 9 hết ạ. Năm nay cô cho em theo học ôn thi với nha!",
  },
  {
    id: "fb-dang-quan",
    studentName: "Đặng Quân",
    cohortLabel: "Học sinh lớp Hóa Cô Thảo",
    scoreSeal: "Từ 7+ lên 8+ → 9+ Hóa",
    oneWordTag: "1 từ về lớp: \"Vui\"",
    content:
      "Điều em thích nhất khi học với cô là không khí lớp rất vui và gần gũi kiểu Gen Z, học thoải mái không bị áp lực nên dễ tiếp thu bài hơn hẳn. Trước khi học cô, điểm em thường ở mức 7+, học từ hè tới vô năm em cải thiện lên 8+ và hiện tại đã đạt khoảng 9+ muhaha! Không chỉ điểm số mà cách tư duy hiểu bài của em cũng rõ ràng và chắc hơn, có lúc hỏi khờ khờ cô cũng nhiệt tình chữa hết luôn.",
  },
  {
    id: "fb-minh-khang",
    studentName: "Minh Khang",
    cohortLabel: "Học sinh lớp Hóa Cô Thảo",
    scoreSeal: "Hết sợ Hóa · Điểm tăng rõ",
    oneWordTag: "1 từ về lớp: \"VUÝP\"",
    content:
      "Điều em thích nhất khi học cô là cô giảng bài hay, rất dễ hiểu, luôn quan tâm tới học sinh, luôn giảng lại khi học sinh chưa hiểu và nói chuyện cực kỳ vui tính. Trước khi học em thấy môn Hóa khá khó và điểm khá thấp khiến em thấy khổ sở; sau khi học cô em thấy môn Hóa khá dễ và điểm số cải thiện, không còn bị khống chế môn Hóa nữa.",
  },
  {
    id: "fb-minh-anh",
    studentName: "Minh Anh",
    cohortLabel: "Học sinh lớp Hóa Cô Thảo",
    scoreSeal: "Tự tin chọn khối thi Hóa",
    oneWordTag: "Chất Lượng · Tận Tâm · Thoải Mái",
    content:
      "Điều em thích nhất khi học lớp cô là số lượng học sinh vừa đủ, không quá đông nên cô tương tác rất sát với em. Trước khi học điểm em khá thấp, học được một thời gian em phải suy nghĩ lại về khối thi luôn =)). Một từ không đủ cô ơi: Chất Lượng – Tận Tâm – Thoải Mái!",
  },
  {
    id: "fb-bao-huy",
    studentName: "Lê Quốc Bảo Huy",
    cohortLabel: "Học sinh lớp 11 · Lấy lại gốc Hóa",
    scoreSeal: "Lấy gốc thành công",
    oneWordTag: "1 từ về lớp: \"Víp\"",
    content:
      "Em thích nhất khi học với cô là cô luôn tận tình, chu đáo với mọi người, bạn nào chưa hiểu cô luôn hỏi và giảng lại kỹ. Lớp 10 em bị mất gốc Hóa vì học chưa kỹ và đi học thêm chưa hiệu quả. Từ lớp 11 được bạn giới thiệu qua chỗ cô học thì điểm số cải thiện và học hiệu quả hơn hẳn ạ.",
  },
  {
    id: "fb-gia-hung",
    studentName: "Gia Hưng",
    cohortLabel: "Học sinh lớp trực tiếp",
    scoreSeal: "Bù đắp vững kiến thức nền",
    oneWordTag: "Dễ thương · Ấm áp · Thân thiện",
    content:
      "Học lớp cô em thấy thoải mái, dễ hỏi bài vì lớp ít người nên được kèm nhiều hơn chỗ khác; bàn ghế rộng rãi, nóng thì có máy lạnh, cô giáo Gen Z dễ gần. Điểm số được cải thiện rõ rệt, dù chưa đạt 9–10 thường xuyên nhưng các kiến thức nền em bị mất gốc đã được bổ sung lại vững vàng hơn nhiều.",
  },
  {
    id: "fb-hoang-ngan",
    studentName: "Lê Nguyễn Hoàng Ngân",
    cohortLabel: "Học sinh lớp Hóa Cô Thảo",
    scoreSeal: "Từ mù tịt → Tự phân tích đề",
    oneWordTag: "\"Lớp học như gia đình\"",
    content:
      "Khi học với cô em thấy rất thoải mái và hiệu quả. Có những lúc rất vui nhưng tới giờ học cô cũng rất nghiêm túc, không khí không bị nặng nề nên em không ngại hỏi hay trao đổi. Trước khi học em hơi mù tịt với môn Hóa, đọc đề không biết phân tích cách làm; bây giờ em đã có thể phân tích đề và áp dụng kiến thức cũ vào những bài mới lạ. Dùng một từ để nói thì phải gọi lớp học như gia đình luôn ạ!",
  },
];

export const MAGIC_STATIONS = {
  tiktok: {
    label: "TikTok Cô Thảo Hóa Học",
    subtitle: "Video ngắn mẹo giải nhanh & kiến thức dễ nhớ mỗi ngày",
    href: "https://tiktok.com",
    badge: "Mẹo hay 60s",
  },
  facebook: {
    label: "Fanpage & Group FB 2T Chem Class",
    subtitle: "Livestream chữa đề miễn phí & nhóm học tập 2K9 – 2K10",
    href: "https://facebook.com",
    badge: "Fanpage · Group",
  },
  youtube: {
    label: "YouTube 2T Chem Class",
    subtitle: "Kho video giảng kỹ chuyên đề mất gốc & ôn thi 9+",
    href: "https://youtube.com",
    badge: "Video chữa đề",
  },
  zaloGroups: [
    {
      label: "Nhóm Zalo 2K9 XPS",
      detail: "Nhận tài liệu & hỏi bài cô Thảo",
      href: "https://zalo.me",
    },
    {
      label: "Nhóm Zalo 2K10 – Hóa 11",
      detail: "Nhận bộ đề GKI, CKI & lịch học",
      href: "https://zalo.me",
    },
  ],
  direct: {
    messenger: "https://m.me/2tchemclass",
    zalo: "https://zalo.me/0778666762",
    tiktok: "https://tiktok.com",
    hotline: "tel:0778666762",
    hotlineDisplay: "0778 666 762",
    email: "cothao@2tchemclass.vn",
    address: "391/40 Trần Cao Vân, Thanh Khê, Đà Nẵng",
  },
};
