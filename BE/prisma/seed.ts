import "dotenv/config";
import bcrypt from "bcryptjs";
import {
  CourseType,
  ExamCategory,
  GradeLevel,
  PosterLayout,
  PrismaClient,
  QuizPart,
  UserRole,
} from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  console.log("🌱 Seeding 2T Chem Class PostgreSQL database...");

  // 1. Dynamic SiteConfig (Năm học, ảnh đại diện, banner chính)
  await prisma.siteConfig.upsert({
    where: { id: "default" },
    create: {
      id: "default",
      academicYear: "2026 – 2027",
      teacherName: "Cô Huỳnh Thị Thu Thảo",
      teacherAvatarUrl: "/images/co-thao-avatar.jpg",
      mainBannerUrl: "/images/banner-2t-chem.png",
      heroTagline: "~ Học Hóa nhẹ nhàng, hiểu bản chất – hết sợ mất gốc ~",
      heroTitleLine1: "2T Chem Class – Cô Thu Thảo",
      heroTitleLine2: "Chuyên trị mất gốc & Luyện thi 9+ Hóa",
      hotlineDisplay: "0778 666 762",
      zaloUrl: "https://zalo.me/0778666762",
      messengerUrl: "https://m.me/2tchemclass",
      address: "391/40 Trần Cao Vân, Thanh Khê, Đà Nẵng",
    },
    update: {},
  });

  // 2. Dynamic Yearly Posters
  const posterCount = await prisma.mediaPoster.count();
  if (posterCount === 0) {
    await prisma.mediaPoster.createMany({
      data: [
        {
          title: "Lịch học năm học 2026 – 2027",
          subtitle:
            "Khung giờ chi tiết các lớp 12A, 12B, 11A, 11B, 10 và Lớp 9 cùng Cô Thu Thảo.",
          badge: "Lịch học 2026–2027",
          academicYear: "2026 – 2027",
          imageUrl: "/images/lich-hoc-2026-2027.jpg",
          layoutType: PosterLayout.LANDSCAPE,
          sortOrder: 1,
        },
        {
          title: "Tuyển sinh & Lớp nhỏ tối đa 16 học sinh",
          subtitle:
            "Lịch học chi tiết Khối 12, 11, 10 và hình ảnh thực tế lớp học tại 391/40 Trần Cao Vân.",
          badge: "Sĩ số tối đa 16 HS",
          academicYear: "2026 – 2027",
          imageUrl: "/images/tuyen-sinh-thang-11-12.jpg",
          layoutType: PosterLayout.PORTRAIT,
          sortOrder: 2,
        },
      ],
    });
  }

  // 3. Courses + Chapters + Sample Lessons
  const course2k9 = await prisma.course.upsert({
    where: { slug: "2k9-xps-hoa-thpt" },
    create: {
      slug: "2k9-xps-hoa-thpt",
      title: "Khóa 2K9 XPS – Luyện thi Hóa THPT",
      shortTabLabel: "Lớp 12 · 2K9 XPS",
      subtitle: "Xuất phát sớm, nắm chắc nền tảng và chinh phục mốc 8+, 9+",
      description:
        "Lộ trình học bài bản dành cho học sinh 2K9 ôn thi tốt nghiệp THPT. Cô Thảo dạy chắc từng chuyên đề từ Ester – Carbohydrate – Amine đến Pin điện hóa và luyện đều 3 dạng câu hỏi chuẩn cấu trúc đề thi mới của Bộ Giáo dục.",
      cardHighlights: [
        "Luyện trọn 3 dạng đề thi mới: Trắc nghiệm, Đúng/Sai và Trả lời ngắn",
        "Tặng bộ tài liệu & sổ tay phản ứng viết tay riêng do Cô Thảo biên soạn",
        "Chấm chữa kỹ từng lỗi sai, hỗ trợ hỏi bài 1–1 mỗi ngày trong nhóm lớp",
      ],
      highlights: [
        "Tổng ôn trọn bộ Hóa 12 theo đúng cấu trúc đề thi mới của Bộ GD",
        "Rèn kỹ năng đọc biểu đồ thực nghiệm & xử lý câu hỏi Đúng/Sai",
        "Bộ sổ tay sơ đồ phản ứng viết tay do chính Cô Thảo biên soạn",
        "Chấm chữa bài tập chi tiết, hỗ trợ giải đáp 1–1 mỗi ngày",
      ],
      syllabusPreview: [
        "Chương 1: Ester – Lipid & Bài toán thủy phân trọng tâm",
        "Chương 2: Carbohydrate & Chuỗi phản ứng ứng dụng thực tế",
        "Chương 3: Hợp chất Nitrogen (Amine, Amino acid, Peptide)",
        "Chương 4: Polymer, Pin điện hóa & Điện phân nâng cao 9+",
      ],
      grade: GradeLevel.GRADE_12,
      academicYear: "2026 – 2027",
      cohortTag: "2K9 XPS",
      schedule: "12A: 17h30 T2,4,6 · 12B: 19h30 T3,7,CN · 12C: 9h T7,CN",
      giftTagLabel: "Ưu đãi 2K9",
      giftTagSub: "Tặng sổ tay 9+",
      courseType: CourseType.ONLINE,
      thumbnailUrl: "/images/banner-2t-chem.png",
      posterUrl: "/images/lich-hoc-2026-2027.jpg",
      sortOrder: 1,
    },
    update: {},
  });

  const ch2k9Count = await prisma.chapter.count({
    where: { courseId: course2k9.id },
  });
  if (ch2k9Count === 0) {
    await prisma.chapter.create({
      data: {
        courseId: course2k9.id,
        title: "Chương 1: Ester – Lipid",
        sortOrder: 1,
        lessons: {
          create: [
            {
              title: "Bài 1: Khái niệm, đồng phân & gọi tên Ester dễ nhớ",
              description:
                "Hiểu bản chất nhóm chức –COO–, quy tắc gọi tên Ester chuẩn IUPAC và công thức tính nhanh số đồng phân.",
              keyFormulas: [
                "Công thức tổng quát Ester no, đơn chức, mạch hở: CnH2nO2 (n ≥ 2)",
                "Tên gọi: Tên gốc R' + tên gốc acid RCOO– đổi đuôi -ic thành -ate",
              ],
              bunnyVideoId: "bunny-demo-ester-01",
              durationLabel: "38:20",
              durationSec: 2300,
              attachmentName: "Bai1_LyThuyet_Va_BaiTap_Ester.pdf",
              sortOrder: 1,
            },
            {
              title: "Bài 2: Phản ứng thủy phân Ester trong môi trường Acid & Kiềm",
              description:
                "Phân biệt rõ phản ứng thuận nghịch và phản ứng xà phòng hóa 1 chiều, xử lý nhanh các trường hợp Ester đặc biệt.",
              keyFormulas: [
                "RCOOR' + NaOH → RCOONa + R'OH (xà phòng hóa, 1 chiều)",
                "RCOOC6H5 + 2NaOH → RCOONa + C6H5ONa + H2O (Ester của phenol)",
              ],
              bunnyVideoId: "bunny-demo-ester-02",
              durationLabel: "44:15",
              durationSec: 2655,
              attachmentName: "Bai2_ThuyPhan_Ester_CoThao.pdf",
              sortOrder: 2,
            },
          ],
        },
      },
    });
  }

  const course2k10 = await prisma.course.upsert({
    where: { slug: "2k10-hoa-11" },
    create: {
      slug: "2k10-hoa-11",
      title: "Khóa 2K10 – Hóa học 11",
      shortTabLabel: "Lớp 11 · 2K10",
      subtitle: "Nắm chắc Hóa Vô cơ và làm chủ nền tảng Hóa Hữu cơ",
      description:
        "Lớp 11 là năm bản lề quyết định nền tảng Hóa Hữu cơ cho lớp 12. Cô Thảo giảng chậm, dễ hiểu từng phần Cân bằng hóa học, pH, Nitrogen – Sulfur và Hydrocarbon.",
      cardHighlights: [
        "Hiểu rõ Cân bằng hóa học, Chuẩn độ pH và chuyên đề Nitrogen – Sulfur",
        "Nắm chắc Đại cương Hữu cơ, Đồng phân và cách gọi tên IUPAC",
        "Ôn luyện trọn bộ đề kiểm tra Giữa kì, Cuối kì bám sát cấu trúc trường",
      ],
      highlights: [
        "Làm chủ Cân bằng hóa học, Chuẩn độ Acid – Base & Nitrogen – Sulfur",
        "Khơi mở tư duy Đại cương Hữu cơ, Đồng phân & Danh pháp IUPAC",
        "Trọn bộ đề ôn GKI – CKI bám sát cấu trúc trường có chữa chi tiết",
      ],
      syllabusPreview: [
        "Chương 1: Cân bằng hóa học, pH & Phép chuẩn độ Acid – Base",
        "Chương 2: Nitrogen – Sulfur & Hóa học môi trường",
        "Chương 3: Đại cương Hóa học Hữu cơ & Đồng phân",
        "Chương 4: Hydrocarbon, Dẫn xuất Halogen – Alcohol – Phenol",
      ],
      grade: GradeLevel.GRADE_11,
      academicYear: "2026 – 2027",
      cohortTag: "2K10",
      schedule: "11A: 19h30 T2,6 · 11B: 17h30 T5 & 15h30 CN",
      giftTagLabel: "Khai giảng 2K10",
      giftTagSub: "Tặng bộ đề GKI",
      courseType: CourseType.ONLINE,
      thumbnailUrl: "/images/lich-hoc-2026-2027.jpg",
      posterUrl: "/images/lich-hoc-2026-2027.jpg",
      sortOrder: 2,
    },
    update: {},
  });

  await prisma.course.upsert({
    where: { slug: "2k11-hoa-10" },
    create: {
      slug: "2k11-hoa-10",
      title: "Khóa 2K11 – Hóa học 10",
      shortTabLabel: "Lớp 10 · 2K11",
      subtitle: "Lấy gốc vững chắc và khởi đầu cấp 3 thật nhẹ nhàng",
      description:
        "Dành cho học sinh 2K11 mới lên cấp 3 còn bỡ ngỡ với chương trình Hóa THPT mới. Cô Thảo hướng dẫn cặn kẽ từ Cấu tạo nguyên tử, Bảng tuần hoàn đến Phản ứng Oxi hóa – Khử.",
      cardHighlights: [
        "Nắm chắc Cấu tạo nguyên tử, Cấu hình electron và Bảng tuần hoàn",
        "Thành thạo Liên kết hóa học và cân bằng Oxi hóa – Khử trong 3 bước",
        "Tài liệu tóm tắt dễ học, có đánh giá tiến bộ gửi phụ huynh định kỳ",
      ],
      highlights: [
        "Xây nền tảng vững chắc từ Cấu tạo nguyên tử & Bảng tuần hoàn",
        "Thành thạo Liên kết hóa học & Cân bằng Oxi hóa – Khử",
      ],
      syllabusPreview: [
        "Chương 1: Cấu tạo nguyên tử & Cấu hình electron",
        "Chương 2: Bảng tuần hoàn các nguyên tố hóa học",
        "Chương 3: Liên kết hóa học & Quy tắc Octet",
        "Chương 4: Phản ứng Oxi hóa – Khử, Enthalpy & Nhóm Halogen",
      ],
      grade: GradeLevel.GRADE_10,
      academicYear: "2026 – 2027",
      cohortTag: "2K11",
      schedule: "10A: 19h30 T5 & 17h30 CN · 10B: 15h00 T2,4",
      giftTagLabel: "Lấy gốc Hóa 10",
      giftTagSub: "Tặng 1 buổi thử",
      courseType: CourseType.ONLINE,
      thumbnailUrl: "/images/tuyen-sinh-thang-11-12.jpg",
      posterUrl: "/images/lich-hoc-2026-2027.jpg",
      sortOrder: 3,
    },
    update: {},
  });

  await prisma.course.upsert({
    where: { slug: "lop-hoc-truc-tiep-da-nang" },
    create: {
      slug: "lop-hoc-truc-tiep-da-nang",
      title: "Lớp học trực tiếp tại Đà Nẵng (Hóa & KHTN 9)",
      shortTabLabel: "Lớp 9 & Học trực tiếp",
      subtitle: "Sĩ số tối đa 16 học sinh tại 391/40 Trần Cao Vân, Thanh Khê",
      description:
        "Lớp học trực tiếp sĩ số nhỏ tối đa 16 học sinh tại 391/40 Trần Cao Vân, Thanh Khê, Đà Nẵng dành cho Lớp 9 (KHTN) và Hóa 10, 11, 12.",
      cardHighlights: [
        "Sĩ số tối đa 16 học sinh/lớp, cô theo sát từng bạn từ mất gốc đến 9+",
        "Nhận dạy phân môn Hóa KHTN Lớp 9 và đầy đủ các lớp Hóa 10, 11, 12",
        "Chấm chữa vở bài tập tại lớp & tặng trọn kho đề PDF tự luyện",
      ],
      highlights: [
        "Sĩ số tối đa 16 học sinh/lớp, theo sát năng lực từng bạn",
        "Chấm chữa trực tiếp, rèn kỹ năng trình bày sạch đẹp",
      ],
      syllabusPreview: [
        "Lớp 9 (KHTN): Mol, Phương trình, Oxide – Acid – Base – Muối",
        "Lớp 10 & 11: Bám sát đề kiểm tra các trường Đà Nẵng",
        "Lớp 12: Rèn tốc độ làm đề trực tiếp & sửa lỗi lý thuyết tại lớp",
      ],
      grade: GradeLevel.KHTN,
      academicYear: "2026 – 2027",
      cohortTag: "Offline ĐN",
      schedule: "Lớp 9: 19h30 T4 & 13h30 CN · Các ca Hóa 10, 11, 12",
      giftTagLabel: "Tối đa 16 HS / lớp",
      giftTagSub: "Kèm sát tại bàn",
      courseType: CourseType.OFFLINE,
      thumbnailUrl: "/images/tuyen-sinh-thang-11-12.jpg",
      posterUrl: "/images/tuyen-sinh-thang-11-12.jpg",
      sortOrder: 4,
    },
    update: {},
  });

  // 4. Admin Account (Cô Thảo) + Demo Student Account (Bảo Uyên)
  const adminUsername = (
    process.env.SEED_ADMIN_USERNAME || "cothao_admin"
  ).toLowerCase();
  const adminPassword = process.env.SEED_ADMIN_PASSWORD || "admin123";
  const adminHash = await bcrypt.hash(adminPassword, 10);

  await prisma.user.upsert({
    where: { username: adminUsername },
    create: {
      username: adminUsername,
      passwordHash: adminHash,
      fullName: "Cô Huỳnh Thị Thu Thảo",
      phone: "0778 666 762",
      gradeLabel: "Giáo viên Quản trị",
      role: UserRole.ADMIN,
      maxDevices: 5,
    },
    update: {},
  });

  const studentHash = await bcrypt.hash("123456", 10);
  const baoUyen = await prisma.user.upsert({
    where: { username: "baouyen2k9" },
    create: {
      username: "baouyen2k9",
      passwordHash: studentHash,
      fullName: "Nguyễn Bảo Uyên",
      phone: "0905 412 889",
      grade: GradeLevel.GRADE_12,
      gradeLabel: "Lớp 12 · 2K9 XPS",
      role: UserRole.STUDENT,
      maxDevices: 2,
      note: "Giải Nhất HSG · Tài khoản học viên mẫu",
    },
    update: {},
  });

  await prisma.enrollment.upsert({
    where: {
      userId_courseId: { userId: baoUyen.id, courseId: course2k9.id },
    },
    create: {
      userId: baoUyen.id,
      courseId: course2k9.id,
      grantedBy: adminUsername,
    },
    update: {},
  });
  await prisma.enrollment.upsert({
    where: {
      userId_courseId: { userId: baoUyen.id, courseId: course2k10.id },
    },
    create: {
      userId: baoUyen.id,
      courseId: course2k10.id,
      grantedBy: adminUsername,
    },
    update: {},
  });

  // 5. Free Exam PDFs
  const examCount = await prisma.examDocument.count();
  if (examCount === 0) {
    await prisma.examDocument.createMany({
      data: [
        {
          code: "H11-01",
          slug: "de-on-tap-gki-hoa-11-so-1",
          title: "Đề ôn tập GKI Hóa 11 – Số 1",
          description:
            "Ôn trọng tâm Cân bằng hóa học, pH dung dịch và Nitrogen – Ammonia.",
          grade: GradeLevel.GRADE_11,
          category: ExamCategory.MIDTERM,
          categoryLabel: "Giữa kì I",
          sealSymbol: "N₂",
          pdfUrl: "/tai-lieu",
          isFeatured: true,
          sortOrder: 1,
        },
        {
          code: "H11-02",
          slug: "de-on-tap-gki-hoa-11-so-2",
          title: "Đề ôn tập GKI Hóa 11 – Số 2",
          description:
            "Tăng cường câu hỏi Đúng/Sai thực tiễn về chuyển dịch cân bằng Le Chatelier.",
          grade: GradeLevel.GRADE_11,
          category: ExamCategory.MIDTERM,
          categoryLabel: "Giữa kì I",
          sealSymbol: "NH₃",
          pdfUrl: "/tai-lieu",
          isFeatured: true,
          sortOrder: 2,
        },
        {
          code: "H12-01",
          slug: "de-thi-thu-2k9-xps-ester-carbohydrate",
          title: "Đề thi thử 2K9 XPS – Ester & Carbohydrate",
          description:
            "Phủ trọn chương Ester – Lipid & Carbohydrate chuẩn cấu trúc Bộ GD.",
          grade: GradeLevel.GRADE_12,
          category: ExamCategory.MOCK_TEST,
          categoryLabel: "Thi thử THPT",
          sealSymbol: "RCOOR'",
          pdfUrl: "/tai-lieu",
          isFeatured: true,
          sortOrder: 3,
        },
      ],
    });
  }

  // 6. Practice Quizzes (Chuẩn cấu trúc 3 phần Bộ GD: Trắc nghiệm + Đúng/Sai + Trả lời ngắn)
  const quiz12 = await prisma.practiceQuiz.upsert({
    where: { slug: "luyen-de-hoa-12-ester-lipid-so-1" },
    create: {
      slug: "luyen-de-hoa-12-ester-lipid-so-1",
      title: "Đề luyện Hóa 12 (3 phần) – Ester & Lipid (Đề số 1)",
      description:
        "Bám sát cấu trúc đề thi THPT mới của Bộ GD: gồm Phần I Trắc nghiệm, Phần II Đúng/Sai thí nghiệm xà phòng hóa và Phần III Trả lời ngắn tính toán.",
      grade: GradeLevel.GRADE_12,
      durationMin: 20,
      isPublic: true,
      isPublished: true,
      sortOrder: 1,
      questions: {
        create: [
          {
            part: QuizPart.PART_1_MCQ,
            sortOrder: 1,
            prompt:
              "Chất nào sau đây có công thức phân tử trùng với công thức chung của ester no, đơn chức, mạch hở và có mùi chuối chín?",
            optionsJson: [
              { key: "A", text: "Isoamyl acetate (CH3COOCH2CH2CH(CH3)2)" },
              { key: "B", text: "Methyl formate (HCOOCH3)" },
              { key: "C", text: "Vinyl acetate (CH3COOCH=CH2)" },
              { key: "D", text: "Benzyl acetate (CH3COOCH2C6H5)" },
            ],
            correctAnswer: "A",
            explanation:
              "Isoamyl acetate là ester no, đơn chức, mạch hở (C7H14O2) có mùi thơm đặc trưng của chuối chín. Vinyl acetate không no, Benzyl acetate chứa vòng thơm.",
            points: 1,
          },
          {
            part: QuizPart.PART_1_MCQ,
            sortOrder: 2,
            prompt:
              "Đun nóng ester CH3COOC2H5 (ethyl acetate) với lượng dư dung dịch NaOH, thu được muối và alcohol nào sau đây?",
            optionsJson: [
              { key: "A", text: "CH3COONa và CH3OH" },
              { key: "B", text: "CH3COONa và C2H5OH" },
              { key: "C", text: "C2H5COONa và CH3OH" },
              { key: "D", text: "HCOONa và C2H5OH" },
            ],
            correctAnswer: "B",
            explanation:
              "Phản ứng xà phòng hóa cắt liên kết C–O của nhóm chức: CH3COOC2H5 + NaOH → CH3COONa + C2H5OH.",
            points: 1,
          },
          {
            part: QuizPart.PART_1_MCQ,
            sortOrder: 3,
            prompt:
              "Chất béo (triglyceride) là triester của acid béo với alcohol đa chức nào sau đây?",
            optionsJson: [
              { key: "A", text: "Ethylene glycol" },
              { key: "B", text: "Methanol" },
              { key: "C", text: "Glycerol (C3H5(OH)3)" },
              { key: "D", text: "Sorbitol" },
            ],
            correctAnswer: "C",
            explanation:
              "Chất béo là triester của glycerol (propane-1,2,3-triol) với các acid béo (monocarboxylic acid mạch không phân nhánh có số nguyên tử C chẵn, thường 12–24 C).",
            points: 1,
          },
          {
            part: QuizPart.PART_1_MCQ,
            sortOrder: 4,
            prompt:
              "Số đồng phân cấu tạo ester ứng với công thức phân tử C4H8O2 là:",
            optionsJson: [
              { key: "A", text: "2" },
              { key: "B", text: "3" },
              { key: "C", text: "4" },
              { key: "D", text: "5" },
            ],
            correctAnswer: "C",
            explanation:
              "Ester no, đơn chức, mạch hở CnH2nO2 (n ≤ 4) có công thức tính nhanh 2^(n-2) = 2^(4-2) = 4 đồng phân: HCOOCH2CH2CH3, HCOOCH(CH3)2, CH3COOC2H5, C2H5COOCH3.",
            points: 1,
          },
          {
            part: QuizPart.PART_2_TRUE_FALSE,
            sortOrder: 1,
            prompt:
              "Tiến hành thí nghiệm xà phòng hóa ethyl acetate: Cho 2 mL ethyl acetate vào ống nghiệm, thêm tiếp 2 mL dung dịch NaOH 20%, lắc đều rồi đun cách thủy trong 5 phút. Xét các nhận định sau:",
            optionsJson: [
              {
                key: "a",
                text: "Trước khi đun nóng, chất lỏng trong ống nghiệm tách thành hai lớp vì ethyl acetate hầu như không tan trong nước.",
                isTrue: true,
              },
              {
                key: "b",
                text: "Sau khi đun nóng hoàn toàn, chất lỏng trong ống nghiệm trở nên đồng nhất vì tạo ra CH3COONa và C2H5OH đều tan tốt trong nước.",
                isTrue: true,
              },
              {
                key: "c",
                text: "Phản ứng xà phòng hóa ethyl acetate trong môi trường kiềm là phản ứng thuận nghịch giống môi trường acid.",
                isTrue: false,
              },
              {
                key: "d",
                text: "Thay ethyl acetate bằng phenyl acetate (CH3COOC6H5) thì tỉ lệ mol phản ứng với NaOH là 1 : 2.",
                isTrue: true,
              },
            ],
            explanation:
              "a) Đúng (ester nhẹ hơn và ít tan trong nước). b) Đúng (sản phẩm muối & ethanol tan hoàn toàn). c) Sai (xà phòng hóa trong kiềm là phản ứng 1 chiều). d) Đúng (ester của phenol sinh phenol tiếp tục tác dụng NaOH tạo muối phenolate).",
            points: 2,
          },
          {
            part: QuizPart.PART_2_TRUE_FALSE,
            sortOrder: 2,
            prompt:
              "Cho hai chất béo X là tristearin ((C17H35COO)3C3H5) và Y là triolein ((C17H33COO)3C3H5). Xét các phát biểu sau:",
            optionsJson: [
              {
                key: "a",
                text: "Ở điều kiện thường, tristearin ở trạng thái rắn còn triolein ở trạng thái lỏng.",
                isTrue: true,
              },
              {
                key: "b",
                text: "Cả X và Y đều làm mất màu dung dịch nước bromine ở điều kiện thường.",
                isTrue: false,
              },
              {
                key: "c",
                text: "Hydrogen hóa hoàn toàn triolein (xúc tác Ni, t°) thu được tristearin.",
                isTrue: true,
              },
              {
                key: "d",
                text: "Thủy phân hoàn toàn 1 mol X hoặc 1 mol Y bằng NaOH dư đều cần đúng 3 mol NaOH.",
                isTrue: true,
              },
            ],
            explanation:
              "a) Đúng (gốc no → rắn; gốc không no → lỏng). b) Sai (chỉ triolein có nối đôi C=C mới làm mất màu nước Br2). c) Đúng (+ 3H2). d) Đúng (triglyceride luôn có 3 nhóm chức ester).",
            points: 2,
          },
          {
            part: QuizPart.PART_3_SHORT_ANSWER,
            sortOrder: 1,
            prompt:
              "Đun nóng hoàn toàn 8,8 gam ethyl acetate (CH3COOC2H5, M = 88) với lượng dư dung dịch NaOH. Khối lượng muối sodium acetate (CH3COONa, M = 82) thu được là bao nhiêu gam?",
            correctAnswer: "8.2",
            explanation:
              "n(CH3COOC2H5) = 8,8 / 88 = 0,1 mol → n(CH3COONa) = 0,1 mol → m = 0,1 × 82 = 8,2 gam.",
            points: 1,
          },
          {
            part: QuizPart.PART_3_SHORT_ANSWER,
            sortOrder: 2,
            prompt:
              "Thực hiện phản ứng ester hóa giữa 6,0 gam acetic acid (CH3COOH, M = 60) và 6,9 gam ethanol (C2H5OH, M = 46) với hiệu suất 80%. Khối lượng ethyl acetate (M = 88) thu được là bao nhiêu gam? (Làm tròn 2 chữ số thập phân)",
            correctAnswer: "7.04",
            explanation:
              "n(acid) = 0,1 mol; n(alcohol) = 0,15 mol → tính theo acid (0,1 mol). Với H = 80%: n(ester) = 0,1 × 0,8 = 0,08 mol → m = 0,08 × 88 = 7,04 gam.",
            points: 1,
          },
        ],
      },
    },
    update: {},
  });

  await prisma.practiceQuiz.upsert({
    where: { slug: "luyen-de-hoa-11-can-bang-ph-so-1" },
    create: {
      slug: "luyen-de-hoa-11-can-bang-ph-so-1",
      title: "Đề luyện Hóa 11 (3 phần) – Cân bằng Hóa học & pH (Đề số 1)",
      description:
        "Ôn trọn tâm chương Cân bằng hóa học, nguyên lý chuyển dịch Le Chatelier, thuyết Brønsted – Lowry và tính pH dung dịch chuẩn SGK mới.",
      grade: GradeLevel.GRADE_11,
      durationMin: 20,
      isPublic: true,
      isPublished: true,
      sortOrder: 2,
      questions: {
        create: [
          {
            part: QuizPart.PART_1_MCQ,
            sortOrder: 1,
            prompt:
              "Theo thuyết Brønsted – Lowry, chất hoặc ion nào sau đây là chất lưỡng tính?",
            optionsJson: [
              { key: "A", text: "NH4+" },
              { key: "B", text: "HCO3−" },
              { key: "C", text: "CO3 2−" },
              { key: "D", text: "Cl−" },
            ],
            correctAnswer: "B",
            explanation:
              "HCO3− vừa có khả năng cho proton H+ (tạo CO3 2−) vừa có khả năng nhận H+ (tạo H2CO3) nên là chất lưỡng tính.",
            points: 1,
          },
          {
            part: QuizPart.PART_1_MCQ,
            sortOrder: 2,
            prompt:
              "Trong dung dịch nước ở 25°C, một dung dịch có [H+] = 10^-3 M thì giá trị pH và môi trường của dung dịch là:",
            optionsJson: [
              { key: "A", text: "pH = 3, môi trường acid" },
              { key: "B", text: "pH = 11, môi trường base" },
              { key: "C", text: "pH = 3, môi trường base" },
              { key: "D", text: "pH = 7, môi trường trung tính" },
            ],
            correctAnswer: "A",
            explanation: "pH = -lg[H+] = -lg(10^-3) = 3 < 7 → môi trường acid.",
            points: 1,
          },
          {
            part: QuizPart.PART_1_MCQ,
            sortOrder: 3,
            prompt:
              "Yếu tố nào sau đây KHÔNG làm chuyển dịch cân bằng hóa học của một hệ thuận nghịch?",
            optionsJson: [
              { key: "A", text: "Nhiệt độ" },
              { key: "B", text: "Nồng độ chất phản ứng" },
              { key: "C", text: "Chất xúc tác" },
              { key: "D", text: "Áp suất (với hệ khí có Δn ≠ 0)" },
            ],
            correctAnswer: "C",
            explanation:
              "Chất xúc tác làm tăng tốc độ phản ứng thuận và nghịch như nhau, chỉ giúp hệ nhanh đạt trạng thái cân bằng chứ không làm chuyển dịch cân bằng.",
            points: 1,
          },
          {
            part: QuizPart.PART_2_TRUE_FALSE,
            sortOrder: 1,
            prompt:
              "Xét phản ứng tổng hợp ammonia (quy trình Haber): N2(g) + 3H2(g) ⇌ 2NH3(g) với ΔrH°298 = -91,8 kJ. Xét các nhận định sau:",
            optionsJson: [
              {
                key: "a",
                text: "Phản ứng theo chiều thuận là phản ứng tỏa nhiệt.",
                isTrue: true,
              },
              {
                key: "b",
                text: "Khi tăng áp suất chung của hệ, cân bằng chuyển dịch theo chiều thuận (tạo thêm NH3).",
                isTrue: true,
              },
              {
                key: "c",
                text: "Khi tăng nhiệt độ quá cao, cân bằng chuyển dịch theo chiều thuận giúp tăng hiệu suất tạo NH3.",
                isTrue: false,
              },
              {
                key: "d",
                text: "Khi hóa lỏng tách bớt NH3 ra khỏi hỗn hợp phản ứng, cân bằng chuyển dịch theo chiều thuận.",
                isTrue: true,
              },
            ],
            explanation:
              "a) Đúng (ΔrH < 0). b) Đúng (từ 4 mol khí → 2 mol khí, tăng áp suất dịch sang phía ít mol khí hơn). c) Sai (tăng nhiệt độ dịch theo chiều thu nhiệt = chiều nghịch). d) Đúng (giảm nồng độ sản phẩm dịch theo chiều thuận).",
            points: 3,
          },
          {
            part: QuizPart.PART_3_SHORT_ANSWER,
            sortOrder: 1,
            prompt:
              "Tính pH của dung dịch Ba(OH)2 nồng độ 0,005 M ở 25°C (giả sử Ba(OH)2 điện li hoàn toàn).",
            correctAnswer: "12",
            explanation:
              "[OH−] = 2 × 0,005 = 0,01 = 10^-2 M → pOH = 2 → pH = 14 - 2 = 12.",
            points: 2,
          },
          {
            part: QuizPart.PART_3_SHORT_ANSWER,
            sortOrder: 2,
            prompt:
              "Chuẩn độ 10 mL dung dịch HCl chưa rõ nồng độ cần dùng vừa đúng 15 mL dung dịch NaOH 0,1 M (chỉ thị phenolphthalein). Nồng độ mol (M) của dung dịch HCl là bao nhiêu?",
            correctAnswer: "0.15",
            explanation:
              "C(HCl) × V(HCl) = C(NaOH) × V(NaOH) → C(HCl) = (0,1 × 15) / 10 = 0,15 M.",
            points: 2,
          },
        ],
      },
    },
    update: {},
  });

  // 7. Sample Quiz Attempt + Lesson Q&A + Lead (Idempotent)
  const attemptCount = await prisma.quizAttempt.count({
    where: { userId: baoUyen.id },
  });
  if (attemptCount === 0) {
    await prisma.quizAttempt.createMany({
      data: [
        {
          quizId: quiz12.id,
          userId: baoUyen.id,
          score: 8.5,
          maxScore: 10,
          durationSec: 780,
          answersJson: {},
          breakdownJson: { part1: 3, part2: 3.5, part3: 2 },
          submittedAt: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000),
        },
        {
          quizId: quiz12.id,
          userId: baoUyen.id,
          score: 9.5,
          maxScore: 10,
          durationSec: 690,
          answersJson: {},
          breakdownJson: { part1: 4, part2: 3.5, part3: 2 },
          submittedAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
        },
      ],
    });
  }

  const firstLesson = await prisma.lesson.findFirst({
    orderBy: { sortOrder: "asc" },
  });
  if (firstLesson) {
    const qaCount = await prisma.lessonQuestion.count({
      where: { lessonId: firstLesson.id },
    });
    if (qaCount === 0) {
      await prisma.lessonQuestion.create({
        data: {
          lessonId: firstLesson.id,
          userId: baoUyen.id,
          videoTimestamp: "18:30",
          content:
            "Cô ơi cho em hỏi đoạn phút 18:30: tại sao Ester của phenol (như phenyl acetate) khi đun với NaOH lại tốn tỉ lệ 1:2 thay vì 1:1 ạ?",
          teacherReply:
            "Câu hỏi rất hay luôn Uyên ơi! Vì ban đầu CH3COOC6H5 + NaOH → CH3COONa + C6H5OH (phenol), nhưng phenol sinh ra có tính acid yếu nên phản ứng tiếp ngay với NaOH dư tạo C6H5ONa + H2O. Gộp 2 phương trình lại là đúng tỉ lệ 1:2 và KHÔNG tạo alcohol em nhé!",
          repliedBy: "Cô Huỳnh Thị Thu Thảo",
          repliedAt: new Date(Date.now() - 24 * 60 * 60 * 1000),
        },
      });
    }
  }

  const leadCount = await prisma.trialRegistration.count();
  if (leadCount === 0) {
    await prisma.trialRegistration.create({
      data: {
        studentName: "Trần Minh Thư (2K10)",
        phoneOrZalo: "0905 882 341",
        courseInterest: "Khóa 2K10 – Hóa học 11",
        note: "Em đang hơi yếu phần Cân bằng hóa học và pH, muốn xin tư vấn học thử 1 buổi ạ.",
      },
    });
  }

  console.log(
    `✅ Seed done! Admin: ${adminUsername} / ${adminPassword} | Demo Student: baouyen2k9 / 123456`,
  );
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
