export type ElementCategory =
  | "NONMETAL"
  | "NOBLE_GAS"
  | "ALKALI_METAL"
  | "ALKALINE_EARTH"
  | "METALLOID"
  | "HALOGEN"
  | "POST_TRANSITION"
  | "TRANSITION_METAL"
  | "LANTHANIDE"
  | "ACTINIDE";

export type ElementBlock = "s" | "p" | "d" | "f";
export type ElementState = "Rắn" | "Lỏng" | "Khí" | "Nhân tạo";

export interface FullPeriodicElement {
  z: number;
  symbol: string;
  /** Tên chuẩn IUPAC theo SGK GDPT 2018 */
  name: string;
  /** Tên tiếng Việt cũ quen thuộc (giúp học sinh tra cứu dễ hơn) */
  legacyName?: string;
  /** Nguyên tử khối dùng trong bài tập phổ thông (làm tròn chuẩn THPT với 30 nguyên tố trọng tâm) */
  mass: number;
  /** Nguyên tử khối IUPAC chính xác */
  exactMass: number;
  period: number; // 1..7
  /** Cột 1..18 trên bảng chính; 1..15 trong hàng Lanthanide/Actinide (cột hiển thị 4..18) */
  gridRow: number; // 1..7 (main), 9 (Lanthanide), 10 (Actinide)
  gridCol: number; // 1..18
  groupLabel: string;
  block: ElementBlock;
  category: ElementCategory;
  state: ElementState;
  electronegativity: number | null;
  electronConfig: string;
  shells: number[];
  commonValences: string;
  examImportant?: boolean;
  highlightNote: string;
}

export interface ElementCategoryMeta {
  id: ElementCategory;
  label: string;
  shortLabel: string;
  bgClass: string;
  borderClass: string;
  textClass: string;
  dotHex: string;
}

export const ELEMENT_CATEGORIES: ElementCategoryMeta[] = [
  {
    id: "ALKALI_METAL",
    label: "Kim loại kiềm (IA)",
    shortLabel: "KL kiềm",
    bgClass: "bg-[#FCE6EB]",
    borderClass: "border-[#E3A0B0]",
    textClass: "text-[#9B2C47]",
    dotHex: "#D95D7A",
  },
  {
    id: "ALKALINE_EARTH",
    label: "Kim loại kiềm thổ (IIA)",
    shortLabel: "KL kiềm thổ",
    bgClass: "bg-[#FBF0DA]",
    borderClass: "border-[#DFBD80]",
    textClass: "text-[#7C5318]",
    dotHex: "#D49B3E",
  },
  {
    id: "TRANSITION_METAL",
    label: "Kim loại chuyển tiếp (nhóm B)",
    shortLabel: "Chuyển tiếp",
    bgClass: "bg-[#F2ECF8]",
    borderClass: "border-[#CEBAE2]",
    textClass: "text-[#583B78]",
    dotHex: "#8B63B5",
  },
  {
    id: "POST_TRANSITION",
    label: "Kim loại sau chuyển tiếp",
    shortLabel: "Sau CT",
    bgClass: "bg-[#E6F4F1]",
    borderClass: "border-[#A8D5CB]",
    textClass: "text-[#1E6055]",
    dotHex: "#3C998A",
  },
  {
    id: "METALLOID",
    label: "Á kim",
    shortLabel: "Á kim",
    bgClass: "bg-[#EFF4E1]",
    borderClass: "border-[#C2D399]",
    textClass: "text-[#4A5E1E]",
    dotHex: "#7C9B3B",
  },
  {
    id: "NONMETAL",
    label: "Phi kim",
    shortLabel: "Phi kim",
    bgClass: "bg-[#FDECE7]",
    borderClass: "border-[#EEB5A4]",
    textClass: "text-[#9A3A22]",
    dotHex: "#D86A4D",
  },
  {
    id: "HALOGEN",
    label: "Halogen (VIIA)",
    shortLabel: "Halogen",
    bgClass: "bg-[#FFF3DB]",
    borderClass: "border-[#E8BF71]",
    textClass: "text-[#8A540E]",
    dotHex: "#E09626",
  },
  {
    id: "NOBLE_GAS",
    label: "Khí hiếm (VIIIA)",
    shortLabel: "Khí hiếm",
    bgClass: "bg-[#E6F1FA]",
    borderClass: "border-[#A9CBE8]",
    textClass: "text-[#1E5380]",
    dotHex: "#448BC5",
  },
  {
    id: "LANTHANIDE",
    label: "Họ Lanthanide (57–71)",
    shortLabel: "Lanthanide",
    bgClass: "bg-[#F9EAF3]",
    borderClass: "border-[#DFB0CE]",
    textClass: "text-[#803364]",
    dotHex: "#C0649E",
  },
  {
    id: "ACTINIDE",
    label: "Họ Actinide (89–103)",
    shortLabel: "Actinide",
    bgClass: "bg-[#F4EBE5]",
    borderClass: "border-[#D4B4A0]",
    textClass: "text-[#6D442C]",
    dotHex: "#A66E4E",
  },
];

export const CATEGORY_META_MAP: Record<ElementCategory, ElementCategoryMeta> =
  Object.fromEntries(ELEMENT_CATEGORIES.map((c) => [c.id, c])) as Record<
    ElementCategory,
    ElementCategoryMeta
  >;

export const GROUP_HEADERS: Array<{ col: number; iupac: number; classic: string }> = [
  { col: 1, iupac: 1, classic: "IA" },
  { col: 2, iupac: 2, classic: "IIA" },
  { col: 3, iupac: 3, classic: "IIIB" },
  { col: 4, iupac: 4, classic: "IVB" },
  { col: 5, iupac: 5, classic: "VB" },
  { col: 6, iupac: 6, classic: "VIB" },
  { col: 7, iupac: 7, classic: "VIIB" },
  { col: 8, iupac: 8, classic: "VIIIB" },
  { col: 9, iupac: 9, classic: "VIIIB" },
  { col: 10, iupac: 10, classic: "VIIIB" },
  { col: 11, iupac: 11, classic: "IB" },
  { col: 12, iupac: 12, classic: "IIB" },
  { col: 13, iupac: 13, classic: "IIIA" },
  { col: 14, iupac: 14, classic: "IVA" },
  { col: 15, iupac: 15, classic: "VA" },
  { col: 16, iupac: 16, classic: "VIA" },
  { col: 17, iupac: 17, classic: "VIIA" },
  { col: 18, iupac: 18, classic: "VIIIA" },
];

type CompactRow = [
  z: number,
  symbol: string,
  name: string,
  legacyName: string | undefined,
  mass: number,
  exactMass: number,
  period: number,
  gridRow: number,
  gridCol: number,
  groupLabel: string,
  block: ElementBlock,
  category: ElementCategory,
  state: ElementState,
  en: number | null,
  electronConfig: string,
  shells: number[],
  valences: string,
  examImportant: boolean,
  note: string,
];

const RAW_118_ELEMENTS: CompactRow[] = [
  // Period 1
  [1, "H", "Hydrogen", "Hiđro", 1, 1.008, 1, 1, 1, "IA", "s", "NONMETAL", "Khí", 2.2, "1s¹", [1], "+1, -1", true, "Nguyên tố nhẹ nhất vũ trụ; khí H₂ cháy nổ mạnh với O₂ tạo H₂O."],
  [2, "He", "Helium", "Heli", 4, 4.003, 1, 1, 18, "VIIIA", "s", "NOBLE_GAS", "Khí", null, "1s²", [2], "0", true, "Khí hiếm bền vững với lớp vỏ 2e bão hòa, dùng bơm khinh khí cầu an toàn."],

  // Period 2
  [3, "Li", "Lithium", "Liti", 7, 6.94, 2, 2, 1, "IA", "s", "ALKALI_METAL", "Rắn", 0.98, "[He] 2s¹", [2, 1], "+1", true, "Kim loại nhẹ nhất (d = 0,53 g/cm³), lõi chế tạo pin Li-ion cho điện thoại và xe điện."],
  [4, "Be", "Beryllium", "Beri", 9, 9.012, 2, 2, 2, "IIA", "s", "ALKALINE_EARTH", "Rắn", 1.57, "[He] 2s²", [2, 2], "+2", true, "Kim loại kiềm thổ đặc biệt: KHÔNG tác dụng với nước kể cả đun nóng; Be(OH)₂ lưỡng tính."],
  [5, "B", "Boron", "Bo", 11, 10.81, 2, 2, 13, "IIIA", "p", "METALLOID", "Rắn", 2.04, "[He] 2s²2p¹", [2, 3], "+3", false, "Á kim cứng dùng sản xuất thủy tinh chịu nhiệt borosilicate (dụng cụ phòng thí nghiệm)."],
  [6, "C", "Carbon", "Cacbon", 12, 12.011, 2, 2, 14, "IVA", "p", "NONMETAL", "Rắn", 2.55, "[He] 2s²2p²", [2, 4], "-4, +2, +4", true, "Khung xương của toàn bộ Hóa học Hữu cơ; có các dạng thù hình kim cương, than chì, fulleren."],
  [7, "N", "Nitrogen", "Nitơ", 14, 14.007, 2, 2, 15, "VA", "p", "NONMETAL", "Khí", 3.04, "[He] 2s²2p³", [2, 5], "-3 đến +5", true, "Chiếm ~78% thể tích không khí; liên kết ba N≡N rất bền nên trơ ở nhiệt độ thường."],
  [8, "O", "Oxygen", "Oxi", 16, 15.999, 2, 2, 16, "VIA", "p", "NONMETAL", "Khí", 3.44, "[He] 2s²2p⁴", [2, 6], "-2 (-1 trong H₂O₂)", true, "Chiếm ~21% không khí và gần 50% khối lượng vỏ Trái Đất; chất oxi hóa phổ biến nhất."],
  [9, "F", "Fluorine", "Flo", 19, 18.998, 2, 2, 17, "VIIA", "p", "HALOGEN", "Khí", 3.98, "[He] 2s²2p⁵", [2, 7], "-1 (duy nhất)", true, "Phi kim mạnh nhất bảng tuần hoàn, độ âm điện lớn nhất (3,98); AgF tan tốt trong nước!"],
  [10, "Ne", "Neon", "Neon", 20, 20.18, 2, 2, 18, "VIIIA", "p", "NOBLE_GAS", "Khí", null, "[He] 2s²2p⁶", [2, 8], "0", true, "Khí hiếm lớp vỏ Octet bền vững 8e ngoài cùng, phát ánh sáng đỏ cam trong đèn quảng cáo."],

  // Period 3
  [11, "Na", "Sodium", "Natri", 23, 22.99, 3, 3, 1, "IA", "s", "ALKALI_METAL", "Rắn", 0.93, "[Ne] 3s¹", [2, 8, 1], "+1", true, "Kim loại kiềm mềm cắt được bằng dao, phản ứng mãnh liệt với H₂O; ngọn lửa màu VÀNG."],
  [12, "Mg", "Magnesium", "Magie", 24, 24.305, 3, 3, 2, "IIA", "s", "ALKALINE_EARTH", "Rắn", 1.31, "[Ne] 3s²", [2, 8, 2], "+2", true, "Cháy sáng chói trong O₂ và cả trong khí CO₂; thành phần trung tâm của chất diệp lục."],
  [13, "Al", "Aluminium", "Nhôm", 27, 26.982, 3, 3, 13, "IIIA", "p", "POST_TRANSITION", "Rắn", 1.61, "[Ne] 3s²3p¹", [2, 8, 3], "+3", true, "Kim loại phổ biến nhất vỏ Trái Đất; Al₂O₃ & Al(OH)₃ lưỡng tính; Al thụ động trong HNO₃, H₂SO₄ đặc nguội."],
  [14, "Si", "Silicon", "Silic", 28, 28.085, 3, 3, 14, "IVA", "p", "METALLOID", "Rắn", 1.9, "[Ne] 3s²3p²", [2, 8, 4], "-4, +4", true, "Vật liệu bán dẫn nền tảng của chip vi xử lý, pin mặt trời và cát thạch anh SiO₂."],
  [15, "P", "Phosphorus", "Photpho", 31, 30.974, 3, 3, 15, "VA", "p", "NONMETAL", "Rắn", 2.19, "[Ne] 3s²3p³", [2, 8, 5], "-3, +3, +5", true, "Có dạng P trắng (rất độc, tự bốc cháy) và P đỏ (vỏ bao diêm); thành phần phân lân và ADN/ATP."],
  [16, "S", "Sulfur", "Lưu huỳnh", 32, 32.06, 3, 3, 16, "VIA", "p", "NONMETAL", "Rắn", 2.58, "[Ne] 3s²3p⁴", [2, 8, 6], "-2, +4, +6", true, "Chất rắn màu vàng, vừa có tính khử vừa có tính oxi hóa; phản ứng với Hg ngay ở nhiệt độ thường."],
  [17, "Cl", "Chlorine", "Clo", 35.5, 35.45, 3, 3, 17, "VIIA", "p", "HALOGEN", "Khí", 3.16, "[Ne] 3s²3p⁵", [2, 8, 7], "-1, +1, +3, +5, +7", true, "Nhớ M(Cl) = 35,5 (không làm tròn 35 hoặc 36 khi bấm máy!); khí màu vàng lục, mùi xốc."],
  [18, "Ar", "Argon", "Agon", 40, 39.948, 3, 3, 18, "VIIIA", "p", "NOBLE_GAS", "Khí", null, "[Ne] 3s²3p⁶", [2, 8, 8], "0", true, "Khí hiếm phổ biến nhất trong khí quyển (~0,93%), dùng làm khí bảo vệ trong bóng đèn và hàn kim loại."],

  // Period 4
  [19, "K", "Potassium", "Kali", 39, 39.098, 4, 4, 1, "IA", "s", "ALKALI_METAL", "Rắn", 0.82, "[Ar] 4s¹", [2, 8, 8, 1], "+1", true, "Kim loại kiềm rất mạnh, cháy với ngọn lửa màu TÍM hoa cà đặc trưng; nguyên tố dinh dưỡng phân kali."],
  [20, "Ca", "Calcium", "Canxi", 40, 40.078, 4, 4, 2, "IIA", "s", "ALKALINE_EARTH", "Rắn", 1.0, "[Ar] 4s²", [2, 8, 8, 2], "+2", true, "Thành phần xương và đá vôi CaCO₃; nước cứng chứa nhiều ion Ca²⁺ và Mg²⁺."],
  [21, "Sc", "Scandium", "Scandi", 45, 44.956, 4, 4, 3, "IIIB", "d", "TRANSITION_METAL", "Rắn", 1.36, "[Ar] 3d¹4s²", [2, 8, 9, 2], "+3", false, "Kim loại chuyển tiếp đầu tiên, dùng chế tạo hợp kim nhôm–scandi siêu nhẹ cho khung xe đạp và hàng không."],
  [22, "Ti", "Titanium", "Titan", 48, 47.867, 4, 4, 4, "IVB", "d", "TRANSITION_METAL", "Rắn", 1.54, "[Ar] 3d²4s²", [2, 8, 10, 2], "+2, +3, +4", false, "Siêu bền, nhẹ và chống ăn mòn tuyệt hảo; dùng làm vỏ máy bay, tàu vũ trụ và khớp nhân tạo y tế."],
  [23, "V", "Vanadium", "Vanadi", 51, 50.942, 4, 4, 5, "VB", "d", "TRANSITION_METAL", "Rắn", 1.63, "[Ar] 3d³4s²", [2, 8, 11, 2], "+2, +3, +4, +5", false, "V₂O₅ là xúc tác kinh điển oxi hóa SO₂ thành SO₃ trong công nghiệp sản xuất H₂SO₄ (phương pháp tiếp xúc)."],
  [24, "Cr", "Chromium", "Crom", 52, 51.996, 4, 4, 6, "VIB", "d", "TRANSITION_METAL", "Rắn", 1.66, "[Ar] 3d⁵4s¹", [2, 8, 13, 1], "+2, +3, +6", true, "Kim loại CỨNG NHẤT; cấu hình electron bán bão hòa đặc biệt 3d⁵4s¹! Cr(OH)₃ lưỡng tính."],
  [25, "Mn", "Manganese", "Mangan", 55, 54.938, 4, 4, 7, "VIIB", "d", "TRANSITION_METAL", "Rắn", 1.55, "[Ar] 3d⁵4s²", [2, 8, 13, 2], "+2, +4, +7", true, "KMnO₄ (thuốc tím) là chất oxi hóa mạnh quen thuộc; MnO₂ xúc tác phân hủy H₂O₂ và KClO₃."],
  [26, "Fe", "Iron", "Sắt", 56, 55.845, 4, 4, 8, "VIIIB", "d", "TRANSITION_METAL", "Rắn", 1.83, "[Ar] 3d⁶4s²", [2, 8, 14, 2], "+2, +3", true, "Kim loại quan trọng nhất trong luyện kim & đề thi THPT; nhớ cặp Fe²⁺/Fe³⁺ và thụ động trong HNO₃, H₂SO₄ đặc nguội."],
  [27, "Co", "Cobalt", "Coban", 59, 58.933, 4, 4, 9, "VIIIB", "d", "TRANSITION_METAL", "Rắn", 1.88, "[Ar] 3d⁷4s²", [2, 8, 15, 2], "+2, +3", false, "Tạo sắc xanh lam cobalt cho gốm sứ, thành phần vitamin B₁₂ và cực dương pin xe điện."],
  [28, "Ni", "Nickel", "Niken", 59, 58.693, 4, 4, 10, "VIIIB", "d", "TRANSITION_METAL", "Rắn", 1.91, "[Ar] 3d⁸4s²", [2, 8, 16, 2], "+2", true, "Xúc tác quen thuộc trong phản ứng cộng H₂ (hiđro hóa alkene, alkyne, chất béo lỏng thành rắn)."],
  [29, "Cu", "Copper", "Đồng", 64, 63.546, 4, 4, 11, "IB", "d", "TRANSITION_METAL", "Rắn", 1.9, "[Ar] 3d¹⁰4s¹", [2, 8, 18, 1], "+1, +2", true, "Cấu hình bão hòa đặc biệt 3d¹⁰4s¹; đứng sau H nên không tan trong HCl loãng nhưng tan mạnh trong HNO₃ và FeCl₃!"],
  [30, "Zn", "Zinc", "Kẽm", 65, 65.38, 4, 4, 12, "IIB", "d", "TRANSITION_METAL", "Rắn", 1.65, "[Ar] 3d¹⁰4s²", [2, 8, 18, 2], "+2", true, "Zn(OH)₂ và ZnO có tính lưỡng tính; dùng bảo vệ thép bằng phương pháp điện hóa và làm cực âm pin Zn–Cu."],
  [31, "Ga", "Gallium", "Gali", 70, 69.723, 4, 4, 13, "IIIA", "p", "POST_TRANSITION", "Rắn", 1.81, "[Ar] 3d¹⁰4s²4p¹", [2, 8, 18, 3], "+3", false, "Nhiệt độ nóng chảy cực thấp (29,76°C) nên tan chảy ngay trên lòng bàn tay; dùng trong đèn LED GaN."],
  [32, "Ge", "Germanium", "Gemani", 73, 72.63, 4, 4, 14, "IVA", "p", "METALLOID", "Rắn", 2.01, "[Ar] 3d¹⁰4s²4p²", [2, 8, 18, 4], "+2, +4", false, "Chất bán dẫn dùng trong cáp quang, thấu kính hồng ngoại và linh kiện điện tử tốc độ cao."],
  [33, "As", "Arsenic", "Asen", 75, 74.922, 4, 4, 15, "VA", "p", "METALLOID", "Rắn", 2.18, "[Ar] 3d¹⁰4s²4p³", [2, 8, 18, 5], "-3, +3, +5", false, "Á kim có hợp chất As₂O₃ (thạch tín) rất độc; dùng lượng siêu nhỏ pha tạp bán dẫn GaAs."],
  [34, "Se", "Selenium", "Selen", 79, 78.971, 4, 4, 16, "VIA", "p", "NONMETAL", "Rắn", 2.55, "[Ar] 3d¹⁰4s²4p⁴", [2, 8, 18, 6], "-2, +4, +6", false, "Phi kim có tính quang dẫn (dẫn điện tăng mạnh khi chiếu sáng), dùng trong máy photocopy và vi chất dinh dưỡng."],
  [35, "Br", "Bromine", "Brom", 80, 79.904, 4, 4, 17, "VIIA", "p", "HALOGEN", "Lỏng", 2.96, "[Ar] 3d¹⁰4s²4p⁵", [2, 8, 18, 7], "-1, +1, +5", true, "PHI KIM DUY NHẤT ở trạng thái lỏng (màu nâu đỏ) ở điều kiện thường; nước Br₂ nhận biết nối đôi, SO₂, phenol, aniline!"],
  [36, "Kr", "Krypton", "Kripton", 84, 83.798, 4, 4, 18, "VIIIA", "p", "NOBLE_GAS", "Khí", 3.0, "[Ar] 3d¹⁰4s²4p⁶", [2, 8, 18, 8], "0", false, "Khí hiếm phát sáng trắng rực rỡ trong đèn flash nhiếp ảnh tốc độ cao và đèn sân bay."],

  // Period 5
  [37, "Rb", "Rubidium", "Rubiđi", 85.5, 85.468, 5, 5, 1, "IA", "s", "ALKALI_METAL", "Rắn", 0.82, "[Kr] 5s¹", [2, 8, 18, 8, 1], "+1", false, "Kim loại kiềm rất hoạt động, bốc cháy ngay trong không khí ẩm; dùng trong đồng hồ nguyên tử."],
  [38, "Sr", "Strontium", "Stronti", 88, 87.62, 5, 5, 2, "IIA", "s", "ALKALINE_EARTH", "Rắn", 0.95, "[Kr] 5s²", [2, 8, 18, 8, 2], "+2", false, "Muối strontium tạo sắc ĐỎ THẮM rực rỡ trong pháo hoa và pháo sáng tín hiệu."],
  [39, "Y", "Yttrium", "Ytri", 89, 88.906, 5, 5, 3, "IIIB", "d", "TRANSITION_METAL", "Rắn", 1.22, "[Kr] 4d¹5s²", [2, 8, 18, 9, 2], "+3", false, "Thành phần tinh thể laser YAG và vật liệu siêu dẫn nhiệt độ cao YBCO."],
  [40, "Zr", "Zirconium", "Ziconi", 91, 91.224, 5, 5, 4, "IVB", "d", "TRANSITION_METAL", "Rắn", 1.33, "[Kr] 4d²5s²", [2, 8, 18, 10, 2], "+4", false, "Chịu nhiệt & chống ăn mòn cực cao; ZrO₂ dùng làm răng sứ thẩm mỹ và đá giả kim cương."],
  [41, "Nb", "Niobium", "Niobi", 93, 92.906, 5, 5, 5, "VB", "d", "TRANSITION_METAL", "Rắn", 1.6, "[Kr] 4d⁴5s¹", [2, 8, 18, 12, 1], "+5", false, "Dùng chế tạo nam châm siêu dẫn trong máy chụp cộng hưởng từ MRI và thép siêu bền."],
  [42, "Mo", "Molybdenum", "Molipđen", 96, 95.95, 5, 5, 6, "VIB", "d", "TRANSITION_METAL", "Rắn", 2.16, "[Kr] 4d⁵5s¹", [2, 8, 18, 13, 1], "+4, +6", false, "Kim loại có điểm nóng chảy rất cao (2623°C), hợp kim thép chịu lực cho động cơ phản lực."],
  [43, "Tc", "Technetium", "Tecneti", 98, 98, 5, 5, 7, "VIIB", "d", "TRANSITION_METAL", "Nhân tạo", 1.9, "[Kr] 4d⁵5s²", [2, 8, 18, 13, 2], "+4, +7", false, "Nguyên tố nhẹ nhất không có đồng vị bền; đồng vị Tc-99m ứng dụng rộng rãi trong chẩn đoán hình ảnh y học hạt nhân."],
  [44, "Ru", "Ruthenium", "Ruteni", 101, 101.07, 5, 5, 8, "VIIIB", "d", "TRANSITION_METAL", "Rắn", 2.2, "[Kr] 4d⁷5s¹", [2, 8, 18, 15, 1], "+3, +4", false, "Thuộc nhóm kim loại bạch kim, dùng làm xúc tác hữu cơ đoạt giải Nobel (phản ứng Grubbs) và ổ đĩa cứng."],
  [45, "Rh", "Rhodium", "Rođi", 103, 102.91, 5, 5, 9, "VIIIB", "d", "TRANSITION_METAL", "Rắn", 2.28, "[Kr] 4d⁸5s¹", [2, 8, 18, 16, 1], "+3", false, "Một trong những kim loại quý đắt nhất thế giới, dùng trong bộ chuyển đổi xúc tác xử lý khí thải ô tô."],
  [46, "Pd", "Palladium", "Palađi", 106, 106.42, 5, 5, 10, "VIIIB", "d", "TRANSITION_METAL", "Rắn", 2.2, "[Kr] 4d¹⁰", [2, 8, 18, 18], "+2, +4", false, "Cấu hình đặc biệt không có electron 5s; xúc tác Lindlar (Pd/PbCO₃) cộng H₂ vào alkyne dừng ở alkene!"],
  [47, "Ag", "Silver", "Bạc", 108, 107.87, 5, 5, 11, "IB", "d", "TRANSITION_METAL", "Rắn", 1.93, "[Kr] 4d¹⁰5s¹", [2, 8, 18, 18, 1], "+1", true, "Dẫn điện & dẫn nhiệt TỐT NHẤT trong tất cả kim loại; nhớ M(Ag) = 108 để giải bài toán tráng bạc!"],
  [48, "Cd", "Cadmium", "Cađimi", 112, 112.41, 5, 5, 12, "IIB", "d", "TRANSITION_METAL", "Rắn", 1.69, "[Kr] 4d¹⁰5s²", [2, 8, 18, 18, 2], "+2", false, "Kim loại mềm màu trắng bạc dùng trong pin sạc Ni-Cd và thanh điều khiển lò phản ứng hạt nhân."],
  [49, "In", "Indium", "Inđi", 115, 114.82, 5, 5, 13, "IIIA", "p", "POST_TRANSITION", "Rắn", 1.78, "[Kr] 4d¹⁰5s²5p¹", [2, 8, 18, 18, 3], "+3", false, "Oxide ITO (Indium Tin Oxide) vừa trong suốt vừa dẫn điện — lớp phủ cảm ứng của mọi màn hình smartphone."],
  [50, "Sn", "Tin", "Thiếc", 119, 118.71, 5, 5, 14, "IVA", "p", "POST_TRANSITION", "Rắn", 1.96, "[Kr] 4d¹⁰5s²5p²", [2, 8, 18, 18, 4], "+2, +4", false, "Dùng tráng hộp đựng thực phẩm chống gỉ và chế tạo hợp kim thiếc hàn linh kiện điện tử."],
  [51, "Sb", "Antimony", "Antimon", 122, 121.76, 5, 5, 15, "VA", "p", "METALLOID", "Rắn", 2.05, "[Kr] 4d¹⁰5s²5p³", [2, 8, 18, 18, 5], "-3, +3, +5", false, "Á kim dùng làm chất chống cháy cho vải/nhựa và tăng độ cứng cho bản cực ắc quy chì."],
  [52, "Te", "Tellurium", "Telu", 128, 127.6, 5, 5, 16, "VIA", "p", "METALLOID", "Rắn", 2.1, "[Kr] 4d¹⁰5s²5p⁴", [2, 8, 18, 18, 6], "-2, +4, +6", false, "Á kim hiếm ứng dụng trong pin mặt trời màng mỏng CdTe và bộ làm lạnh nhiệt điện."],
  [53, "I", "Iodine", "Iot", 127, 126.9, 5, 5, 17, "VIIA", "p", "HALOGEN", "Rắn", 2.66, "[Kr] 4d¹⁰5s²5p⁵", [2, 8, 18, 18, 7], "-1, +5, +7", true, "Tinh thể màu tím đen, dễ thăng hoa; làm hồ tinh bột hóa XANH TÍM; thiếu iodine gây bệnh bướu cổ."],
  [54, "Xe", "Xenon", "Xenon", 131, 131.29, 5, 5, 18, "VIIIA", "p", "NOBLE_GAS", "Khí", 2.6, "[Kr] 4d¹⁰5s²5p⁶", [2, 8, 18, 18, 8], "0, +2, +4, +6", false, "Khí hiếm đầu tiên tổng hợp được hợp chất hóa học (XePtF₆); dùng làm đèn pha ô tô và động cơ ion tàu vũ trụ."],

  // Period 6 (main row 6; 57-71 are in row 9)
  [55, "Cs", "Caesium", "Xesi", 133, 132.91, 6, 6, 1, "IA", "s", "ALKALI_METAL", "Rắn", 0.79, "[Xe] 6s¹", [2, 8, 18, 18, 8, 1], "+1", false, "Kim loại hoạt động mạnh nhất bền trong tự nhiên (độ âm điện thấp nhất 0,79); chuẩn định nghĩa 1 giây của đồng hồ nguyên tử."],
  [56, "Ba", "Barium", "Bari", 137, 137.33, 6, 6, 2, "IIA", "s", "ALKALINE_EARTH", "Rắn", 0.89, "[Xe] 6s²", [2, 8, 18, 18, 8, 2], "+2", true, "Nhớ ngay: M(Ba) = 137, M(BaSO₄) = 233 (trắng, không tan trong acid), M(BaCO₃) = 197."],
  [72, "Hf", "Hafnium", "Hafini", 178.5, 178.49, 6, 6, 4, "IVB", "d", "TRANSITION_METAL", "Rắn", 1.3, "[Xe] 4f¹⁴5d²6s²", [2, 8, 18, 32, 10, 2], "+4", false, "Lớp cách điện cổng siêu mỏng HfO₂ trong mọi bộ vi xử lý máy tính hiện đại."],
  [73, "Ta", "Tantalum", "Tantan", 181, 180.95, 6, 6, 5, "VB", "d", "TRANSITION_METAL", "Rắn", 1.5, "[Xe] 4f¹⁴5d³6s²", [2, 8, 18, 32, 11, 2], "+5", false, "Chống ăn mòn gần như tuyệt đối với acid; dùng chế tạo tụ điện siêu nhỏ trong smartphone và thiết bị phẫu thuật."],
  [74, "W", "Tungsten", "Vonfram", 184, 183.84, 6, 6, 6, "VIB", "d", "TRANSITION_METAL", "Rắn", 2.36, "[Xe] 4f¹⁴5d⁴6s²", [2, 8, 18, 32, 12, 2], "+6", true, "Kim loại có NHIỆT ĐỘ NÓNG CHẢY CAO NHẤT (3422°C), dùng làm dây tóc bóng đèn sợi đốt."],
  [75, "Re", "Rhenium", "Reni", 186, 186.21, 6, 6, 7, "VIIB", "d", "TRANSITION_METAL", "Rắn", 1.9, "[Xe] 4f¹⁴5d⁵6s²", [2, 8, 18, 32, 13, 2], "+4, +7", false, "Siêu hợp kim chịu nhiệt dùng cho cánh tuabin động cơ máy bay phản lực."],
  [76, "Os", "Osmium", "Osimi", 190, 190.23, 6, 6, 8, "VIIIB", "d", "TRANSITION_METAL", "Rắn", 2.2, "[Xe] 4f¹⁴5d⁶6s²", [2, 8, 18, 32, 14, 2], "+4, +8", false, "Kim loại có KHỐI LƯỢNG RIÊNG LỚN NHẤT tự nhiên (22,59 g/cm³ — nặng gấp đôi chì!)."],
  [77, "Ir", "Iridium", "Iriđi", 192, 192.22, 6, 6, 9, "VIIIB", "d", "TRANSITION_METAL", "Rắn", 2.2, "[Xe] 4f¹⁴5d⁷6s²", [2, 8, 18, 32, 15, 2], "+3, +4", false, "Kim loại chống ăn mòn mạnh nhất; giàu trong lớp trầm tích thiên thạch thời khủng long tuyệt chủng."],
  [78, "Pt", "Platinum", "Platin", 195, 195.08, 6, 6, 10, "VIIIB", "d", "TRANSITION_METAL", "Rắn", 2.28, "[Xe] 4f¹⁴5d⁹6s¹", [2, 8, 18, 32, 17, 1], "+2, +4", true, "Kim loại quý trơ, xúc tác quan trọng trong sản xuất HNO₃ (quy trình Ostwald) và pin nhiên liệu hydro."],
  [79, "Au", "Gold", "Vàng", 197, 196.97, 6, 6, 11, "IB", "d", "TRANSITION_METAL", "Rắn", 2.54, "[Xe] 4f¹⁴5d¹⁰6s¹", [2, 8, 18, 32, 18, 1], "+1, +3", true, "Kim loại DẺO NHẤT (dát mỏng dưới 0,1 μm); không tan trong HNO₃ đặc mà chỉ tan trong nước cường toan (HCl + HNO₃ tỉ lệ 3:1)."],
  [80, "Hg", "Mercury", "Thủy ngân", 201, 200.59, 6, 6, 12, "IIB", "d", "TRANSITION_METAL", "Lỏng", 2.0, "[Xe] 4f¹⁴5d¹⁰6s²", [2, 8, 18, 32, 18, 2], "+1, +2", true, "KIM LOẠI DUY NHẤT ở trạng thái lỏng ở điều kiện thường (-38,8°C); khi vỡ nhiệt kế rắc bột lưu huỳnh (S) để thu gom!"],
  [81, "Tl", "Thallium", "Tali", 204, 204.38, 6, 6, 13, "IIIA", "p", "POST_TRANSITION", "Rắn", 1.62, "[Xe] 4f¹⁴5d¹⁰6s²6p¹", [2, 8, 18, 32, 18, 3], "+1, +3", false, "Kim loại mềm màu xám bạc, ứng dụng trong thiết bị phát hiện tia hồng ngoại và chụp xạ hình tim."],
  [82, "Pb", "Lead", "Chì", 207, 207.2, 6, 6, 14, "IVA", "p", "POST_TRANSITION", "Rắn", 2.33, "[Xe] 4f¹⁴5d¹⁰6s²6p²", [2, 8, 18, 32, 18, 4], "+2, +4", true, "Kim loại nặng dùng làm bản cực ắc quy chì và tấm chắn tia X; PbS kết tủa màu ĐEN không tan trong acid loãng."],
  [83, "Bi", "Bismuth", "Bitmut", 209, 208.98, 6, 6, 15, "VA", "p", "POST_TRANSITION", "Rắn", 2.02, "[Xe] 4f¹⁴5d¹⁰6s²6p³", [2, 8, 18, 32, 18, 5], "+3, +5", false, "Tạo tinh thể bậc thang óng ánh bảy sắc cầu vồng tuyệt đẹp; ít độc, dùng trong thuốc đau dạ dày."],
  [84, "Po", "Polonium", "Poloni", 209, 209, 6, 6, 16, "VIA", "p", "POST_TRANSITION", "Rắn", 2.0, "[Xe] 4f¹⁴5d¹⁰6s²6p⁴", [2, 8, 18, 32, 18, 6], "+2, +4", false, "Nguyên tố phóng xạ mạnh do Marie và Pierre Curie phát hiện năm 1898, đặt tên theo quê hương Ba Lan."],
  [85, "At", "Astatine", "Atatin", 210, 210, 6, 6, 17, "VIIA", "p", "HALOGEN", "Rắn", 2.2, "[Xe] 4f¹⁴5d¹⁰6s²6p⁵", [2, 8, 18, 32, 18, 7], "-1, +1", false, "Nguyên tố tự nhiên hiếm nhất trong vỏ Trái Đất (ước tính toàn vỏ Trái Đất chỉ có vài chục gam tại một thời điểm)."],
  [86, "Rn", "Radon", "Rađon", 222, 222, 6, 6, 18, "VIIIA", "p", "NOBLE_GAS", "Khí", 2.2, "[Xe] 4f¹⁴5d¹⁰6s²6p⁶", [2, 8, 18, 32, 18, 8], "0", false, "Khí hiếm phóng xạ không màu không mùi sinh ra từ sự phân rã tự nhiên của uranium trong đá."],

  // Period 7 (main row 7; 89-103 are in row 10)
  [87, "Fr", "Francium", "Franxi", 223, 223, 7, 7, 1, "IA", "s", "ALKALI_METAL", "Rắn", 0.7, "[Rn] 7s¹", [2, 8, 18, 32, 18, 8, 1], "+1", false, "Kim loại kiềm phóng xạ cực hiếm có chu kỳ bán rã dài nhất chỉ khoảng 22 phút."],
  [88, "Ra", "Radium", "Rađi", 226, 226, 7, 7, 2, "IIA", "s", "ALKALINE_EARTH", "Rắn", 0.9, "[Rn] 7s²", [2, 8, 18, 32, 18, 8, 2], "+2", false, "Kim loại kiềm thổ phóng xạ phát quang xanh lục trong bóng tối, được vợ chồng Curie tách ra từ quặng uran."],
  [104, "Rf", "Rutherfordium", undefined, 267, 267, 7, 7, 4, "IVB", "d", "TRANSITION_METAL", "Nhân tạo", null, "[Rn] 5f¹⁴6d²7s²", [2, 8, 18, 32, 32, 10, 2], "+4", false, "Nguyên tố siêu nặng tổng hợp nhân tạo, đặt theo tên nhà vật lý Ernest Rutherford (người phát hiện hạt nhân nguyên tử)."],
  [105, "Db", "Dubnium", undefined, 268, 268, 7, 7, 5, "VB", "d", "TRANSITION_METAL", "Nhân tạo", null, "[Rn] 5f¹⁴6d³7s²", [2, 8, 18, 32, 32, 11, 2], "+5", false, "Nguyên tố phóng xạ siêu nặng đặt theo tên Viện Nghiên cứu Hạt nhân Dubna (Nga)."],
  [106, "Sg", "Seaborgium", undefined, 269, 269, 7, 7, 6, "VIB", "d", "TRANSITION_METAL", "Nhân tạo", null, "[Rn] 5f¹⁴6d⁴7s²", [2, 8, 18, 32, 32, 12, 2], "+6", false, "Đặt theo tên Glenn T. Seaborg — nhà hóa học Mỹ có công lớn khám phá nhóm nguyên tố siêu uran."],
  [107, "Bh", "Bohrium", undefined, 270, 270, 7, 7, 7, "VIIB", "d", "TRANSITION_METAL", "Nhân tạo", null, "[Rn] 5f¹⁴6d⁵7s²", [2, 8, 18, 32, 32, 13, 2], "+7", false, "Đặt theo tên nhà vật lý Đan Mạch Niels Bohr (tác giả mô hình lớp vỏ electron nguyên tử)."],
  [108, "Hs", "Hassium", undefined, 277, 277, 7, 7, 8, "VIIIB", "d", "TRANSITION_METAL", "Nhân tạo", null, "[Rn] 5f¹⁴6d⁶7s²", [2, 8, 18, 32, 32, 14, 2], "+8", false, "Nguyên tố tổng hợp nhân tạo tại trung tâm nghiên cứu GSI (bang Hesse, Đức)."],
  [109, "Mt", "Meitnerium", undefined, 278, 278, 7, 7, 9, "VIIIB", "d", "TRANSITION_METAL", "Nhân tạo", null, "[Rn] 5f¹⁴6d⁷7s²", [2, 8, 18, 32, 32, 15, 2], "—", false, "Vinh danh nữ nhà vật lý Lise Meitner, người giải thích cơ chế phản ứng phân hạch hạt nhân."],
  [110, "Ds", "Darmstadtium", undefined, 281, 281, 7, 7, 10, "VIIIB", "d", "TRANSITION_METAL", "Nhân tạo", null, "[Rn] 5f¹⁴6d⁸7s²", [2, 8, 18, 32, 32, 16, 2], "—", false, "Nguyên tố nhân tạo cực kỳ không bền, đặt theo tên thành phố Darmstadt (Đức)."],
  [111, "Rg", "Roentgenium", undefined, 282, 282, 7, 7, 11, "IB", "d", "TRANSITION_METAL", "Nhân tạo", null, "[Rn] 5f¹⁴6d⁹7s²", [2, 8, 18, 32, 32, 17, 2], "—", false, "Đặt theo tên Wilhelm Röntgen — nhà vật lý phát hiện ra tia X và nhận giải Nobel Vật lý đầu tiên."],
  [112, "Cn", "Copernicium", undefined, 285, 285, 7, 7, 12, "IIB", "d", "TRANSITION_METAL", "Nhân tạo", null, "[Rn] 5f¹⁴6d¹⁰7s²", [2, 8, 18, 32, 32, 18, 2], "+2", false, "Đặt theo tên nhà thiên văn học Nicolaus Copernicus; dự đoán rất dễ bay hơi tương tự thủy ngân."],
  [113, "Nh", "Nihonium", undefined, 286, 286, 7, 7, 13, "IIIA", "p", "POST_TRANSITION", "Nhân tạo", null, "[Rn] 5f¹⁴6d¹⁰7s²7p¹", [2, 8, 18, 32, 32, 18, 3], "+1, +3", false, "Nguyên tố đầu tiên trong lịch sử được phát hiện tại châu Á (Viện RIKEN, Nhật Bản — 'Nihon')."],
  [114, "Fl", "Flerovium", undefined, 289, 289, 7, 7, 14, "IVA", "p", "POST_TRANSITION", "Nhân tạo", null, "[Rn] 5f¹⁴6d¹⁰7s²7p²", [2, 8, 18, 32, 32, 18, 4], "+2", false, "Nguyên tố siêu nặng nằm gần 'đảo bền vững' lý thuyết trong vật lý hạt nhân."],
  [115, "Mc", "Moscovium", undefined, 290, 290, 7, 7, 15, "VA", "p", "POST_TRANSITION", "Nhân tạo", null, "[Rn] 5f¹⁴6d¹⁰7s²7p³", [2, 8, 18, 32, 32, 18, 5], "+1, +3", false, "Tổng hợp lần đầu năm 2003 bằng cách bắn phá hạt nhân Americium bằng ion Calcium-48."],
  [116, "Lv", "Livermorium", undefined, 293, 293, 7, 7, 16, "VIA", "p", "POST_TRANSITION", "Nhân tạo", null, "[Rn] 5f¹⁴6d¹⁰7s²7p⁴", [2, 8, 18, 32, 32, 18, 6], "+2", false, "Đặt theo tên Phòng thí nghiệm Quốc gia Lawrence Livermore (Mỹ), chỉ tồn tại trong vài mili-giây."],
  [117, "Ts", "Tennessine", undefined, 294, 294, 7, 7, 17, "VIIA", "p", "HALOGEN", "Nhân tạo", null, "[Rn] 5f¹⁴6d¹⁰7s²7p⁵", [2, 8, 18, 32, 32, 18, 7], "-1, +1", false, "Nguyên tố cuối cùng được phát hiện (2010), đứng ở cuối nhóm VIIA (Halogen)."],
  [118, "Og", "Oganesson", undefined, 294, 294, 7, 7, 18, "VIIIA", "p", "NOBLE_GAS", "Nhân tạo", null, "[Rn] 5f¹⁴6d¹⁰7s²7p⁶", [2, 8, 18, 32, 32, 18, 8], "0", false, "Nguyên tố nặng nhất bảng tuần hoàn hiện đại (Z = 118), đặt tên vinh danh giáo sư Yuri Oganessian."],

  // Lanthanides (Row 9, Cols 4..18 => Z = 57..71)
  [57, "La", "Lanthanum", "Lantan", 139, 138.91, 6, 9, 4, "Lanthanide", "f", "LANTHANIDE", "Rắn", 1.1, "[Xe] 5d¹6s²", [2, 8, 18, 18, 9, 2], "+3", false, "Mở đầu họ đất hiếm Lanthanide; dùng làm thấu kính máy ảnh cao cấp và pin xe hybrid."],
  [58, "Ce", "Cerium", "Xeri", 140, 140.12, 6, 9, 5, "Lanthanide", "f", "LANTHANIDE", "Rắn", 1.12, "[Xe] 4f¹5d¹6s²", [2, 8, 18, 19, 9, 2], "+3, +4", false, "Nguyên tố đất hiếm phong phú nhất vỏ Trái Đất; dùng làm đá lửa bật lửa và bột đánh bóng kính."],
  [59, "Pr", "Praseodymium", undefined, 141, 140.91, 6, 9, 6, "Lanthanide", "f", "LANTHANIDE", "Rắn", 1.13, "[Xe] 4f³6s²", [2, 8, 18, 21, 8, 2], "+3", false, "Tạo kính bảo hộ màu vàng lục lọc tia chói cho thợ hàn và chế tạo nam châm siêu mạnh."],
  [60, "Nd", "Neodymium", "Neođim", 144, 144.24, 6, 9, 7, "Lanthanide", "f", "LANTHANIDE", "Rắn", 1.14, "[Xe] 4f⁴6s²", [2, 8, 18, 22, 8, 2], "+3", false, "Tạo ra nam châm vĩnh cửu mạnh nhất thế giới (Nd₂Fe₁₄B), dùng trong tai nghe, ổ cứng và động cơ xe điện."],
  [61, "Pm", "Promethium", undefined, 145, 145, 6, 9, 8, "Lanthanide", "f", "LANTHANIDE", "Nhân tạo", 1.13, "[Xe] 4f⁵6s²", [2, 8, 18, 23, 8, 2], "+3", false, "Nguyên tố phóng xạ duy nhất trong họ Lanthanide; dùng làm nguồn pin hạt nhân siêu nhỏ."],
  [62, "Sm", "Samarium", undefined, 150, 150.36, 6, 9, 9, "Lanthanide", "f", "LANTHANIDE", "Rắn", 1.17, "[Xe] 4f⁶6s²", [2, 8, 18, 24, 8, 2], "+2, +3", false, "Hợp kim SmCo tạo nam châm chịu nhiệt độ rất cao, hoạt động bền bỉ trong động cơ hàng không."],
  [63, "Eu", "Europium", undefined, 152, 151.96, 6, 9, 10, "Lanthanide", "f", "LANTHANIDE", "Rắn", 1.2, "[Xe] 4f⁷6s²", [2, 8, 18, 25, 8, 2], "+2, +3", false, "Phát huỳnh quang đỏ/xanh cực sáng dưới tia UV — dùng trong mực chống làm giả tiền giấy Euro."],
  [64, "Gd", "Gadolinium", undefined, 157, 157.25, 6, 9, 11, "Lanthanide", "f", "LANTHANIDE", "Rắn", 1.2, "[Xe] 4f⁷5d¹6s²", [2, 8, 18, 25, 9, 2], "+3", false, "Phức chất Gd³⁺ là thuốc cản quang tiêu chuẩn giúp hình ảnh chụp cộng hưởng từ MRI rõ nét."],
  [65, "Tb", "Terbium", undefined, 159, 158.93, 6, 9, 12, "Lanthanide", "f", "LANTHANIDE", "Rắn", 1.2, "[Xe] 4f⁹6s²", [2, 8, 18, 27, 8, 2], "+3", false, "Phát quang màu xanh lục tinh khiết dùng trong màn hình và đèn huỳnh quang tiết kiệm điện."],
  [66, "Dy", "Dysprosium", undefined, 162.5, 162.5, 6, 9, 13, "Lanthanide", "f", "LANTHANIDE", "Rắn", 1.22, "[Xe] 4f¹⁰6s²", [2, 8, 18, 28, 8, 2], "+3", false, "Giúp nam châm động cơ xe điện và tuabin điện gió giữ từ tính mạnh ngay cả khi nóng."],
  [67, "Ho", "Holmium", undefined, 165, 164.93, 6, 9, 14, "Lanthanide", "f", "LANTHANIDE", "Rắn", 1.23, "[Xe] 4f¹¹6s²", [2, 8, 18, 29, 8, 2], "+3", false, "Sở hữu mô-men từ lớn nhất trong tất cả nguyên tố tự nhiên; dùng trong laser y khoa tán sỏi."],
  [68, "Er", "Erbium", undefined, 167, 167.26, 6, 9, 15, "Lanthanide", "f", "LANTHANIDE", "Rắn", 1.24, "[Xe] 4f¹²6s²", [2, 8, 18, 30, 8, 2], "+3", false, "Lõi khuếch đại tín hiệu ánh sáng trong hệ thống cáp quang Internet xuyên đại dương."],
  [69, "Tm", "Thulium", undefined, 169, 168.93, 6, 9, 16, "Lanthanide", "f", "LANTHANIDE", "Rắn", 1.25, "[Xe] 4f¹³6s²", [2, 8, 18, 31, 8, 2], "+3", false, "Đất hiếm đắt và hiếm nhất, dùng chế tạo thiết bị chụp X-quang di động siêu gọn."],
  [70, "Yb", "Ytterbium", undefined, 173, 173.05, 6, 9, 17, "Lanthanide", "f", "LANTHANIDE", "Rắn", 1.1, "[Xe] 4f¹⁴6s²", [2, 8, 18, 32, 8, 2], "+2, +3", false, "Ứng dụng trong đồng hồ mạng quang học chính xác nhất thế giới và laser sợi quang công nghiệp."],
  [71, "Lu", "Lutetium", undefined, 175, 174.97, 6, 9, 18, "Lanthanide", "d", "LANTHANIDE", "Rắn", 1.27, "[Xe] 4f¹⁴5d¹6s²", [2, 8, 18, 32, 9, 2], "+3", false, "Nguyên tố cuối cùng và nặng, cứng nhất trong họ Lanthanide; dùng làm tinh thể máy quét PET y học."],

  // Actinides (Row 10, Cols 4..18 => Z = 89..103)
  [89, "Ac", "Actinium", "Actini", 227, 227, 7, 10, 4, "Actinide", "f", "ACTINIDE", "Rắn", 1.1, "[Rn] 6d¹7s²", [2, 8, 18, 32, 18, 9, 2], "+3", false, "Mở đầu họ phóng xạ Actinide; phát sáng xanh lam nhạt trong bóng tối do bức xạ ion hóa không khí."],
  [90, "Th", "Thorium", "Thori", 232, 232.04, 7, 10, 5, "Actinide", "f", "ACTINIDE", "Rắn", 1.3, "[Rn] 6d²7s²", [2, 8, 18, 32, 18, 10, 2], "+4", false, "Nguyên tố phóng xạ tự nhiên dồi dào, được nghiên cứu làm nhiên liệu hạt nhân thế hệ mới an toàn hơn."],
  [91, "Pa", "Protactinium", undefined, 231, 231.04, 7, 10, 6, "Actinide", "f", "ACTINIDE", "Rắn", 1.5, "[Rn] 5f²6d¹7s²", [2, 8, 18, 32, 20, 9, 2], "+5", false, "Kim loại phóng xạ cực hiếm và độc, dùng trong nghiên cứu xác định niên đại trầm tích đại dương."],
  [92, "U", "Uranium", "Urani", 238, 238.03, 7, 10, 7, "Actinide", "f", "ACTINIDE", "Rắn", 1.38, "[Rn] 5f³6d¹7s²", [2, 8, 18, 32, 21, 9, 2], "+4, +6", false, "Nguyên tố tự nhiên nặng nhất phổ biến; đồng vị U-235 là nhiên liệu chính của nhà máy điện hạt nhân."],
  [93, "Np", "Neptunium", undefined, 237, 237, 7, 10, 8, "Actinide", "f", "ACTINIDE", "Nhân tạo", 1.36, "[Rn] 5f⁴6d¹7s²", [2, 8, 18, 32, 22, 9, 2], "+5", false, "Nguyên tố siêu uran đầu tiên được tổng hợp nhân tạo (1940), đặt theo tên sao Hải Vương."],
  [94, "Pu", "Plutonium", "Plutoni", 244, 244, 7, 10, 9, "Actinide", "f", "ACTINIDE", "Nhân tạo", 1.28, "[Rn] 5f⁶7s²", [2, 8, 18, 32, 24, 8, 2], "+4", false, "Đồng vị Pu-238 làm nguồn pin nhiệt điện giúp tàu vũ trụ Voyager và xe tự hành Sao Hỏa hoạt động nhiều thập kỷ."],
  [95, "Am", "Americium", undefined, 243, 243, 7, 10, 10, "Actinide", "f", "ACTINIDE", "Nhân tạo", 1.3, "[Rn] 5f⁷7s²", [2, 8, 18, 32, 25, 8, 2], "+3", false, "Một lượng vi mô đồng vị Am-241 được dùng trong cảm biến báo khói gia đình."],
  [96, "Cm", "Curium", undefined, 247, 247, 7, 10, 11, "Actinide", "f", "ACTINIDE", "Nhân tạo", 1.3, "[Rn] 5f⁷6d¹7s²", [2, 8, 18, 32, 25, 9, 2], "+3", false, "Đặt tên vinh danh Marie & Pierre Curie; dùng trong máy quang phổ phân tích đất đá trên Sao Hỏa."],
  [97, "Bk", "Berkelium", undefined, 247, 247, 7, 10, 12, "Actinide", "f", "ACTINIDE", "Nhân tạo", 1.3, "[Rn] 5f⁹7s²", [2, 8, 18, 32, 27, 8, 2], "+3, +4", false, "Được tạo ra tại Đại học California, Berkeley; dùng làm bia tổng hợp nguyên tố Tennessine (Z = 117)."],
  [98, "Cf", "Californium", undefined, 251, 251, 7, 10, 13, "Actinide", "f", "ACTINIDE", "Nhân tạo", 1.3, "[Rn] 5f¹⁰7s²", [2, 8, 18, 32, 28, 8, 2], "+3", false, "Nguồn phát neutron cực mạnh dùng để khởi động lò phản ứng hạt nhân và dò tìm mỏ dầu khí."],
  [99, "Es", "Einsteinium", undefined, 252, 252, 7, 10, 14, "Actinide", "f", "ACTINIDE", "Nhân tạo", 1.3, "[Rn] 5f¹¹7s²", [2, 8, 18, 32, 29, 8, 2], "+3", false, "Phát hiện năm 1952 trong tro thí nghiệm nhiệt hạch, đặt tên vinh danh Albert Einstein."],
  [100, "Fm", "Fermium", undefined, 257, 257, 7, 10, 15, "Actinide", "f", "ACTINIDE", "Nhân tạo", 1.3, "[Rn] 5f¹²7s²", [2, 8, 18, 32, 30, 8, 2], "+3", false, "Vinh danh nhà vật lý Enrico Fermi — người xây dựng lò phản ứng hạt nhân đầu tiên trên thế giới."],
  [101, "Md", "Mendelevium", undefined, 258, 258, 7, 10, 16, "Actinide", "f", "ACTINIDE", "Nhân tạo", 1.3, "[Rn] 5f¹³7s²", [2, 8, 18, 32, 31, 8, 2], "+2, +3", false, "Vinh danh Dmitri Mendeleev — cha đẻ của Bảng Tuần Hoàn các nguyên tố hóa học!"],
  [102, "No", "Nobelium", undefined, 259, 259, 7, 10, 17, "Actinide", "f", "ACTINIDE", "Nhân tạo", 1.3, "[Rn] 5f¹⁴7s²", [2, 8, 18, 32, 32, 8, 2], "+2, +3", false, "Đặt theo tên Alfred Nobel — nhà hóa học sáng lập giải thưởng Nobel danh giá."],
  [103, "Lr", "Lawrencium", undefined, 266, 266, 7, 10, 18, "Actinide", "d", "ACTINIDE", "Nhân tạo", 1.3, "[Rn] 5f¹⁴7s²7p¹", [2, 8, 18, 32, 32, 8, 3], "+3", false, "Nguyên tố cuối cùng khép lại họ Actinide, đặt theo tên Ernest Lawrence (người phát minh máy gia tốc cyclotron)."],
];

export const ALL_PERIODIC_ELEMENTS: FullPeriodicElement[] = RAW_118_ELEMENTS.map(
  ([
    z,
    symbol,
    name,
    legacyName,
    mass,
    exactMass,
    period,
    gridRow,
    gridCol,
    groupLabel,
    block,
    category,
    state,
    electronegativity,
    electronConfig,
    shells,
    commonValences,
    examImportant,
    highlightNote,
  ]) => ({
    z,
    symbol,
    name,
    legacyName,
    mass,
    exactMass,
    period,
    gridRow,
    gridCol,
    groupLabel,
    block,
    category,
    state,
    electronegativity,
    electronConfig,
    shells,
    commonValences,
    examImportant,
    highlightNote,
  }),
).sort((a, b) => a.z - b.z);

export const FULL_ATOMIC_MASS_MAP: Record<string, number> = Object.fromEntries(
  ALL_PERIODIC_ELEMENTS.map((el) => [el.symbol, el.mass]),
);
