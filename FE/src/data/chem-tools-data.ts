export interface ChemFlashcard {
  id: string;
  category: "KET_TUA" | "NHAN_BIET" | "HUU_CO";
  categoryLabel: string;
  formula: string;
  title: string;
  swatchHex: string;
  swatchBorder?: string;
  answerColor: string;
  phenomenon: string;
  examTip: string;
}

export interface ReactionChainStep {
  from: string;
  to: string;
  reagent: string;
  equation: string;
  trapNote: string;
}

export interface ReactionChain {
  id: string;
  gradeLabel: string;
  title: string;
  subtitle: string;
  nodes: string[];
  steps: ReactionChainStep[];
}

export interface PeriodicElementItem {
  z: number;
  symbol: string;
  nameVi: string;
  mass: number;
  groupLabel: string;
  electronConfig: string;
  commonValences: string;
  highlightNote: string;
  category: "PHI_KIM" | "KIM_LOAI_KIEM" | "KIM_LOAI_CHUYEN_TIEP" | "KHI_HIEM" | "KHAC";
}

export const CHEM_FLASHCARDS: ChemFlashcard[] = [
  {
    id: "fc-agcl",
    category: "KET_TUA",
    categoryLabel: "Màu kết tủa",
    formula: "AgCl ↓",
    title: "Silver chloride",
    swatchHex: "#FFFFFF",
    swatchBorder: "#D9C9CF",
    answerColor: "Kết tủa TRẮNG",
    phenomenon: "Tạo ra khi cho dung dịch AgNO₃ gặp ion Cl⁻; hóa đen dần ngoài ánh sáng.",
    examTip: "Không tan trong HNO₃ loãng. Dùng để phân biệt muối chloride với muối nitrate.",
  },
  {
    id: "fc-agbr",
    category: "KET_TUA",
    categoryLabel: "Màu kết tủa",
    formula: "AgBr ↓",
    title: "Silver bromide",
    swatchHex: "#FBF1B8",
    answerColor: "Kết tủa VÀNG NHẠT",
    phenomenon: "Tạo ra khi cho AgNO₃ gặp ion Br⁻; rất nhạy sáng (dùng tráng phim ảnh).",
    examTip: "Nhớ thứ tự màu muối bạc halide: AgF (tan) → AgCl (trắng) → AgBr (vàng nhạt) → AgI (vàng đậm).",
  },
  {
    id: "fc-agi",
    category: "KET_TUA",
    categoryLabel: "Màu kết tủa",
    formula: "AgI ↓",
    title: "Silver iodide",
    swatchHex: "#E8C338",
    answerColor: "Kết tủa VÀNG ĐẬM",
    phenomenon: "Tạo ra khi cho AgNO₃ tác dụng với dung dịch chứa ion I⁻ (NaI, KI, HI).",
    examTip: "Không tan trong nước và các acid thông thường.",
  },
  {
    id: "fc-feoh3",
    category: "KET_TUA",
    categoryLabel: "Màu kết tủa",
    formula: "Fe(OH)₃ ↓",
    title: "Iron(III) hydroxide",
    swatchHex: "#9C4221",
    answerColor: "Kết tủa NÂU ĐỎ",
    phenomenon: "Tạo ra khi cho muối Fe³⁺ gặp dung dịch kiềm (NaOH, NH₃).",
    examTip: "Nhiệt phân Fe(OH)₃ trong không khí tạo rắn màu đỏ nâu Fe₂O₃.",
  },
  {
    id: "fc-feoh2",
    category: "KET_TUA",
    categoryLabel: "Màu kết tủa",
    formula: "Fe(OH)₂ ↓",
    title: "Iron(II) hydroxide",
    swatchHex: "#DCE7D8",
    answerColor: "Kết tủa TRẮNG XANH",
    phenomenon: "Để ngoài không khí nhanh chóng chuyển sang màu nâu đỏ Fe(OH)₃ do bị O₂ oxi hóa.",
    examTip: "4Fe(OH)₂ + O₂ + 2H₂O → 4Fe(OH)₃ — câu hỏi thực nghiệm siêu hay ra!",
  },
  {
    id: "fc-cuoh2",
    category: "KET_TUA",
    categoryLabel: "Màu kết tủa",
    formula: "Cu(OH)₂ ↓",
    title: "Copper(II) hydroxide",
    swatchHex: "#3B82C4",
    answerColor: "Kết tủa XANH LAM",
    phenomenon: "Tan trong polyalcohol (glycerol, glucose, saccharose) tạo dung dịch màu xanh lam thẫm.",
    examTip: "Với peptide (≥ 2 liên kết peptide, từ tripeptide trở lên) cho phức màu TÍM (phản ứng biuret).",
  },
  {
    id: "fc-baso4",
    category: "KET_TUA",
    categoryLabel: "Màu kết tủa",
    formula: "BaSO₄ ↓",
    title: "Barium sulfate",
    swatchHex: "#F8F7F4",
    swatchBorder: "#D9C9CF",
    answerColor: "Kết tủa TRẮNG (bền)",
    phenomenon: "Không tan trong nước và KHÔNG tan trong acid mạnh (HCl, HNO₃).",
    examTip: "Khác với BaCO₃ / BaSO₃ cũng màu trắng nhưng tan kèm sủi bọt khí khi nhỏ HCl.",
  },
  {
    id: "fc-cus",
    category: "KET_TUA",
    categoryLabel: "Màu kết tủa",
    formula: "CuS ↓ / PbS ↓",
    title: "Sulfide kim loại nặng",
    swatchHex: "#262224",
    answerColor: "Kết tủa ĐEN",
    phenomenon: "Không tan trong dung dịch HCl loãng; dùng nhận biết khí H₂S bằng giấy tẩm Pb(NO₃)₂.",
    examTip: "Phân biệt với FeS (đen nhưng TAN trong HCl sinh khí mùi trứng thối H₂S).",
  },
  {
    id: "fc-nh3",
    category: "NHAN_BIET",
    categoryLabel: "Nhận biết Ion & Khí",
    formula: "NH₃ (khí)",
    title: "Ammonia",
    swatchHex: "#4F79C8",
    answerColor: "Quỳ tím ẨM → XANH",
    phenomenon: "Khí không màu, mùi khai xốc, tan rất nhiều trong nước; gặp HCl đặc tạo khói trắng NH₄Cl.",
    examTip: "Đề hay bẫy: quỳ tím KHÔ không đổi màu, phải là quỳ tím ẨM!",
  },
  {
    id: "fc-so2",
    category: "NHAN_BIET",
    categoryLabel: "Nhận biết Ion & Khí",
    formula: "SO₂ (khí)",
    title: "Sulfur dioxide",
    swatchHex: "#D97736",
    answerColor: "Mất màu nước Br₂ / KMnO₄",
    phenomenon: "Khí mùi hắc, làm mất màu dung dịch nước bromine màu da cam và dung dịch thuốc tím.",
    examTip: "Dùng nước Br₂ dư để tách sạch khí SO₂ lẫn trong hỗn hợp khí CO₂.",
  },
  {
    id: "fc-trang-bac",
    category: "HUU_CO",
    categoryLabel: "Phản ứng Hữu cơ",
    formula: "R–CHO + [Ag(NH₃)₂]OH",
    title: "Phản ứng tráng bạc (Tollens)",
    swatchHex: "#CFD6DE",
    answerColor: "Lớp BẠC SÁNG bóng thành ống",
    phenomenon: "Xảy ra với aldehyde, formic acid (HCOOH), ester formate (HCOOR'), glucose, fructose, maltose.",
    examTip: "Fructose KHÔNG có nhóm –CHO nhưng vẫn tráng bạc vì chuyển hóa thành glucose trong môi trường kiềm!",
  },
  {
    id: "fc-tinh-bot-i2",
    category: "HUU_CO",
    categoryLabel: "Phản ứng Hữu cơ",
    formula: "Hồ tinh bột + I₂",
    title: "Nhận biết hồ tinh bột",
    swatchHex: "#2C3E8C",
    answerColor: "Dung dịch màu XANH TÍM",
    phenomenon: "Đun nóng thì mất màu xanh tím, để nguội màu xanh tím xuất hiện trở lại.",
    examTip: "Dùng để phân biệt hồ tinh bột với cellulose, saccharose hoặc glucose.",
  },
  {
    id: "fc-phenol-br2",
    category: "HUU_CO",
    categoryLabel: "Phản ứng Hữu cơ",
    formula: "Phenol / Aniline + Br₂",
    title: "Thế bromine vào vòng thơm",
    swatchHex: "#FBF9F5",
    swatchBorder: "#D9C9CF",
    answerColor: "Kết tủa TRẮNG (2,4,6-tribromo...)",
    phenomenon: "Nhỏ nước Br₂ vào dung dịch phenol (C₆H₅OH) hoặc aniline (C₆H₅NH₂) thấy ngay kết tủa trắng.",
    examTip: "Benzene KHÔNG làm mất màu nước Br₂ ở điều kiện thường (chỉ tác dụng Br₂ khan, xúc tác FeBr₃).",
  },
  {
    id: "fc-biuret",
    category: "HUU_CO",
    categoryLabel: "Phản ứng Hữu cơ",
    formula: "Peptide + Cu(OH)₂ / OH⁻",
    title: "Phản ứng màu Biuret",
    swatchHex: "#7A4296",
    answerColor: "Hợp chất màu TÍM đặc trưng",
    phenomenon: "Lòng trắng trứng (albumin) và các peptide từ TRIPEPTIDE trở lên cho màu tím với Cu(OH)₂.",
    examTip: "Bẫy kinh điển: DIPEPTIDE (như Gly–Ala) chỉ có 1 liên kết peptide → KHÔNG có phản ứng màu biuret!",
  },
];

export const REACTION_CHAINS: ReactionChain[] = [
  {
    id: "chain-carb-ester",
    gradeLabel: "Hóa 12 · Trọng tâm THPT",
    title: "Chuỗi Tinh bột → Glucose → Ethanol → Acetic acid → Ethyl acetate",
    subtitle: "Chuỗi phản ứng hữu cơ xuyên suốt chương Carbohydrate và Ester – Lipid",
    nodes: [
      "(C₆H₁₀O₅)ₙ",
      "C₆H₁₂O₆",
      "C₂H₅OH",
      "CH₃COOH",
      "CH₃COOC₂H₅",
    ],
    steps: [
      {
        from: "(C₆H₁₀O₅)ₙ (Tinh bột)",
        to: "C₆H₁₂O₆ (Glucose)",
        reagent: "H₂O, xúc tác H⁺ hoặc enzyme, t°",
        equation: "(C₆H₁₀O₅)ₙ + nH₂O → nC₆H₁₂O₆",
        trapNote: "Nhớ M mắt xích tinh bột là 162, glucose là 180; khi tính hiệu suất đi xuôi thì nhân H, đi ngược thì chia H.",
      },
      {
        from: "C₆H₁₂O₆ (Glucose)",
        to: "C₂H₅OH (Ethanol)",
        reagent: "Enzyme lên men rượu (30–32°C)",
        equation: "C₆H₁₂O₆ → 2C₂H₅OH + 2CO₂ ↑",
        trapNote: "Hệ số tỉ lệ là 1 : 2 (1 mol glucose tạo 2 mol ethanol và 2 mol CO₂).",
      },
      {
        from: "C₂H₅OH (Ethanol)",
        to: "CH₃COOH (Acetic acid)",
        reagent: "O₂, men giấm (lên men giấm)",
        equation: "C₂H₅OH + O₂ → CH₃COOH + H₂O",
        trapNote: "Khác với phản ứng đốt cháy tạo CO₂ + H₂O; đây là phản ứng lên men giấm sinh acetic acid.",
      },
      {
        from: "CH₃COOH + C₂H₅OH",
        to: "CH₃COOC₂H₅ (Ethyl acetate)",
        reagent: "H₂SO₄ đặc, t° (thuận nghịch)",
        equation: "CH₃COOH + C₂H₅OH ⇌ CH₃COOC₂H₅ + H₂O",
        trapNote: "H₂SO₄ đặc vừa làm xúc tác vừa hút nước giúp cân bằng chuyển dịch theo chiều thuận tăng hiệu suất!",
      },
    ],
  },
  {
    id: "chain-nitrogen-11",
    gradeLabel: "Hóa 11 · Vô cơ trọng tâm",
    title: "Chuỗi N₂ → NH₃ → NO → NO₂ → HNO₃",
    subtitle: "Quy trình sản xuất Ammonia (Haber) & Nitric acid (Ostwald) trong công nghiệp",
    nodes: ["N₂", "NH₃", "NO", "NO₂", "HNO₃"],
    steps: [
      {
        from: "N₂",
        to: "NH₃",
        reagent: "+ H₂ (t°, p cao, xt Fe)",
        equation: "N₂(g) + 3H₂(g) ⇌ 2NH₃(g)   (ΔrH < 0)",
        trapNote: "Phản ứng thuận nghịch tỏa nhiệt; trong công nghiệp thực hiện ở ~450°C, 200 bar.",
      },
      {
        from: "NH₃",
        to: "NO",
        reagent: "+ O₂ (800–900°C, xt Pt)",
        equation: "4NH₃ + 5O₂ → 4NO + 6H₂O",
        trapNote: "Nếu đốt NH₃ trong O₂ KHÔNG có xúc tác Pt thì tạo N₂ + H₂O chứ không tạo NO!",
      },
      {
        from: "NO",
        to: "NO₂",
        reagent: "+ O₂ (nhiệt độ thường)",
        equation: "2NO (không màu) + O₂ → 2NO₂ (nâu đỏ)",
        trapNote: "Hiện tượng rất đặc trưng: khí không màu hóa nâu đỏ ngay khi tiếp xúc không khí.",
      },
      {
        from: "NO₂",
        to: "HNO₃",
        reagent: "+ O₂ + H₂O",
        equation: "4NO₂ + O₂ + 2H₂O → 4HNO₃",
        trapNote: "Đây là nguyên nhân chính gây ra hiện tượng mưa acid khi hàm lượng NOₓ cao trong khí quyển.",
      },
    ],
  },
  {
    id: "chain-iron",
    gradeLabel: "Hóa 12 · Kim loại chuyển tiếp",
    title: "Chuỗi Fe → FeCl₂ → Fe(OH)₂ → Fe(OH)₃ → Fe₂O₃",
    subtitle: "Phân biệt chuẩn xác trạng thái oxi hóa +2 và +3 của Sắt",
    nodes: ["Fe", "FeCl₂", "Fe(OH)₂", "Fe(OH)₃", "Fe₂O₃"],
    steps: [
      {
        from: "Fe",
        to: "FeCl₂",
        reagent: "+ dung dịch HCl loãng",
        equation: "Fe + 2HCl → FeCl₂ + H₂ ↑",
        trapNote: "Fe + HCl chỉ lên muối Sắt(II); muốn lên Sắt(III) FeCl₃ phải cho Fe tác dụng khí Cl₂!",
      },
      {
        from: "FeCl₂",
        to: "Fe(OH)₂ ↓",
        reagent: "+ dung dịch NaOH",
        equation: "FeCl₂ + 2NaOH → Fe(OH)₂ ↓ (trắng xanh) + 2NaCl",
        trapNote: "Fe(OH)₂ có màu trắng xanh đặc trưng.",
      },
      {
        from: "Fe(OH)₂ ↓",
        to: "Fe(OH)₃ ↓",
        reagent: "+ O₂ + H₂O (ngoài không khí)",
        equation: "4Fe(OH)₂ + O₂ + 2H₂O → 4Fe(OH)₃ ↓ (nâu đỏ)",
        trapNote: "Nung Fe(OH)₂ trong KHÔNG KHÍ thu được Fe₂O₃ (chứ không phải FeO!); muốn thu FeO phải nung trong chân không.",
      },
      {
        from: "Fe(OH)₃ ↓",
        to: "Fe₂O₃",
        reagent: "Nhiệt phân (t°)",
        equation: "2Fe(OH)₃ → Fe₂O₃ + 3H₂O",
        trapNote: "Fe₂O₃ là chất rắn màu đỏ nâu, thành phần chính của quặng hematit đỏ.",
      },
    ],
  },
];

export const PERIODIC_ELEMENTS: PeriodicElementItem[] = [
  { z: 1, symbol: "H", nameVi: "Hydrogen", mass: 1, groupLabel: "IA", electronConfig: "1s¹", commonValences: "I (+1, -1)", highlightNote: "Nguyên tố nhẹ nhất, tạo H₂ dễ cháy với O₂.", category: "PHI_KIM" },
  { z: 2, symbol: "He", nameVi: "Helium", mass: 4, groupLabel: "VIIIA", electronConfig: "1s²", commonValences: "0", highlightNote: "Khí hiếm bền vững, dùng bơm bóng bay an toàn.", category: "KHI_HIEM" },
  { z: 3, symbol: "Li", nameVi: "Lithium", mass: 7, groupLabel: "IA", electronConfig: "[He] 2s¹", commonValences: "I (+1)", highlightNote: "Kim loại nhẹ nhất, dùng trong pin Li-ion.", category: "KIM_LOAI_KIEM" },
  { z: 6, symbol: "C", nameVi: "Carbon", mass: 12, groupLabel: "IVA", electronConfig: "[He] 2s²2p²", commonValences: "IV (-4, +2, +4)", highlightNote: "Nguyên tố khung xương của mọi hợp chất hữu cơ.", category: "PHI_KIM" },
  { z: 7, symbol: "N", nameVi: "Nitrogen", mass: 14, groupLabel: "VA", electronConfig: "[He] 2s²2p³", commonValences: "III (-3 đến +5)", highlightNote: "Chiếm ~78% thể tích không khí, liên kết ba N≡N rất bền.", category: "PHI_KIM" },
  { z: 8, symbol: "O", nameVi: "Oxygen", mass: 16, groupLabel: "VIA", electronConfig: "[He] 2s²2p⁴", commonValences: "II (-2)", highlightNote: "Chiếm ~21% không khí, chất oxi hóa phổ biến nhất.", category: "PHI_KIM" },
  { z: 9, symbol: "F", nameVi: "Fluorine", mass: 19, groupLabel: "VIIA", electronConfig: "[He] 2s²2p⁵", commonValences: "I (-1 duy nhất)", highlightNote: "Phi kim mạnh nhất, độ âm điện lớn nhất (3,98).", category: "PHI_KIM" },
  { z: 10, symbol: "Ne", nameVi: "Neon", mass: 20, groupLabel: "VIIIA", electronConfig: "[He] 2s²2p⁶", commonValences: "0", highlightNote: "Khí hiếm lớp vỏ bão hòa 8e (Octet).", category: "KHI_HIEM" },
  { z: 11, symbol: "Na", nameVi: "Sodium", mass: 23, groupLabel: "IA", electronConfig: "[Ne] 3s¹", commonValences: "I (+1)", highlightNote: "Kim loại kiềm mềm, tác dụng mãnh liệt với H₂O tạo NaOH + H₂.", category: "KIM_LOAI_KIEM" },
  { z: 12, symbol: "Mg", nameVi: "Magnesium", mass: 24, groupLabel: "IIA", electronConfig: "[Ne] 3s²", commonValences: "II (+2)", highlightNote: "Kim loại kiềm thổ, cháy sáng chói trong O₂.", category: "KIM_LOAI_KIEM" },
  { z: 13, symbol: "Al", nameVi: "Aluminium", mass: 27, groupLabel: "IIIA", electronConfig: "[Ne] 3s²3p¹", commonValences: "III (+3)", highlightNote: "Al₂O₃ & Al(OH)₃ có tính lưỡng tính; Al thụ động trong HNO₃, H₂SO₄ đặc nguội.", category: "KHAC" },
  { z: 14, symbol: "Si", nameVi: "Silicon", mass: 28, groupLabel: "IVA", electronConfig: "[Ne] 3s²3p²", commonValences: "IV (+4)", highlightNote: "Chất bán dẫn chính trong chip máy tính và pin mặt trời.", category: "PHI_KIM" },
  { z: 15, symbol: "P", nameVi: "Phosphorus", mass: 31, groupLabel: "VA", electronConfig: "[Ne] 3s²3p³", commonValences: "III, V", highlightNote: "Thành phần phân lân và năng lượng ATP trong cơ thể.", category: "PHI_KIM" },
  { z: 16, symbol: "S", nameVi: "Sulfur", mass: 32, groupLabel: "VIA", electronConfig: "[Ne] 3s²3p⁴", commonValences: "II, IV, VI (-2, +4, +6)", highlightNote: "Chất rắn màu vàng, vừa có tính khử vừa có tính oxi hóa.", category: "PHI_KIM" },
  { z: 17, symbol: "Cl", nameVi: "Chlorine", mass: 35.5, groupLabel: "VIIA", electronConfig: "[Ne] 3s²3p⁵", commonValences: "I (-1, +1..+7)", highlightNote: "Nhớ M(Cl) = 35,5 (không làm tròn 35 hoặc 36 khi bấm máy!).", category: "PHI_KIM" },
  { z: 18, symbol: "Ar", nameVi: "Argon", mass: 40, groupLabel: "VIIIA", electronConfig: "[Ne] 3s²3p⁶", commonValences: "0", highlightNote: "Khí hiếm dùng tạo môi trường trơ khi hàn kim loại.", category: "KHI_HIEM" },
  { z: 19, symbol: "K", nameVi: "Potassium", mass: 39, groupLabel: "IA", electronConfig: "[Ar] 4s¹", commonValences: "I (+1)", highlightNote: "Kim loại kiềm rất hoạt động, ngọn lửa màu tím hoa cà.", category: "KIM_LOAI_KIEM" },
  { z: 20, symbol: "Ca", nameVi: "Calcium", mass: 40, groupLabel: "IIA", electronConfig: "[Ar] 4s²", commonValences: "II (+2)", highlightNote: "CaCO₃ là đá vôi; nước cứng chứa nhiều ion Ca²⁺ và Mg²⁺.", category: "KIM_LOAI_KIEM" },
  { z: 24, symbol: "Cr", nameVi: "Chromium", mass: 52, groupLabel: "VIB", electronConfig: "[Ar] 3d⁵4s¹", commonValences: "II, III, VI", highlightNote: "Kim loại cứng nhất; cấu hình bán bão hòa đặc biệt 3d⁵4s¹!", category: "KIM_LOAI_CHUYEN_TIEP" },
  { z: 25, symbol: "Mn", nameVi: "Manganese", mass: 55, groupLabel: "VIIB", electronConfig: "[Ar] 3d⁵4s²", commonValences: "II, IV, VII", highlightNote: "KMnO₄ (thuốc tím) là chất oxi hóa mạnh quen thuộc trong chuẩn độ.", category: "KIM_LOAI_CHUYEN_TIEP" },
  { z: 26, symbol: "Fe", nameVi: "Iron", mass: 56, groupLabel: "VIIIB", electronConfig: "[Ar] 3d⁶4s²", commonValences: "II (+2), III (+3)", highlightNote: "Kim loại quan trọng nhất; nhớ cặp Fe²⁺ / Fe³⁺ và thụ động trong acid đặc nguội.", category: "KIM_LOAI_CHUYEN_TIEP" },
  { z: 29, symbol: "Cu", nameVi: "Copper", mass: 64, groupLabel: "IB", electronConfig: "[Ar] 3d¹⁰4s¹", commonValences: "II (+2)", highlightNote: "Đứng sau H trong dãy hoạt động → không tan trong HCl, H₂SO₄ loãng (nhưng tan trong HNO₃!).", category: "KIM_LOAI_CHUYEN_TIEP" },
  { z: 30, symbol: "Zn", nameVi: "Zinc", mass: 65, groupLabel: "IIB", electronConfig: "[Ar] 3d¹⁰4s²", commonValences: "II (+2)", highlightNote: "Zn(OH)₂ lưỡng tính; dùng làm cực âm trong pin điện hóa Zn–Cu.", category: "KIM_LOAI_CHUYEN_TIEP" },
  { z: 35, symbol: "Br", nameVi: "Bromine", mass: 80, groupLabel: "VIIA", electronConfig: "[Ar] 3d¹⁰4s²4p⁵", commonValences: "I (-1)", highlightNote: "Phi kim duy nhất ở trạng thái lỏng màu nâu đỏ ở điều kiện thường.", category: "PHI_KIM" },
  { z: 47, symbol: "Ag", nameVi: "Silver", mass: 108, groupLabel: "IB", electronConfig: "[Kr] 4d¹⁰5s¹", commonValences: "I (+1)", highlightNote: "Dẫn điện, dẫn nhiệt tốt nhất; nhớ M(Ag) = 108 để tính bài toán tráng bạc!", category: "KIM_LOAI_CHUYEN_TIEP" },
  { z: 53, symbol: "I", nameVi: "Iodine", mass: 127, groupLabel: "VIIA", electronConfig: "[Kr] 4d¹⁰5s²5p⁵", commonValences: "I (-1)", highlightNote: "Tinh thể màu tím đen, dễ thăng hoa; làm hồ tinh bột hóa xanh tím.", category: "PHI_KIM" },
  { z: 56, symbol: "Ba", nameVi: "Barium", mass: 137, groupLabel: "IIA", electronConfig: "[Xe] 6s²", commonValences: "II (+2)", highlightNote: "Nhớ M(Ba) = 137, M(BaSO₄) = 233, M(BaCO₃) = 197.", category: "KIM_LOAI_KIEM" },
  { z: 82, symbol: "Pb", nameVi: "Lead", mass: 207, groupLabel: "IVA", electronConfig: "[Xe] 4f¹⁴5d¹⁰6s²6p²", commonValences: "II (+2)", highlightNote: "Kim loại nặng mềm, dùng trong ắc quy chì; PbS kết tủa đen.", category: "KHAC" },
];

export const ATOMIC_MASS_MAP: Record<string, number> = {
  H: 1, He: 4, Li: 7, Be: 9, B: 11, C: 12, N: 14, O: 16, F: 19, Ne: 20,
  Na: 23, Mg: 24, Al: 27, Si: 28, P: 31, S: 32, Cl: 35.5, Ar: 40, K: 39, Ca: 40,
  Ti: 48, Cr: 52, Mn: 55, Fe: 56, Co: 59, Ni: 59, Cu: 64, Zn: 65, Br: 80,
  Ag: 108, Sn: 119, I: 127, Ba: 137, Pt: 195, Au: 197, Hg: 201, Pb: 207,
};

/**
 * Tính phân tử khối M và thành phần % khối lượng từ công thức hóa học chuẩn
 * Hỗ trợ dấu ngoặc đơn, vd: Fe2(SO4)3, Ca(OH)2, (C17H35COO)3C3H5, CH3COOC2H5
 */
export function parseChemicalFormula(formula: string): {
  molarMass: number;
  composition: Array<{ symbol: string; count: number; mass: number; percent: number }>;
  error?: string;
} {
  const clean = formula.trim().replace(/\s+/g, "");
  if (!clean) {
    return { molarMass: 0, composition: [], error: "Vui lòng nhập công thức hóa học." };
  }

  const stack: Array<Record<string, number>> = [{}];
  let i = 0;

  while (i < clean.length) {
    const ch = clean[i];
    if (ch === "(" || ch === "[") {
      stack.push({});
      i += 1;
    } else if (ch === ")" || ch === "]") {
      if (stack.length <= 1) {
        return { molarMass: 0, composition: [], error: "Dấu ngoặc chưa khớp." };
      }
      i += 1;
      let numStr = "";
      while (i < clean.length && /\d/.test(clean[i])) {
        numStr += clean[i];
        i += 1;
      }
      const mult = numStr ? Number(numStr) : 1;
      const top = stack.pop()!;
      const target = stack[stack.length - 1];
      for (const [sym, cnt] of Object.entries(top)) {
        target[sym] = (target[sym] || 0) + cnt * mult;
      }
    } else if (/[A-Z]/.test(ch)) {
      let sym = ch;
      i += 1;
      while (i < clean.length && /[a-z]/.test(clean[i])) {
        sym += clean[i];
        i += 1;
      }
      if (!(sym in ATOMIC_MASS_MAP)) {
        return {
          molarMass: 0,
          composition: [],
          error: `Chưa nhận diện được nguyên tố "${sym}". Chú ý viết đúng chữ HOA/thường (vd: Cl, Na, Fe).`,
        };
      }
      let numStr = "";
      while (i < clean.length && /\d/.test(clean[i])) {
        numStr += clean[i];
        i += 1;
      }
      const cnt = numStr ? Number(numStr) : 1;
      const target = stack[stack.length - 1];
      target[sym] = (target[sym] || 0) + cnt;
    } else {
      return {
        molarMass: 0,
        composition: [],
        error: `Ký tự "${ch}" không hợp lệ trong công thức hóa học.`,
      };
    }
  }

  if (stack.length !== 1) {
    return { molarMass: 0, composition: [], error: "Còn dấu ngoặc mở chưa đóng." };
  }

  const counts = stack[0];
  let totalMass = 0;
  for (const [sym, cnt] of Object.entries(counts)) {
    totalMass += ATOMIC_MASS_MAP[sym] * cnt;
  }

  const composition = Object.entries(counts).map(([symbol, count]) => {
    const mass = Math.round(ATOMIC_MASS_MAP[symbol] * count * 100) / 100;
    const percent =
      totalMass > 0 ? Math.round((mass / totalMass) * 10000) / 100 : 0;
    return { symbol, count, mass, percent };
  });

  return {
    molarMass: Math.round(totalMass * 100) / 100,
    composition,
  };
}
