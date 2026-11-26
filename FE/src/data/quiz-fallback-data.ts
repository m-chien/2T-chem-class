export type QuizPartType =
  | "PART_1_MCQ"
  | "PART_2_TRUE_FALSE"
  | "PART_3_SHORT_ANSWER";

export interface QuizSummaryItem {
  id: string;
  slug: string;
  title: string;
  description: string | null;
  grade: "GRADE_12" | "GRADE_11" | "GRADE_10" | "KHTN";
  durationMin: number;
  isPublic: boolean;
  questionCounts: {
    total: number;
    part1: number;
    part2: number;
    part3: number;
  };
  attemptCount: number;
  bestScore: number | null;
}

export interface QuizQuestionClientItem {
  id: string;
  part: QuizPartType;
  sortOrder: number;
  prompt: string;
  imageUrl?: string | null;
  options: Array<{ key: string; text: string }>;
  points: number;
}

export interface FallbackQuizFull extends QuizSummaryItem {
  questions: Array<
    QuizQuestionClientItem & {
      correctAnswer?: string;
      trueFalseAnswers?: Record<string, boolean>;
      explanation: string;
    }
  >;
}

export const FALLBACK_QUIZZES: FallbackQuizFull[] = [
  {
    id: "fallback-quiz-12",
    slug: "luyen-de-hoa-12-ester-lipid-so-1",
    title: "Đề luyện Hóa 12 (3 phần) – Ester & Lipid (Đề số 1)",
    description:
      "Bám sát cấu trúc đề thi THPT mới của Bộ GD: Phần I Trắc nghiệm, Phần II Đúng/Sai thí nghiệm xà phòng hóa và Phần III Trả lời ngắn tính toán.",
    grade: "GRADE_12",
    durationMin: 20,
    isPublic: true,
    questionCounts: { total: 8, part1: 4, part2: 2, part3: 2 },
    attemptCount: 0,
    bestScore: null,
    questions: [
      {
        id: "fb-12-p1-1",
        part: "PART_1_MCQ",
        sortOrder: 1,
        prompt:
          "Chất nào sau đây có công thức phân tử trùng với công thức chung của ester no, đơn chức, mạch hở và có mùi chuối chín?",
        options: [
          { key: "A", text: "Isoamyl acetate (CH3COOCH2CH2CH(CH3)2)" },
          { key: "B", text: "Methyl formate (HCOOCH3)" },
          { key: "C", text: "Vinyl acetate (CH3COOCH=CH2)" },
          { key: "D", text: "Benzyl acetate (CH3COOCH2C6H5)" },
        ],
        correctAnswer: "A",
        explanation:
          "Isoamyl acetate là ester no, đơn chức, mạch hở (C7H14O2) có mùi thơm đặc trưng của chuối chín.",
        points: 1,
      },
      {
        id: "fb-12-p1-2",
        part: "PART_1_MCQ",
        sortOrder: 2,
        prompt:
          "Đun nóng ester CH3COOC2H5 (ethyl acetate) với lượng dư dung dịch NaOH, thu được muối và alcohol nào sau đây?",
        options: [
          { key: "A", text: "CH3COONa và CH3OH" },
          { key: "B", text: "CH3COONa và C2H5OH" },
          { key: "C", text: "C2H5COONa và CH3OH" },
          { key: "D", text: "HCOONa và C2H5OH" },
        ],
        correctAnswer: "B",
        explanation:
          "Phản ứng xà phòng hóa cắt liên kết C–O: CH3COOC2H5 + NaOH → CH3COONa + C2H5OH.",
        points: 1,
      },
      {
        id: "fb-12-p1-3",
        part: "PART_1_MCQ",
        sortOrder: 3,
        prompt:
          "Chất béo (triglyceride) là triester của acid béo với alcohol đa chức nào sau đây?",
        options: [
          { key: "A", text: "Ethylene glycol" },
          { key: "B", text: "Methanol" },
          { key: "C", text: "Glycerol (C3H5(OH)3)" },
          { key: "D", text: "Sorbitol" },
        ],
        correctAnswer: "C",
        explanation:
          "Chất béo là triester của glycerol (propane-1,2,3-triol) với các acid béo.",
        points: 1,
      },
      {
        id: "fb-12-p1-4",
        part: "PART_1_MCQ",
        sortOrder: 4,
        prompt:
          "Số đồng phân cấu tạo ester ứng với công thức phân tử C4H8O2 là:",
        options: [
          { key: "A", text: "2" },
          { key: "B", text: "3" },
          { key: "C", text: "4" },
          { key: "D", text: "5" },
        ],
        correctAnswer: "C",
        explanation:
          "Công thức tính nhanh số đồng phân ester no, đơn chức, mạch hở (n ≤ 4): 2^(n-2) = 4 đồng phân.",
        points: 1,
      },
      {
        id: "fb-12-p2-1",
        part: "PART_2_TRUE_FALSE",
        sortOrder: 1,
        prompt:
          "Tiến hành thí nghiệm xà phòng hóa ethyl acetate: Cho 2 mL ethyl acetate vào ống nghiệm, thêm tiếp 2 mL dung dịch NaOH 20%, lắc đều rồi đun cách thủy trong 5 phút. Xét các nhận định sau:",
        options: [
          {
            key: "a",
            text: "Trước khi đun nóng, chất lỏng trong ống nghiệm tách thành hai lớp vì ethyl acetate hầu như không tan trong nước.",
          },
          {
            key: "b",
            text: "Sau khi đun nóng hoàn toàn, chất lỏng trở nên đồng nhất vì tạo ra CH3COONa và C2H5OH đều tan tốt trong nước.",
          },
          {
            key: "c",
            text: "Phản ứng xà phòng hóa trong môi trường kiềm là phản ứng thuận nghịch giống môi trường acid.",
          },
          {
            key: "d",
            text: "Thay ethyl acetate bằng phenyl acetate (CH3COOC6H5) thì tỉ lệ mol phản ứng với NaOH là 1 : 2.",
          },
        ],
        trueFalseAnswers: { a: true, b: true, c: false, d: true },
        explanation:
          "a) Đúng. b) Đúng. c) Sai (xà phòng hóa là phản ứng 1 chiều). d) Đúng (ester của phenol tạo phenol phản ứng tiếp với NaOH).",
        points: 2,
      },
      {
        id: "fb-12-p2-2",
        part: "PART_2_TRUE_FALSE",
        sortOrder: 2,
        prompt:
          "Cho hai chất béo X là tristearin ((C17H35COO)3C3H5) và Y là triolein ((C17H33COO)3C3H5). Xét các phát biểu sau:",
        options: [
          {
            key: "a",
            text: "Ở điều kiện thường, tristearin ở trạng thái rắn còn triolein ở trạng thái lỏng.",
          },
          {
            key: "b",
            text: "Cả X và Y đều làm mất màu dung dịch nước bromine ở điều kiện thường.",
          },
          {
            key: "c",
            text: "Hydrogen hóa hoàn toàn triolein (xúc tác Ni, t°) thu được tristearin.",
          },
          {
            key: "d",
            text: "Thủy phân hoàn toàn 1 mol X hoặc 1 mol Y bằng NaOH dư đều cần đúng 3 mol NaOH.",
          },
        ],
        trueFalseAnswers: { a: true, b: false, c: true, d: true },
        explanation:
          "a) Đúng. b) Sai (chỉ triolein có liên kết đôi C=C mới làm mất màu nước Br2). c) Đúng. d) Đúng.",
        points: 2,
      },
      {
        id: "fb-12-p3-1",
        part: "PART_3_SHORT_ANSWER",
        sortOrder: 1,
        prompt:
          "Đun nóng hoàn toàn 8,8 gam ethyl acetate (M = 88) với lượng dư dung dịch NaOH. Khối lượng muối CH3COONa (M = 82) thu được là bao nhiêu gam?",
        options: [],
        correctAnswer: "8.2",
        explanation:
          "n(ester) = 8,8 / 88 = 0,1 mol → m(CH3COONa) = 0,1 × 82 = 8,2 gam.",
        points: 1,
      },
      {
        id: "fb-12-p3-2",
        part: "PART_3_SHORT_ANSWER",
        sortOrder: 2,
        prompt:
          "Thực hiện phản ứng ester hóa giữa 6,0 gam acetic acid (M = 60) và 6,9 gam ethanol (M = 46) với hiệu suất 80%. Khối lượng ethyl acetate (M = 88) thu được là bao nhiêu gam?",
        options: [],
        correctAnswer: "7.04",
        explanation:
          "n(acid) = 0,1 mol < n(alcohol) = 0,15 mol → n(ester) = 0,1 × 80% = 0,08 mol → m = 0,08 × 88 = 7,04 gam.",
        points: 1,
      },
    ],
  },
  {
    id: "fallback-quiz-11",
    slug: "luyen-de-hoa-11-can-bang-ph-so-1",
    title: "Đề luyện Hóa 11 (3 phần) – Cân bằng Hóa học & pH (Đề số 1)",
    description:
      "Ôn trọn tâm chương Cân bằng hóa học, chuyển dịch Le Chatelier, thuyết Brønsted – Lowry và tính pH chuẩn SGK mới.",
    grade: "GRADE_11",
    durationMin: 20,
    isPublic: true,
    questionCounts: { total: 6, part1: 3, part2: 1, part3: 2 },
    attemptCount: 0,
    bestScore: null,
    questions: [
      {
        id: "fb-11-p1-1",
        part: "PART_1_MCQ",
        sortOrder: 1,
        prompt:
          "Theo thuyết Brønsted – Lowry, chất hoặc ion nào sau đây là chất lưỡng tính?",
        options: [
          { key: "A", text: "NH4+" },
          { key: "B", text: "HCO3−" },
          { key: "C", text: "CO3 2−" },
          { key: "D", text: "Cl−" },
        ],
        correctAnswer: "B",
        explanation: "HCO3− vừa cho H+ vừa nhận H+ nên là chất lưỡng tính.",
        points: 1,
      },
      {
        id: "fb-11-p1-2",
        part: "PART_1_MCQ",
        sortOrder: 2,
        prompt:
          "Ở 25°C, dung dịch có [H+] = 10^-3 M thì giá trị pH và môi trường là:",
        options: [
          { key: "A", text: "pH = 3, môi trường acid" },
          { key: "B", text: "pH = 11, môi trường base" },
          { key: "C", text: "pH = 3, môi trường base" },
          { key: "D", text: "pH = 7, môi trường trung tính" },
        ],
        correctAnswer: "A",
        explanation: "pH = -lg(10^-3) = 3 < 7 → môi trường acid.",
        points: 1,
      },
      {
        id: "fb-11-p1-3",
        part: "PART_1_MCQ",
        sortOrder: 3,
        prompt:
          "Yếu tố nào sau đây KHÔNG làm chuyển dịch cân bằng hóa học?",
        options: [
          { key: "A", text: "Nhiệt độ" },
          { key: "B", text: "Nồng độ" },
          { key: "C", text: "Chất xúc tác" },
          { key: "D", text: "Áp suất" },
        ],
        correctAnswer: "C",
        explanation:
          "Chất xúc tác chỉ giúp hệ đạt cân bằng nhanh hơn, không làm chuyển dịch cân bằng.",
        points: 1,
      },
      {
        id: "fb-11-p2-1",
        part: "PART_2_TRUE_FALSE",
        sortOrder: 1,
        prompt:
          "Xét phản ứng tổng hợp ammonia: N2(g) + 3H2(g) ⇌ 2NH3(g) với ΔrH°298 = -91,8 kJ:",
        options: [
          { key: "a", text: "Phản ứng chiều thuận là phản ứng tỏa nhiệt." },
          {
            key: "b",
            text: "Tăng áp suất chung làm cân bằng dịch chuyển theo chiều thuận.",
          },
          {
            key: "c",
            text: "Tăng nhiệt độ làm cân bằng dịch chuyển theo chiều thuận.",
          },
          {
            key: "d",
            text: "Hóa lỏng tách bớt NH3 làm cân bằng dịch chuyển theo chiều thuận.",
          },
        ],
        trueFalseAnswers: { a: true, b: true, c: false, d: true },
        explanation:
          "ΔrH < 0 nên chiều thuận tỏa nhiệt; tăng nhiệt độ dịch theo chiều thu nhiệt (chiều nghịch).",
        points: 3,
      },
      {
        id: "fb-11-p3-1",
        part: "PART_3_SHORT_ANSWER",
        sortOrder: 1,
        prompt:
          "Tính pH của dung dịch Ba(OH)2 nồng độ 0,005 M ở 25°C (điện li hoàn toàn).",
        options: [],
        correctAnswer: "12",
        explanation: "[OH−] = 2 × 0,005 = 10^-2 M → pOH = 2 → pH = 12.",
        points: 2,
      },
      {
        id: "fb-11-p3-2",
        part: "PART_3_SHORT_ANSWER",
        sortOrder: 2,
        prompt:
          "Chuẩn độ 10 mL dung dịch HCl cần vừa đúng 15 mL dung dịch NaOH 0,1 M. Nồng độ mol (M) của HCl là bao nhiêu?",
        options: [],
        correctAnswer: "0.15",
        explanation: "C(HCl) = (0,1 × 15) / 10 = 0,15 M.",
        points: 2,
      },
    ],
  },
];
