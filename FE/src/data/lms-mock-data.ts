export interface DemoStudentSession {
  id: string;
  username: string;
  email?: string;
  fullName: string;
  phone: string;
  role: "STUDENT" | "ADMIN" | "TEACHER_ASSISTANT";
  gradeLabel: string;
  enrolledCourseSlugs: string[];
  deviceLabel: string;
  unreadNotifications?: number;
}

export interface LmsLesson {
  id: string;
  title: string;
  durationLabel: string;
  durationSec: number;
  bunnyVideoId: string;
  embedUrl?: string | null;
  summary: string;
  keyFormulas: string[];
  attachmentUrl?: string | null;
  attachmentName?: string;
  attachmentSize?: string;
  isFreePreview?: boolean;
  isLocked?: boolean;
}

export interface LmsChapter {
  id: string;
  title: string;
  lessons: LmsLesson[];
}

export interface LmsCourse {
  id: string;
  slug: string;
  title: string;
  gradeTag: string;
  cohortTag: string;
  teacherName: string;
  schedule: string;
  thumbnailSrc: string;
  description: string;
  price?: number | null;
  chapters: LmsChapter[];
}

export interface AdminDeviceRecord {
  id: string;
  deviceId: string;
  deviceName: string;
  browserInfo: string;
  ipAddress: string;
  lastActive: string;
  isCurrentSession: boolean;
}

export interface AdminStudentRecord {
  id: string;
  username: string;
  email?: string;
  fullName: string;
  phone: string;
  schoolName?: string;
  parentName?: string;
  parentPhone?: string;
  gradeLabel: string;
  isActive: boolean;
  maxDevices: number;
  enrolledCourseSlugs: string[];
  devices: AdminDeviceRecord[];
  note: string;
}

export const DEMO_ACCOUNTS: Record<
  string,
  { password: string; session: DemoStudentSession }
> = {
  baouyen2k9: {
    password: "123456",
    session: {
      id: "stu-baouyen",
      username: "baouyen2k9",
      fullName: "Nguyễn Bảo Uyên",
      phone: "0905 412 889",
      role: "STUDENT",
      gradeLabel: "Lớp 12 · 2K9 XPS",
      enrolledCourseSlugs: ["2k9-xps-hoa-thpt", "2k10-hoa-11"],
      deviceLabel: "Chrome · Windows 11 (Thiết bị 1/2)",
    },
  },
  dangquan2k10: {
    password: "123456",
    session: {
      id: "stu-dangquan",
      username: "dangquan2k10",
      fullName: "Đặng Quân",
      phone: "0935 718 204",
      role: "STUDENT",
      gradeLabel: "Lớp 11 · 2K10",
      enrolledCourseSlugs: ["2k10-hoa-11"],
      deviceLabel: "Safari · iPhone (Thiết bị 2/2)",
    },
  },
  cothao_admin: {
    password: "admin123",
    session: {
      id: "adm-cothao",
      username: "cothao_admin",
      fullName: "Cô Huỳnh Thị Thu Thảo",
      phone: "0778 666 762",
      role: "ADMIN",
      gradeLabel: "Giáo viên Quản trị",
      enrolledCourseSlugs: [
        "2k9-xps-hoa-thpt",
        "2k10-hoa-11",
        "2k11-hoa-10",
      ],
      deviceLabel: "Quản trị viên · 2T Chem Class",
    },
  },
};

export const LMS_COURSES: LmsCourse[] = [
  {
    id: "course-2k9-xps",
    slug: "2k9-xps-hoa-thpt",
    title: "Khóa 2K9 XPS – Luyện thi Hóa THPT",
    gradeTag: "Hóa 12",
    cohortTag: "2K9 XPS",
    teacherName: "Cô Huỳnh Thị Thu Thảo",
    schedule: "12A: 17h30 T2,4,6 · 12B: 19h30 T3,7,CN",
    thumbnailSrc: "/images/banner-2t-chem.png",
    description:
      "Lộ trình xuất phát sớm trọn vẹn Hóa 12 theo cấu trúc đề thi mới (Trắc nghiệm, Đúng/Sai, Trả lời ngắn), chinh phục vững chắc 8+ và 9+.",
    chapters: [
      {
        id: "ch-12-1",
        title: "Chương 1: Ester – Lipid",
        lessons: [
          {
            id: "ls-12-1-1",
            title: "Bài 1: Khái niệm, đồng phân & gọi tên Ester dễ nhớ",
            durationLabel: "38:20",
            durationSec: 2300,
            bunnyVideoId: "bunny-demo-ester-01",
            summary:
              "Hiểu bản chất nhóm chức –COO–, quy tắc gọi tên Ester chuẩn IUPAC và công thức tính nhanh số đồng phân Ester no đơn chức mạch hở (2^(n-2)).",
            keyFormulas: [
              "Công thức tổng quát Ester no, đơn chức, mạch hở: CnH2nO2 (n ≥ 2)",
              "Tên gọi: Tên gốc R' (alkyl) + tên gốc acid RCOO– đổi đuôi -ic thành -ate",
              "Số đồng phân Ester C3H6O2 = 2 | C4H8O2 = 4 | C5H10O2 = 9",
            ],
            attachmentName: "Bai1_LyThuyet_Va_BaiTap_Ester.pdf",
            attachmentSize: "1.8 MB",
          },
          {
            id: "ls-12-1-2",
            title: "Bài 2: Phản ứng thủy phân Ester trong môi trường Acid & Kiềm",
            durationLabel: "44:15",
            durationSec: 2655,
            bunnyVideoId: "bunny-demo-ester-02",
            summary:
              "Phân biệt rõ phản ứng thuận nghịch (H2SO4 đặc) và phản ứng xà phòng hóa 1 chiều (NaOH/KOH). Xử lý nhanh các trường hợp Ester đặc biệt sinh aldehyde, ketone và muối phenol.",
            keyFormulas: [
              "RCOOR' + NaOH → RCOONa + R'OH (xà phòng hóa, 1 chiều)",
              "RCOOCH=CH–R' + NaOH → RCOONa + R'CH2CHO (tạo aldehyde)",
              "RCOOC6H5 + 2NaOH → RCOONa + C6H5ONa + H2O (Ester của phenol tốn 2 NaOH)",
            ],
            attachmentName: "Bai2_ThuyPhan_Ester_CoThao.pdf",
            attachmentSize: "2.4 MB",
          },
          {
            id: "ls-12-1-3",
            title: "Bài 3: Chất béo (Lipid) & Phương pháp giải bài toán xà phòng hóa",
            durationLabel: "41:50",
            durationSec: 2510,
            bunnyVideoId: "bunny-demo-ester-03",
            summary:
              "Ghi nhớ 4 gốc acid béo quan trọng (Palmitic, Stearic, Oleic, Linoleic), phản ứng cộng H2 chuyển hóa dầu thực vật thành bơ thực vật và bảo toàn khối lượng tính nhanh xà phòng.",
            keyFormulas: [
              "(RCOO)3C3H5 + 3NaOH → 3RCOONa + C3H5(OH)3 (Glycerol)",
              "Bảo toàn khối lượng: m(chất béo) + m(NaOH) = m(muối) + m(glycerol)",
              "Palmitic C15H31COOH (M=256) · Stearic C17H35COOH (M=284) · Oleic C17H33COOH (M=282)",
            ],
            attachmentName: "Bai3_ChatBeo_Va_XaPhongHoa.pdf",
            attachmentSize: "2.1 MB",
          },
        ],
      },
      {
        id: "ch-12-2",
        title: "Chương 2: Carbohydrate",
        lessons: [
          {
            id: "ls-12-2-1",
            title: "Bài 4: Glucose & Fructose – Phản ứng tráng bạc và Cu(OH)2",
            durationLabel: "36:40",
            durationSec: 2200,
            bunnyVideoId: "bunny-demo-carb-01",
            summary:
              "So sánh cấu tạo mạch hở & mạch vòng của Glucose – Fructose, nhận biết bằng nước Bromine và bài toán hiệu suất lên men rượu Ethanol.",
            keyFormulas: [
              "C6H12O6 (Glucose/Fructose) + thuốc thử Tollens → 2Ag ↓",
              "C6H12O6 → 2C2H5OH + 2CO2 (lên men rượu, enzyme)",
              "Chỉ Glucose làm mất màu nước Br2 (Fructose không phản ứng trực tiếp với Br2)",
            ],
            attachmentName: "Bai4_Glucose_Fructose_SoDoTuDuy.pdf",
            attachmentSize: "1.9 MB",
          },
          {
            id: "ls-12-2-2",
            title: "Bài 5: Saccharose, Maltose, Tinh bột & Cellulose",
            durationLabel: "40:10",
            durationSec: 2410,
            bunnyVideoId: "bunny-demo-carb-02",
            summary:
              "Phân biệt Saccharose (không tráng bạc) với Maltose (có tráng bạc), phản ứng màu Iodine với hồ tinh bột và bài toán thủy phân tinh bột tính hiệu suất.",
            keyFormulas: [
              "Saccharose (C12H22O11) + H2O → Glucose + Fructose",
              "(C6H10O5)n + nH2O → nC6H12O6 (thủy phân tinh bột/cellulose)",
              "Hồ tinh bột + I2 → dung dịch màu xanh tím đặc trưng",
            ],
            attachmentName: "Bai5_TongOn_Carbohydrate_28Cau.pdf",
            attachmentSize: "2.6 MB",
          },
        ],
      },
      {
        id: "ch-12-3",
        title: "Chương 3: Hợp chất chứa Nitrogen",
        lessons: [
          {
            id: "ls-12-3-1",
            title: "Bài 6: Amine – Tính base, đổi màu quỳ tím & phản ứng với HCl",
            durationLabel: "39:05",
            durationSec: 2345,
            bunnyVideoId: "bunny-demo-amine-01",
            summary:
              "Xếp thứ tự lực base các Amine, giải thích vì sao Aniline không làm đổi màu quỳ tím và mẹo bảo toàn khối lượng giải nhanh bài toán Amine + Acid.",
            keyFormulas: [
              "Lực base: Amine bậc 2 mạch hở > Amine bậc 1 > NH3 > Aniline (C6H5NH2)",
              "C6H5NH2 + 3Br2 → C6H2Br3NH2 ↓ trắng + 3HBr",
              "n(HCl phản ứng) = n(nhóm –NH2)",
            ],
            attachmentName: "Bai6_Amine_LyThuyet_TracNghiem.pdf",
            attachmentSize: "2.0 MB",
          },
          {
            id: "ls-12-3-2",
            title: "Bài 7: Amino Acid, Peptide & Phản ứng màu Biuret",
            durationLabel: "46:30",
            durationSec: 2790,
            bunnyVideoId: "bunny-demo-amino-02",
            summary:
              "Ghi nhớ M của 5 Amino acid kinh điển (Gly 75, Ala 89, Val 117, Lys 146, Glu 147), tính lưỡng tính và quy luật đổi màu quỳ tím.",
            keyFormulas: [
              "Gly (75) · Ala (89) · Val (117) → Không đổi màu quỳ tím",
              "Lys (146, 2 nhóm –NH2) → Quỳ hóa xanh | Glu (147, 2 nhóm –COOH) → Quỳ hóa đỏ",
              "Từ Tripeptide trở lên có phản ứng màu Biuret với Cu(OH)2/OH– → màu tím",
            ],
            attachmentName: "Bai7_AminoAcid_Peptide_9Cong.pdf",
            attachmentSize: "2.7 MB",
          },
        ],
      },
    ],
  },
  {
    id: "course-2k10-hoa-11",
    slug: "2k10-hoa-11",
    title: "Khóa 2K10 – Hóa học 11",
    gradeTag: "Hóa 11",
    cohortTag: "2K10",
    teacherName: "Cô Huỳnh Thị Thu Thảo",
    schedule: "11A: 19h30 T2,6 · 11B: 17h30 T5 & 15h30 CN",
    thumbnailSrc: "/images/lich-hoc-2026-2027.jpg",
    description:
      "Làm chủ trọn bộ Hóa Vô cơ & Đại cương Hữu cơ lớp 11: Cân bằng hóa học, pH, Nitrogen – Sulfur và Hydrocarbon.",
    chapters: [
      {
        id: "ch-11-1",
        title: "Chương 1: Cân bằng Hóa học",
        lessons: [
          {
            id: "ls-11-1-1",
            title: "Bài 1: Khái niệm cân bằng hóa học & Hằng số cân bằng Kc",
            durationLabel: "35:45",
            durationSec: 2145,
            bunnyVideoId: "bunny-demo-11-01",
            summary:
              "Hiểu đúng tốc độ phản ứng thuận – nghịch, cách lập bảng 3 dòng (Ban đầu – Phản ứng – Cân bằng) để tính Kc chuẩn xác 100%.",
            keyFormulas: [
              "aA + bB ⇌ cC + dD  ⇒  Kc = ([C]^c · [D]^d) / ([A]^a · [B]^b)",
              "Chất rắn không có mặt trong biểu thức hằng số cân bằng Kc",
              "Nguyên lý Le Chatelier: Cân bằng chuyển dịch theo chiều chống lại tác động bên ngoài",
            ],
            attachmentName: "Hoa11_Bai1_CanBangHoaHoc_Kc.pdf",
            attachmentSize: "1.7 MB",
          },
          {
            id: "ls-11-1-2",
            title: "Bài 2: Thuyết Bronsted – Lowry, pH dung dịch & Chuẩn độ Acid – Base",
            durationLabel: "42:10",
            durationSec: 2530,
            bunnyVideoId: "bunny-demo-11-02",
            summary:
              "Xác định cặp Acid – Base liên hợp, tính nhanh pH khi pha loãng hoặc trộn dung dịch và bài tập thực nghiệm chuẩn độ bằng NaOH.",
            keyFormulas: [
              "pH = –log[H+]  |  pOH = –log[OH–]  |  pH + pOH = 14 (ở 25°C)",
              "Chuẩn độ đơn acid mạnh bằng đơn base mạnh: C(acid)·V(acid) = C(base)·V(base)",
              "Phenolphthalein hóa hồng nhạt bền ở điểm tương đương (pH ≈ 8–10)",
            ],
            attachmentName: "Hoa11_Bai2_pH_ChuanDo_CoThao.pdf",
            attachmentSize: "2.2 MB",
          },
        ],
      },
      {
        id: "ch-11-2",
        title: "Chương 2: Nitrogen – Sulfur",
        lessons: [
          {
            id: "ls-11-2-1",
            title: "Bài 3: Đơn chất Nitrogen, Ammonia (NH3) & Muối Ammonium",
            durationLabel: "39:30",
            durationSec: 2370,
            bunnyVideoId: "bunny-demo-11-03",
            summary:
              "Giải thích tính trơ của N2 ở nhiệt độ thường (liên kết ba N≡N bền vững), quy trình Haber tổng hợp NH3 và phản ứng nhận biết ion NH4+.",
            keyFormulas: [
              "N2 + 3H2 ⇌ 2NH3 (ΔrH°298 = –91.8 kJ · xúc tác Fe, 400–450°C, 200 bar)",
              "NH4+ + OH– → NH3 ↑ (mùi khai, làm xanh quỳ ẩm) + H2O",
            ],
            attachmentName: "Hoa11_Bai3_Nitrogen_Ammonia.pdf",
            attachmentSize: "2.0 MB",
          },
        ],
      },
    ],
  },
  {
    id: "course-2k11-hoa-10",
    slug: "2k11-hoa-10",
    title: "Khóa 2K11 – Hóa học 10",
    gradeTag: "Hóa 10",
    cohortTag: "2K11",
    teacherName: "Cô Huỳnh Thị Thu Thảo",
    schedule: "10A: 19h30 T5 & 17h30 CN · 10B: 15h00 T2,4",
    thumbnailSrc: "/images/tuyen-sinh-thang-11-12.jpg",
    description:
      "Xây nền tảng vững chắc Hóa 10: Cấu tạo nguyên tử, Bảng tuần hoàn, Liên kết hóa học và Phản ứng Oxi hóa – Khử.",
    chapters: [
      {
        id: "ch-10-1",
        title: "Chương 1: Cấu tạo nguyên tử & Bảng tuần hoàn",
        lessons: [
          {
            id: "ls-10-1-1",
            title: "Bài 1: Thành phần nguyên tử, Đồng vị & Nguyên tử khối trung bình",
            durationLabel: "34:20",
            durationSec: 2060,
            bunnyVideoId: "bunny-demo-10-01",
            summary:
              "Nắm chắc hạt p, n, e, số khối A = Z + N và công thức tính nguyên tử khối trung bình từ phổ khối lượng MS.",
            keyFormulas: [
              "Số khối A = Z + N | Tổng số hạt = 2Z + N",
              "Ā = (A1·x1 + A2·x2 + ...) / 100",
            ],
            attachmentName: "Hoa10_Bai1_NguyenTu_DongVi.pdf",
            attachmentSize: "1.6 MB",
          },
        ],
      },
    ],
  },
];

export const INITIAL_ADMIN_STUDENTS: AdminStudentRecord[] = [
  {
    id: "stu-baouyen",
    username: "baouyen2k9",
    fullName: "Nguyễn Bảo Uyên",
    phone: "0905 412 889",
    gradeLabel: "Lớp 12 · 2K9",
    isActive: true,
    maxDevices: 2,
    enrolledCourseSlugs: ["2k9-xps-hoa-thpt", "2k10-hoa-11"],
    note: "Giải Nhất HSG · Học rất chăm, đã đóng học phí HK I",
    devices: [
      {
        id: "dev-1",
        deviceId: "dev_win_8f2a9c",
        deviceName: "Laptop Windows 11",
        browserInfo: "Chrome 131",
        ipAddress: "113.176.42.19",
        lastActive: "Vừa truy cập · 2 phút trước",
        isCurrentSession: true,
      },
      {
        id: "dev-2",
        deviceId: "dev_ios_3e1b7d",
        deviceName: "iPhone 15",
        browserInfo: "Safari Mobile",
        ipAddress: "113.176.42.19",
        lastActive: "Hôm qua · 21:14",
        isCurrentSession: false,
      },
    ],
  },
  {
    id: "stu-dangquan",
    username: "dangquan2k10",
    fullName: "Đặng Quân",
    phone: "0935 718 204",
    gradeLabel: "Lớp 11 · 2K10",
    isActive: true,
    maxDevices: 2,
    enrolledCourseSlugs: ["2k10-hoa-11"],
    note: "Ca 11A (T2, T6) · Từ 7+ lên 9+",
    devices: [
      {
        id: "dev-3",
        deviceId: "dev_mac_99c4e1",
        deviceName: "iPad Air",
        browserInfo: "Safari iPadOS",
        ipAddress: "14.231.108.54",
        lastActive: "Hôm nay · 19:40",
        isCurrentSession: true,
      },
    ],
  },
  {
    id: "stu-minhkhang",
    username: "minhkhang2k9",
    fullName: "Trần Minh Khang",
    phone: "0914 602 315",
    gradeLabel: "Lớp 12 · 2K9",
    isActive: true,
    maxDevices: 2,
    enrolledCourseSlugs: ["2k9-xps-hoa-thpt"],
    note: "Ca 12A (T2, 4, 6)",
    devices: [
      {
        id: "dev-4",
        deviceId: "dev_win_10aa2f",
        deviceName: "PC Windows 10",
        browserInfo: "Edge 131",
        ipAddress: "171.244.89.102",
        lastActive: "Hôm nay · 18:05",
        isCurrentSession: true,
      },
      {
        id: "dev-5",
        deviceId: "dev_and_77de1b",
        deviceName: "Samsung Galaxy S23",
        browserInfo: "Chrome Android",
        ipAddress: "171.244.89.102",
        lastActive: "2 ngày trước",
        isCurrentSession: false,
      },
    ],
  },
  {
    id: "stu-baohuy",
    username: "baohuy2k10",
    fullName: "Lê Quốc Bảo Huy",
    phone: "0905 881 740",
    gradeLabel: "Lớp 11 · 2K10",
    isActive: true,
    maxDevices: 2,
    enrolledCourseSlugs: ["2k10-hoa-11", "2k11-hoa-10"],
    note: "Ôn kèm lại gốc Hóa 10 + Hóa 11",
    devices: [],
  },
];

export const DEMO_SESSION_STORAGE_KEY = "2tchem_demo_session_v1";
export const DEMO_PROGRESS_STORAGE_KEY = "2tchem_demo_progress_v1";
export const DEMO_NOTES_STORAGE_KEY = "2tchem_demo_notes_v1";
