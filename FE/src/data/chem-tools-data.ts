import { FULL_ATOMIC_MASS_MAP } from "@/data/periodic-table-data";

export interface ChemFlashcard {
  id: string;
  category: "KET_TUA" | "NHAN_BIET" | "DUNG_DICH_NGON_LUA" | "HUU_CO";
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
  // --- BỔ SUNG MÀU KẾT TỦA (5 thẻ mới -> tổng 13) ---
  {
    id: "fc-aloh3",
    category: "KET_TUA",
    categoryLabel: "Màu kết tủa",
    formula: "Al(OH)₃ ↓",
    title: "Aluminium hydroxide",
    swatchHex: "#F4F6F8",
    swatchBorder: "#CBD5E1",
    answerColor: "Kết tủa KEO TRẮNG",
    phenomenon: "Tạo ra khi cho muối Al³⁺ gặp dung dịch NH₃ hoặc NaOH vừa đủ; tan lại trong NaOH dư và HCl.",
    examTip: "Al(OH)₃ lưỡng tính nhưng KHÔNG tan trong NH₃ dư và CO₂ dư!",
  },
  {
    id: "fc-mgoh2",
    category: "KET_TUA",
    categoryLabel: "Màu kết tủa",
    formula: "Mg(OH)₂ ↓",
    title: "Magnesium hydroxide",
    swatchHex: "#FFFFFF",
    swatchBorder: "#D9C9CF",
    answerColor: "Kết tủa TRẮNG (không tan kiềm dư)",
    phenomenon: "Xuất hiện khi nhỏ NaOH vào dung dịch MgCl₂, MgSO₄; dùng làm thuốc trung hòa acid dạ dày.",
    examTip: "Phân biệt Mg²⁺ và Al³⁺ bằng NaOH dư: Mg(OH)₂ giữ nguyên kết tủa, còn Al(OH)₃ tan hết!",
  },
  {
    id: "fc-caco3",
    category: "KET_TUA",
    categoryLabel: "Màu kết tủa",
    formula: "CaCO₃ ↓ / BaCO₃ ↓",
    title: "Muối carbonate không tan",
    swatchHex: "#FBFBF9",
    swatchBorder: "#D6CFC9",
    answerColor: "Kết tủa TRẮNG (sủi bọt với HCl)",
    phenomenon: "Tạo ra khi sục CO₂ vào nước vôi trong hoặc cho muối Ca²⁺/Ba²⁺ gặp ion CO₃²⁻.",
    examTip: "Khác với BaSO₄ (trắng không tan acid), CaCO₃/BaCO₃ tan nhanh trong HCl giải phóng khí CO₂!",
  },
  {
    id: "fc-ag3po4",
    category: "KET_TUA",
    categoryLabel: "Màu kết tủa",
    formula: "Ag₃PO₄ ↓",
    title: "Silver phosphate",
    swatchHex: "#F2D03B",
    answerColor: "Kết tủa VÀNG",
    phenomenon: "Tạo ra khi nhỏ dung dịch AgNO₃ vào dung dịch chứa ion PO₄³⁻ (Na₃PO₄).",
    examTip: "Khác với AgI (vàng đậm KHÔNG tan trong HNO₃), kết tủa vàng Ag₃PO₄ TAN dễ trong HNO₃ loãng!",
  },
  {
    id: "fc-cu2o",
    category: "KET_TUA",
    categoryLabel: "Màu kết tủa",
    formula: "Cu₂O ↓",
    title: "Copper(I) oxide",
    swatchHex: "#B8432A",
    answerColor: "Kết tủa ĐỎ GẠCH",
    phenomenon: "Xuất hiện khi đun nóng glucose hoặc aldehyde (R–CHO) với Cu(OH)₂ trong môi trường kiềm.",
    examTip: "Nhớ kỹ: ở nhiệt độ THƯỜNG glucose hòa tan Cu(OH)₂ cho xanh lam; ĐUN NÓNG mới ra đỏ gạch Cu₂O!",
  },

  // --- BỔ SUNG NHẬN BIẾT KHÍ & ION (8 thẻ mới -> tổng 10) ---
  {
    id: "fc-co2",
    category: "NHAN_BIET",
    categoryLabel: "Nhận biết Khí & Ion",
    formula: "CO₂ (khí)",
    title: "Carbon dioxide",
    swatchHex: "#E5E7EB",
    swatchBorder: "#CBD5E1",
    answerColor: "Làm ĐỤC nước vôi trong",
    phenomenon: "Khí không màu, không mùi, nặng hơn không khí; sục vào Ca(OH)₂ tạo kết tủa trắng CaCO₃.",
    examTip: "SO₂ cũng làm đục nước vôi trong! Để phân biệt CO₂ và SO₂ phải dùng nước Br₂ (chỉ SO₂ làm mất màu).",
  },
  {
    id: "fc-h2s",
    category: "NHAN_BIET",
    categoryLabel: "Nhận biết Khí & Ion",
    formula: "H₂S (khí)",
    title: "Hydrogen sulfide",
    swatchHex: "#2B2628",
    answerColor: "Mùi trứng thối · Đen giấy Pb(NO₃)₂",
    phenomenon: "Khí không màu, rất độc, mùi trứng thối đặc trưng; tạo kết tủa đen PbS / CuS ngay lập tức.",
    examTip: "H₂S có tính khử mạnh, gặp khí SO₂ tạo kết tủa màu vàng lưu huỳnh (S).",
  },
  {
    id: "fc-no",
    category: "NHAN_BIET",
    categoryLabel: "Nhận biết Khí & Ion",
    formula: "NO (khí)",
    title: "Nitrogen monoxide",
    swatchHex: "#9C4A2D",
    answerColor: "Không màu → Hóa NÂU ĐỎ trong không khí",
    phenomenon: "Sinh ra khi kim loại (Cu, Fe...) tác dụng HNO₃ loãng; vừa bay ra khỏi dung dịch gặp O₂ hóa nâu đỏ NO₂.",
    examTip: "Hiện tượng nhận diện kinh điển số 1 của phản ứng kim loại + HNO₃ loãng!",
  },
  {
    id: "fc-no2",
    category: "NHAN_BIET",
    categoryLabel: "Nhận biết Khí & Ion",
    formula: "NO₂ (khí)",
    title: "Nitrogen dioxide",
    swatchHex: "#A84323",
    answerColor: "Khí màu NÂU ĐỎ",
    phenomenon: "Sinh ra khi kim loại tác dụng HNO₃ ĐẶC hoặc khi nhiệt phân muối nitrate của Cu, Fe, Pb, Ag.",
    examTip: "Khí độc, tan trong nước + O₂ tạo lại dung dịch HNO₃ (nguyên nhân mưa acid).",
  },
  {
    id: "fc-cl2",
    category: "NHAN_BIET",
    categoryLabel: "Nhận biết Khí & Ion",
    formula: "Cl₂ (khí)",
    title: "Chlorine",
    swatchHex: "#B5C952",
    answerColor: "Khí màu VÀNG LỤC · Mùi xốc",
    phenomenon: "Làm giấy tẩm dung dịch KI + hồ tinh bột chuyển sang màu XANH TÍM (vì Cl₂ đẩy I₂ ra khỏi KI).",
    examTip: "Cl₂ ẩm làm mất màu giấy quỳ tím (do tạo HClO có tính tẩy màu mạnh)!",
  },
  {
    id: "fc-hcl",
    category: "NHAN_BIET",
    categoryLabel: "Nhận biết Khí & Ion",
    formula: "HCl (khí / đặc)",
    title: "Hydrogen chloride",
    swatchHex: "#F1F5F9",
    swatchBorder: "#CBD5E1",
    answerColor: "Tạo KHÓI TRẮNG dày với NH₃",
    phenomenon: "Đưa đũa thủy tinh nhúng HCl đặc lại gần miệng lọ NH₃ đặc thấy ngay đám khói trắng NH₄Cl.",
    examTip: "Dùng để nhận biết chéo giữa khí HCl và khí NH₃.",
  },
  {
    id: "fc-nh4",
    category: "NHAN_BIET",
    categoryLabel: "Nhận biết Khí & Ion",
    formula: "Ion NH₄⁺ + NaOH, t°",
    title: "Nhận biết muối Ammonium",
    swatchHex: "#3E6BBF",
    answerColor: "Khí mùi khai · Quỳ tím ẩm → XANH",
    phenomenon: "Đun nhẹ dung dịch chứa NH₄⁺ với kiềm (NaOH, Ca(OH)₂) thoát khí NH₃ bay lên.",
    examTip: "Nhớ đun nhẹ và dùng quỳ tím ẨM đặt trên miệng ống nghiệm!",
  },
  {
    id: "fc-fe3-scn",
    category: "NHAN_BIET",
    categoryLabel: "Nhận biết Khí & Ion",
    formula: "Ion Fe³⁺ + KSCN",
    title: "Thuốc thử đặc hiệu Sắt(III)",
    swatchHex: "#8F1D24",
    answerColor: "Dung dịch màu ĐỎ MÁU",
    phenomenon: "Nhỏ dung dịch KSCN (potassium thiocyanate) vào muối Fe³⁺ tạo phức [Fe(SCN)]²⁺ đỏ máu rất nhạy.",
    examTip: "Phản ứng siêu đặc hiệu để phân biệt dung dịch Fe³⁺ với Fe²⁺ (Fe²⁺ không tạo màu đỏ máu).",
  },

  // --- NHÓM MỚI: MÀU DUNG DỊCH & NGỌN LỬA (9 thẻ) ---
  {
    id: "fc-ion-cu2",
    category: "DUNG_DICH_NGON_LUA",
    categoryLabel: "Dung dịch & Ngọn lửa",
    formula: "Dung dịch Cu²⁺",
    title: "Ion Copper(II) (CuSO₄, CuCl₂...)",
    swatchHex: "#1E88E5",
    answerColor: "Dung dịch màu XANH LAM",
    phenomenon: "Muối CuSO₄ khan màu trắng, nhưng khi tan trong nước tạo phức aqua [Cu(H₂O)₆]²⁺ màu xanh lam tươi.",
    examTip: "CuSO₄ khan màu TRẮNG gặp nước hóa XANH LAM → dùng phát hiện vết nước trong hóa hữu cơ!",
  },
  {
    id: "fc-ion-fe2",
    category: "DUNG_DICH_NGON_LUA",
    categoryLabel: "Dung dịch & Ngọn lửa",
    formula: "Dung dịch Fe²⁺",
    title: "Ion Iron(II) (FeCl₂, FeSO₄)",
    swatchHex: "#A7D7A9",
    answerColor: "Dung dịch màu LỤC NHẠT",
    phenomenon: "Tạo ra khi cho Fe tan trong HCl hoặc H₂SO₄ loãng; làm mất màu thuốc tím KMnO₄ trong môi trường H⁺.",
    examTip: "Để lâu ngoài không khí, dung dịch Fe²⁺ bị oxi hóa dần chuyển sang màu vàng nâu Fe³⁺.",
  },
  {
    id: "fc-ion-fe3",
    category: "DUNG_DICH_NGON_LUA",
    categoryLabel: "Dung dịch & Ngọn lửa",
    formula: "Dung dịch Fe³⁺",
    title: "Ion Iron(III) (FeCl₃, Fe₂(SO₄)₃)",
    swatchHex: "#C98A2E",
    answerColor: "Dung dịch màu VÀNG NÂU",
    phenomenon: "Có tính oxi hóa mạnh, hòa tan được kim loại Cu làm dung dịch chuyển sang xanh lục/xanh lam.",
    examTip: "Nhớ cặp phản ứng: Cu + 2Fe³⁺ → Cu²⁺ + 2Fe²⁺ (thường hay ra câu hỏi thực nghiệm!).",
  },
  {
    id: "fc-kmno4",
    category: "DUNG_DICH_NGON_LUA",
    categoryLabel: "Dung dịch & Ngọn lửa",
    formula: "Dung dịch KMnO₄",
    title: "Thuốc tím (Potassium permanganate)",
    swatchHex: "#7B1FA2",
    answerColor: "Dung dịch màu TÍM ĐẬM",
    phenomenon: "Chất oxi hóa mạnh: bị mất màu tím bởi SO₂, FeSO₄, alkene (tạo kết tủa đen MnO₂) và toluene đun nóng.",
    examTip: "Phân biệt Benzene (không làm mất màu KMnO₄ kể cả đun nóng) với Toluene (mất màu khi đun nóng) và Styrene (mất màu ngay ở nhiệt độ thường)!",
  },
  {
    id: "fc-cro4",
    category: "DUNG_DICH_NGON_LUA",
    categoryLabel: "Dung dịch & Ngọn lửa",
    formula: "Ion CrO₄²⁻ (Chromate)",
    title: "Môi trường Kiềm (OH⁻)",
    swatchHex: "#F4D03F",
    answerColor: "Dung dịch màu VÀNG",
    phenomenon: "Bền trong môi trường kiềm (Na₂CrO₄, K₂CrO₄); khi thêm acid H⁺ chuyển sang màu da cam Cr₂O₇²⁻.",
    examTip: "Nhớ cân bằng kinh điển: 2CrO₄²⁻ (vàng) + 2H⁺ ⇌ Cr₂O₇²⁻ (da cam) + H₂O!",
  },
  {
    id: "fc-cr2o7",
    category: "DUNG_DICH_NGON_LUA",
    categoryLabel: "Dung dịch & Ngọn lửa",
    formula: "Ion Cr₂O₇²⁻ (Dichromate)",
    title: "Môi trường Acid (H⁺)",
    swatchHex: "#E67E22",
    answerColor: "Dung dịch màu DA CAM",
    phenomenon: "Bền trong môi trường acid (K₂Cr₂O₇); dùng trong ống đo nồng độ cồn (chuyển từ da cam sang xanh lục Cr³⁺).",
    examTip: "Khi nhỏ thêm NaOH (kiềm) vào K₂Cr₂O₇, dung dịch chuyển từ màu DA CAM sang màu VÀNG!",
  },
  {
    id: "fc-flame-na",
    category: "DUNG_DICH_NGON_LUA",
    categoryLabel: "Dung dịch & Ngọn lửa",
    formula: "Ngọn lửa Na⁺",
    title: "Thử màu ngọn lửa Sodium",
    swatchHex: "#F5B82E",
    answerColor: "Ngọn lửa màu VÀNG TƯƠI",
    phenomenon: "Đốt muối của Sodium (NaCl, Na₂CO₃...) trên ngọn lửa đèn khí không màu cho màu vàng chói đặc trưng.",
    examTip: "Cách nhận biết nhanh nhất các hợp chất kim loại kiềm nhóm IA!",
  },
  {
    id: "fc-flame-k",
    category: "DUNG_DICH_NGON_LUA",
    categoryLabel: "Dung dịch & Ngọn lửa",
    formula: "Ngọn lửa K⁺",
    title: "Thử màu ngọn lửa Potassium",
    swatchHex: "#A855C7",
    answerColor: "Ngọn lửa màu TÍM HOA CÀ",
    phenomenon: "Đốt muối Potassium (KCl, KNO₃...) cho ngọn lửa màu tím nhạt đặc trưng (nhìn rõ qua kính xanh cobalt).",
    examTip: "Nhớ cặp đôi hay hỏi: Li⁺ (đỏ tía) · Na⁺ (vàng) · K⁺ (tím)!",
  },
  {
    id: "fc-flame-ca-ba",
    category: "DUNG_DICH_NGON_LUA",
    categoryLabel: "Dung dịch & Ngọn lửa",
    formula: "Ngọn lửa Ca²⁺ · Ba²⁺",
    title: "Thử màu ngọn lửa nhóm IIA",
    swatchHex: "#E05A2B",
    answerColor: "Ca²⁺: ĐỎ CAM · Ba²⁺: LỤC VÀNG",
    phenomenon: "Các muối kim loại kiềm thổ tạo màu pháo hoa rực rỡ: Ca²⁺ (đỏ cam), Sr²⁺ (đỏ son), Ba²⁺ (xanh lục vàng).",
    examTip: "Câu hỏi ứng dụng thực tế SGK mới (GDPT 2018) cực hay hỏi màu pháo hoa của Ca, Sr, Ba!",
  },

  // --- BỔ SUNG PHẢN ỨNG HỮU CƠ (6 thẻ mới -> tổng 10) ---
  {
    id: "fc-alkene-br2",
    category: "HUU_CO",
    categoryLabel: "Phản ứng Hữu cơ",
    formula: "Alkene / Alkyne + Br₂",
    title: "Phản ứng cộng nước Bromine",
    swatchHex: "#D47A37",
    answerColor: "MẤT MÀU nâu đỏ nước Br₂",
    phenomenon: "Các hydrocarbon có liên kết đôi C=C hoặc liên kết ba C≡C làm mất màu dung dịch Br₂ nhanh ở điều kiện thường.",
    examTip: "Alkane (CH₄, C₂H₆) và Benzene KHÔNG làm mất màu nước Br₂ ở điều kiện thường!",
  },
  {
    id: "fc-alk1yne-ag",
    category: "HUU_CO",
    categoryLabel: "Phản ứng Hữu cơ",
    formula: "R–C≡CH + AgNO₃/NH₃",
    title: "Thế ion kim loại vào Alk-1-yne",
    swatchHex: "#F5E17A",
    answerColor: "Kết tủa VÀNG NHẠT (Ag–C≡C–R ↓)",
    phenomenon: "Chỉ các alkyne có liên kết ba ở ĐẦU MẠCH (như acetylene, propyne, but-1-yne) mới tạo kết tủa vàng nhạt.",
    examTip: "Bẫy thi: But-2-yne (CH₃–C≡C–CH₃) có nối ba ở giữa mạch → KHÔNG phản ứng với AgNO₃/NH₃!",
  },
  {
    id: "fc-polyalcohol-cuoh2",
    category: "HUU_CO",
    categoryLabel: "Phản ứng Hữu cơ",
    formula: "Polyalcohol + Cu(OH)₂",
    title: "Glucose · Saccharose · Glycerol",
    swatchHex: "#1D4ED8",
    answerColor: "Dung dịch màu XANH LAM THẪM",
    phenomenon: "Hợp chất có ít nhất 2 nhóm –OH liền kề hòa tan kết tủa Cu(OH)₂ ở nhiệt độ thường tạo phức xanh lam thẫm.",
    examTip: "Ethanol (1 nhóm –OH) và Propane-1,3-diol (2 nhóm –OH KHÔNG kề nhau) không hòa tan được Cu(OH)₂!",
  },
  {
    id: "fc-amine-quy",
    category: "HUU_CO",
    categoryLabel: "Phản ứng Hữu cơ",
    formula: "CH₃NH₂ · C₂H₅NH₂ (Amine béo)",
    title: "Tính base của Amine mạch hở",
    swatchHex: "#3B82F6",
    answerColor: "Quỳ tím → XANH · Phenolphthalein → HỒNG",
    phenomenon: "Các alkylamine (methylamine, ethylamine, dimethylamine...) có tính base MẠNH HƠN NH₃, tan tốt trong nước.",
    examTip: "Lysine (2 nhóm –NH₂, 1 nhóm –COOH) cũng làm quỳ tím hóa xanh; Glutamic acid làm quỳ tím hóa đỏ!",
  },
  {
    id: "fc-aniline-quy",
    category: "HUU_CO",
    categoryLabel: "Phản ứng Hữu cơ",
    formula: "C₆H₅NH₂ (Aniline)",
    title: "Tính base rất yếu của Arylamine",
    swatchHex: "#9CA3AF",
    answerColor: "KHÔNG làm đổi màu quỳ tím!",
    phenomenon: "Chất lỏng không màu, ít tan trong nước, độc; tính base yếu hơn cả NH₃ nên không làm xanh quỳ tím.",
    examTip: "Bẫy kinh điển 10 năm liên tiếp: Aniline không đổi màu quỳ tím nhưng vẫn tan tốt trong dung dịch HCl và tạo kết tủa trắng với nước Br₂!",
  },
  {
    id: "fc-ester-layer",
    category: "HUU_CO",
    categoryLabel: "Phản ứng Hữu cơ",
    formula: "RCOOR' (Ester)",
    title: "Tính chất vật lý đặc trưng của Ester",
    swatchHex: "#FDE68A",
    answerColor: "PHÂN LỚP (nổi trên nước) · Mùi thơm",
    phenomenon: "Ester không tạo liên kết hydrogen với nhau nên nhiệt độ sôi thấp hơn acid/alcohol cùng M, ít tan trong nước.",
    examTip: "Nhớ 2 mùi hay hỏi: Isoamyl acetate (mùi chuối chín), Ethyl butyrate (mùi dứa chín), Benzyl acetate (mùi hoa nhài)!",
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

export const ATOMIC_MASS_MAP: Record<string, number> = FULL_ATOMIC_MASS_MAP;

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
