export type ReactionDifficulty = "Cơ bản" | "Hay bẫy thi" | "Vận dụng";

export interface ReactionGraphNode {
  id: string;
  formula: string;
  name: string;
  /** Role tag for subtle color tinting on the SVG mindmap */
  kind: "START" | "METAL" | "OXIDE" | "BASE" | "SALT" | "ACID" | "ORGANIC" | "GAS";
  /** Coordinates in 960x440 SVG canvas */
  x: number;
  y: number;
  note?: string;
}

export interface ReactionGraphEdge {
  id: string;
  from: string;
  to: string;
  /** Short reagent badge shown along the arrow */
  reagent: string;
  /** Full balanced equation (rendered with ChemText) */
  equation: string;
  condition: string;
  phenomenon: string;
  trapNote: string;
  difficulty: ReactionDifficulty;
  /** Optional curve offset for cleaner non-overlapping paths */
  curveOffset?: number;
}

export interface ReactionGraphCluster {
  id: string;
  gradeLabel: string;
  title: string;
  subtitle: string;
  defaultStartId: string;
  defaultEndId: string;
  quickPairs: Array<{ from: string; to: string; label: string }>;
  nodes: ReactionGraphNode[];
  edges: ReactionGraphEdge[];
}

export interface FoundReactionPath {
  nodeIds: string[];
  edges: ReactionGraphEdge[];
}

export const REACTION_GRAPH_CLUSTERS: ReactionGraphCluster[] = [
  /* =========================================================
     1. HỮU CƠ TRỌNG TÂM (HÓA 11 – 12)
     ========================================================= */
  {
    id: "organic-core",
    gradeLabel: "Hóa 11 – 12 · Trọng tâm THPT",
    title: "Bản đồ Chuyển hóa Hữu cơ Trọng tâm",
    subtitle:
      "Kết nối xuyên suốt Hydrocarbon → Alcohol → Aldehyde → Carboxylic acid → Ester & Carbohydrate.",
    defaultStartId: "starch",
    defaultEndId: "ethyl-acetate",
    quickPairs: [
      { from: "starch", to: "ethyl-acetate", label: "Tinh bột → Ethyl acetate" },
      { from: "ch4", to: "c2h5oh", label: "CH₄ → C₂H₅OH" },
      { from: "c2h4", to: "ch3cooh", label: "C₂H₄ → CH₃COOH" },
      { from: "ethyl-acetate", to: "ch4", label: "CH₃COOC₂H₅ → CH₄" },
    ],
    nodes: [
      { id: "ch4", formula: "CH_4", name: "Methane", kind: "GAS", x: 95, y: 78, note: "Thành phần chính của khí thiên nhiên và khí biogas." },
      { id: "c2h2", formula: "C_2H_2", name: "Acetylene", kind: "GAS", x: 270, y: 78, note: "Có liên kết ba C≡C; tạo kết tủa vàng nhạt với AgNO₃/NH₃." },
      { id: "c6h6", formula: "C_6H_6", name: "Benzene", kind: "ORGANIC", x: 465, y: 58, note: "Arene thơm bền vững, không làm mất màu nước Br₂ ở điều kiện thường." },
      { id: "c2h4", formula: "C_2H_4", name: "Ethylene", kind: "GAS", x: 270, y: 210, note: "Alkene đơn giản nhất, làm mất màu nước Br₂ và KMnO₄." },
      { id: "pe", formula: "(-CH_2-CH_2-)_n", name: "Nhựa PE", kind: "ORGANIC", x: 95, y: 210, note: "Polymer nhiệt dẻo phổ biến nhất (túi nylon, màng bọc)." },
      { id: "starch", formula: "(C_6H_{10}O_5)_n", name: "Tinh bột", kind: "START", x: 95, y: 360, note: "Polysaccharide (M mắt xích = 162), gặp I₂ hóa xanh tím." },
      { id: "glucose", formula: "C_6H_{12}O_6", name: "Glucose", kind: "ORGANIC", x: 270, y: 360, note: "Monosaccharide (M = 180), hòa tan Cu(OH)₂ tạo dung dịch xanh lam và tráng bạc." },
      { id: "c2h5oh", formula: "C_2H_5OH", name: "Ethanol", kind: "ORGANIC", x: 470, y: 270, note: "Alcohol bậc I tan vô hạn trong nước, tác dụng Na giải phóng H₂." },
      { id: "ch3cho", formula: "CH_3CHO", name: "Acetaldehyde", kind: "ORGANIC", x: 645, y: 120, note: "Aldehyde có nhóm –CHO, cho phản ứng tráng bạc tỉ lệ 1 : 2 Ag." },
      { id: "ch3cooh", formula: "CH_3COOH", name: "Acetic acid", kind: "ACID", x: 695, y: 270, note: "Acid hữu cơ yếu (giấm ăn 2–5%), làm quỳ tím hóa đỏ, sủi bọt với CaCO₃." },
      { id: "ethyl-acetate", formula: "CH_3COOC_2H_5", name: "Ethyl acetate", kind: "ORGANIC", x: 860, y: 215, note: "Ester có mùi thơm hoa quả nhẹ, ít tan và nổi trên mặt nước (M = 88)." },
      { id: "ch3coona", formula: "CH_3COONa", name: "Sodium acetate", kind: "SALT", x: 840, y: 370, note: "Muối hữu cơ tan tốt, nung với vôi tôi xút thu được khí CH₄." },
    ],
    edges: [
      {
        id: "org-1",
        from: "ch4",
        to: "c2h2",
        reagent: "1500°C, làm lạnh nhanh",
        equation: "2CH_4 -> C_2H_2 + 3H_2",
        condition: "1500°C, làm lạnh nhanh tức thì",
        phenomenon: "Khí methane chuyển thành acetylene và khí hydrogen.",
        trapNote: "Nếu không làm lạnh nhanh, C₂H₂ sẽ tiếp tục phân hủy thành muội than C và H₂!",
        difficulty: "Hay bẫy thi",
      },
      {
        id: "org-2",
        from: "c2h2",
        to: "c6h6",
        reagent: "C (than), 600°C",
        equation: "3C_2H_2 -> C_6H_6",
        condition: "Xúc tác bột C hoạt tính, 600°C (trimer hóa)",
        phenomenon: "3 phân tử acetylene đóng vòng tạo benzene lỏng không màu.",
        trapNote: "Phản ứng kinh điển chuyển từ mạch hở (alkyne) sang vòng thơm (arene).",
        difficulty: "Cơ bản",
      },
      {
        id: "org-3",
        from: "c2h2",
        to: "c2h4",
        reagent: "+ H_2 (Pd/PbCO_3)",
        equation: "C_2H_2 + H_2 -> C_2H_4",
        condition: "Xúc tác Lindlar (Pd/PbCO₃ hoặc Pd/BaSO₄), t°",
        phenomenon: "Liên kết ba bị cộng 1 phân tử H₂ dừng lại ở liên kết đôi.",
        trapNote: "Bẫy siêu hay ra: Nếu dùng xúc tác Ni, t° thì cộng thẳng lên alkane C₂H₆ chứ không dừng ở C₂H₄!",
        difficulty: "Hay bẫy thi",
      },
      {
        id: "org-4",
        from: "c2h2",
        to: "ch3cho",
        reagent: "+ H_2O (HgSO_4)",
        equation: "C_2H_2 + H_2O -> CH_3CHO",
        condition: "Dung dịch HgSO₄ / H₂SO₄, 80°C",
        phenomenon: "Cộng nước vào acetylene tạo aldehyde (qua chất trung gian vinyl alcohol kém bền).",
        trapNote: "Chỉ duy nhất C₂H₂ cộng H₂O tạo aldehyde; các alkyne khác đều tạo ketone!",
        difficulty: "Hay bẫy thi",
        curveOffset: -20,
      },
      {
        id: "org-5",
        from: "c2h4",
        to: "pe",
        reagent: "Trùng hợp (t°, p, xt)",
        equation: "nCH_2=CH_2 -> (-CH_2-CH_2-)_n",
        condition: "Nhiệt độ, áp suất cao, xúc tác",
        phenomenon: "Tạo chất rắn dẻo màu trắng (polyethylene – PE).",
        trapNote: "Mắt xích PE là –CH₂–CH₂– có M = 28.",
        difficulty: "Cơ bản",
      },
      {
        id: "org-6",
        from: "c2h4",
        to: "c2h5oh",
        reagent: "+ H_2O (H_3PO_4)",
        equation: "C_2H_4 + H_2O -> C_2H_5OH",
        condition: "Xúc tác H₃PO₄ hoặc H₂SO₄ loãng, t°",
        phenomenon: "Phương pháp tổng hợp ethanol trong công nghiệp hóa dầu.",
        trapNote: "Phản ứng thuận của quá trình tách nước tạo alkene.",
        difficulty: "Cơ bản",
        curveOffset: -24,
      },
      {
        id: "org-7",
        from: "c2h5oh",
        to: "c2h4",
        reagent: "H_2SO_4 đặc, 170°C",
        equation: "C_2H_5OH -> C_2H_4 + H_2O",
        condition: "H₂SO₄ đặc, 170°C",
        phenomenon: "Sinh khí không màu C₂H₄ làm mất màu dung dịch nước Br₂.",
        trapNote: "Nhớ kỹ nhiệt độ: 170°C ra alkene C₂H₄, còn 140°C ra ether C₂H₅–O–C₂H₅!",
        difficulty: "Hay bẫy thi",
        curveOffset: -24,
      },
      {
        id: "org-8",
        from: "starch",
        to: "glucose",
        reagent: "+ H_2O (H^+ / enzyme)",
        equation: "(C_6H_{10}O_5)_n + nH_2O -> nC_6H_{12}O_6",
        condition: "Xúc tác acid H⁺ hoặc enzyme amylase, t°",
        phenomenon: "Tinh bột thủy phân hoàn toàn tạo dung dịch glucose vị ngọt.",
        trapNote: "Mắt xích tinh bột M = 162, glucose M = 180. Tính hiệu suất xuôi nhân H, ngược chia H.",
        difficulty: "Cơ bản",
      },
      {
        id: "org-9",
        from: "glucose",
        to: "c2h5oh",
        reagent: "Enzyme lên men rượu",
        equation: "C_6H_{12}O_6 -> 2C_2H_5OH + 2CO_2\\uparrow",
        condition: "Enzyme nấm men, 30–32°C",
        phenomenon: "Sủi bọt khí CO₂ làm đục nước vôi trong và có mùi rượu thơm.",
        trapNote: "Tỉ lệ mol 1 : 2 : 2 (1 mol glucose cho 2 mol C₂H₅OH và 2 mol CO₂).",
        difficulty: "Cơ bản",
      },
      {
        id: "org-10",
        from: "c2h5oh",
        to: "ch3cho",
        reagent: "+ CuO, t°",
        equation: "C_2H_5OH + CuO -> CH_3CHO + Cu + H_2O",
        condition: "Đun nóng với bột CuO",
        phenomenon: "Bột CuO màu đen chuyển sang kim loại Cu màu đỏ.",
        trapNote: "Alcohol bậc I bị oxi hóa không hoàn toàn tạo aldehyde; bậc II tạo ketone.",
        difficulty: "Cơ bản",
        curveOffset: -22,
      },
      {
        id: "org-11",
        from: "ch3cho",
        to: "c2h5oh",
        reagent: "+ H_2 (Ni, t°)",
        equation: "CH_3CHO + H_2 -> C_2H_5OH",
        condition: "Xúc tác Ni, đun nóng (hoặc NaBH₄ / LiAlH₄)",
        phenomenon: "Khử nhóm –CHO trở lại thành alcohol bậc I.",
        trapNote: "Aldehyde vừa có tính khử (tráng bạc) vừa có tính oxi hóa (cộng H₂).",
        difficulty: "Cơ bản",
        curveOffset: -22,
      },
      {
        id: "org-12",
        from: "c2h5oh",
        to: "ch3cooh",
        reagent: "+ O_2 (men giấm)",
        equation: "C_2H_5OH + O_2 -> CH_3COOH + H_2O",
        condition: "Enzyme men giấm, 25–30°C",
        phenomenon: "Dung dịch có vị chua đặc trưng, làm quỳ tím hóa đỏ.",
        trapNote: "Khác với đốt cháy tạo CO₂ + H₂O; lên men giấm oxi hóa êm dịu tạo acetic acid.",
        difficulty: "Cơ bản",
      },
      {
        id: "org-13",
        from: "ch3cho",
        to: "ch3cooh",
        reagent: "+ O_2 (xt Mn^{2+}) / Br_2",
        equation: "2CH_3CHO + O_2 -> 2CH_3COOH",
        condition: "Xúc tác Mn²⁺, t° (hoặc nước Br₂ + H₂O)",
        phenomenon: "Làm mất màu nước bromine hoặc tạo acid hữu cơ trong công nghiệp.",
        trapNote: "Nếu dùng AgNO₃/NH₃ thì tạo muối CH₃COONH₄ chứ không ra thẳng CH₃COOH!",
        difficulty: "Hay bẫy thi",
      },
      {
        id: "org-14",
        from: "ch3cooh",
        to: "ethyl-acetate",
        reagent: "+ C_2H_5OH (H_2SO_4 đặc)",
        equation: "CH_3COOH + C_2H_5OH <=> CH_3COOC_2H_5 + H_2O",
        condition: "H₂SO₄ đặc, đun nóng (phản ứng thuận nghịch)",
        phenomenon: "Xuất hiện lớp chất lỏng không màu, mùi thơm nhẹ nổi lên trên.",
        trapNote: "H₂SO₄ đặc vừa làm xúc tác vừa hút nước giúp chuyển dịch cân bằng tăng hiệu suất ester!",
        difficulty: "Hay bẫy thi",
        curveOffset: -20,
      },
      {
        id: "org-15",
        from: "ethyl-acetate",
        to: "ch3cooh",
        reagent: "+ H_2O (H^+, t°)",
        equation: "CH_3COOC_2H_5 + H_2O <=> CH_3COOH + C_2H_5OH",
        condition: "Môi trường acid H₂SO₄ loãng, đun nóng",
        phenomenon: "Thủy phân thuận nghịch, hỗn hợp vẫn còn phân lớp sau phản ứng.",
        trapNote: "Phân biệt rõ: Thủy phân môi trường ACID là thuận nghịch (⇌), môi trường KIỀM là 1 chiều (→)!",
        difficulty: "Hay bẫy thi",
        curveOffset: -20,
      },
      {
        id: "org-16",
        from: "ethyl-acetate",
        to: "ch3coona",
        reagent: "+ NaOH, t°",
        equation: "CH_3COOC_2H_5 + NaOH -> CH_3COONa + C_2H_5OH",
        condition: "Đun nóng với dung dịch NaOH (xà phòng hóa)",
        phenomenon: "Sau phản ứng hỗn hợp trở nên đồng nhất (hết phân lớp).",
        trapNote: "Phản ứng một chiều hoàn toàn; M(CH₃COONa) = 82.",
        difficulty: "Cơ bản",
      },
      {
        id: "org-17",
        from: "ch3coona",
        to: "ch3cooh",
        reagent: "+ HCl / H_2SO_4",
        equation: "CH_3COONa + HCl -> CH_3COOH + NaCl",
        condition: "Nhiệt độ thường (acid mạnh đẩy acid yếu)",
        phenomenon: "Tái tạo lại acetic acid có mùi giấm.",
        trapNote: "Dùng để tái tạo carboxylic acid từ muối sau phản ứng xà phòng hóa.",
        difficulty: "Cơ bản",
      },
      {
        id: "org-18",
        from: "ch3coona",
        to: "ch4",
        reagent: "+ NaOH (CaO, t°)",
        equation: "CH_3COONa + NaOH -> CH_4\\uparrow + Na_2CO_3",
        condition: "Hỗn hợp rắn vôi tôi xút (NaOH + CaO), nung nóng",
        phenomenon: "Sinh khí methane bay ra — phản ứng giảm mạch 1 nguyên tử carbon.",
        trapNote: "Nhớ mẹo: Phản ứng vôi tôi xút cắt nguyên gốc –COONa đi để tạo alkane tương ứng!",
        difficulty: "Vận dụng",
        curveOffset: 105,
      },
      {
        id: "org-19",
        from: "c2h4",
        to: "ch3cho",
        reagent: "+ O_2 (PdCl_2/CuCl_2)",
        equation: "2C_2H_4 + O_2 -> 2CH_3CHO",
        condition: "Xúc tác PdCl₂/CuCl₂, t° (quy trình Wacker)",
        phenomenon: "Điều chế nhanh acetaldehyde trực tiếp từ ethylene trong công nghiệp.",
        trapNote: "Phương trình hay xuất hiện trong các sơ đồ tổng hợp rút gọn Hóa 11–12.",
        difficulty: "Vận dụng",
        curveOffset: -26,
      },
    ],
  },

  /* =========================================================
     2. HỢP CHẤT SẮT Fe²⁺ / Fe³⁺ (HÓA 12)
     ========================================================= */
  {
    id: "iron-branch",
    gradeLabel: "Hóa 12 · Kim loại chuyển tiếp",
    title: "Bản đồ Rẽ nhánh Hợp chất Sắt (Fe²⁺ ↔ Fe³⁺)",
    subtitle:
      "Nhìn rõ sự khác biệt giữa nhánh Sắt(II) và nhánh Sắt(III) cùng toàn bộ phản ứng chuyển hóa chéo.",
    defaultStartId: "fe",
    defaultEndId: "fe2o3",
    quickPairs: [
      { from: "fe", to: "fe2o3", label: "Fe → Fe₂O₃ (nhiều cách)" },
      { from: "fecl2", to: "fecl3", label: "FeCl₂ → FeCl₃" },
      { from: "fe2o3", to: "fecl2", label: "Fe₂O₃ → FeCl₂" },
      { from: "fe", to: "feoh3", label: "Fe → Fe(OH)₃" },
    ],
    nodes: [
      { id: "fe", formula: "Fe", name: "Iron (Sắt)", kind: "METAL", x: 95, y: 225, note: "Kim loại có 2 số oxi hóa phổ biến +2 và +3; thụ động trong HNO₃, H₂SO₄ đặc nguội." },
      { id: "fecl2", formula: "FeCl_2", name: "Iron(II) chloride", kind: "SALT", x: 315, y: 95, note: "Dung dịch màu lục nhạt, vừa có tính khử (mạnh) vừa có tính oxi hóa." },
      { id: "feso4", formula: "FeSO_4", name: "Iron(II) sulfate", kind: "SALT", x: 315, y: 215, note: "Làm mất màu dung dịch thuốc tím KMnO₄ trong môi trường H₂SO₄." },
      { id: "fecl3", formula: "FeCl_3", name: "Iron(III) chloride", kind: "SALT", x: 315, y: 350, note: "Dung dịch màu vàng nâu, có tính oxi hóa (hòa tan được cả kim loại Cu!)." },
      { id: "feoh2", formula: "Fe(OH)_2", name: "Iron(II) hydroxide", kind: "BASE", x: 560, y: 95, note: "Kết tủa TRẮNG XANH, hóa nâu đỏ nhanh ngoài không khí." },
      { id: "feoh3", formula: "Fe(OH)_3", name: "Iron(III) hydroxide", kind: "BASE", x: 560, y: 350, note: "Kết tủa NÂU ĐỎ đặc trưng, không tan trong kiềm dư." },
      { id: "feo", formula: "FeO", name: "Iron(II) oxide", kind: "OXIDE", x: 825, y: 95, note: "Chất rắn màu đen, có tính khử (lên Fe³⁺ khi gặp HNO₃)." },
      { id: "fe2o3", formula: "Fe_2O_3", name: "Iron(III) oxide", kind: "OXIDE", x: 825, y: 350, note: "Chất rắn màu đỏ nâu (quặng hematit đỏ), chỉ có tính oxi hóa." },
      { id: "fe3o4", formula: "Fe_3O_4", name: "Oxide sắt từ", kind: "OXIDE", x: 560, y: 225, note: "Gồm FeO·Fe₂O₃; tác dụng HCl tạo CẢ 2 muối FeCl₂ và FeCl₃!" },
    ],
    edges: [
      {
        id: "fe-1",
        from: "fe",
        to: "fecl2",
        reagent: "+ HCl loãng",
        equation: "Fe + 2HCl -> FeCl_2 + H_2\\uparrow",
        condition: "Dung dịch HCl loãng, nhiệt độ thường",
        phenomenon: "Sắt tan dần, sủi bọt khí không màu H₂, dung dịch chuyển lục nhạt.",
        trapNote: "Fe + HCl / H₂SO₄ loãng CHỈ lên Sắt(II), tuyệt đối không ra FeCl₃!",
        difficulty: "Cơ bản",
      },
      {
        id: "fe-2",
        from: "fe",
        to: "feso4",
        reagent: "+ H_2SO_4 loãng / CuSO_4",
        equation: "Fe + H_2SO_4(loãng) -> FeSO_4 + H_2\\uparrow",
        condition: "H₂SO₄ loãng (hoặc dung dịch CuSO₄)",
        phenomenon: "Sắt tan, sủi bọt khí H₂ (nếu dùng CuSO₄ có lớp đồng đỏ bám vào đinh sắt).",
        trapNote: "Nhớ phân biệt: H₂SO₄ LOÃNG ra FeSO₄ + H₂, còn H₂SO₄ ĐẶC NÓNG dư ra Fe₂(SO₄)₃ + SO₂!",
        difficulty: "Hay bẫy thi",
      },
      {
        id: "fe-3",
        from: "fe",
        to: "fecl3",
        reagent: "+ Cl_2, t°",
        equation: "2Fe + 3Cl_2 -> 2FeCl_3",
        condition: "Đốt nóng trong khí chlorine",
        phenomenon: "Sắt cháy sáng tạo khói màu nâu đỏ FeCl₃.",
        trapNote: "Cl₂ là chất oxi hóa mạnh nên đưa thẳng Fe lên mức cao nhất +3.",
        difficulty: "Cơ bản",
      },
      {
        id: "fe-4",
        from: "fe",
        to: "fe3o4",
        reagent: "+ O_2, t°",
        equation: "3Fe + 2O_2 -> Fe_3O_4",
        condition: "Đốt cháy dây sắt trong bình khí O₂",
        phenomenon: "Cháy sáng chói, bắn ra các hạt nhỏ nóng chảy màu nâu đen Fe₃O₄.",
        trapNote: "Đốt Fe trong O₂ ra Fe₃O₄ (không phải FeO hay Fe₂O₃!).",
        difficulty: "Hay bẫy thi",
      },
      {
        id: "fe-5",
        from: "fecl2",
        to: "fecl3",
        reagent: "+ Cl_2",
        equation: "2FeCl_2 + Cl_2 -> 2FeCl_3",
        condition: "Sục khí Cl₂ vào dung dịch FeCl₂",
        phenomenon: "Dung dịch từ màu lục nhạt chuyển sang màu vàng nâu.",
        trapNote: "Chứng minh tính khử đặc trưng của ion Fe²⁺.",
        difficulty: "Cơ bản",
        curveOffset: -45,
      },
      {
        id: "fe-6",
        from: "fecl3",
        to: "fecl2",
        reagent: "+ Fe (hoặc Cu)",
        equation: "2FeCl_3 + Fe -> 3FeCl_2",
        condition: "Nhiệt độ thường (quy tắc alpha dãy điện hóa)",
        phenomenon: "Dung dịch từ vàng nâu chuyển dần sang xanh lục nhạt.",
        trapNote: "Kinh điển: Cu + 2FeCl₃ → CuCl₂ + 2FeCl₂ (Đồng tan trong muối Sắt(III)!).",
        difficulty: "Hay bẫy thi",
        curveOffset: -45,
      },
      {
        id: "fe-7",
        from: "fecl2",
        to: "feoh2",
        reagent: "+ NaOH / NH_3",
        equation: "FeCl_2 + 2NaOH -> Fe(OH)_2\\downarrow + 2NaCl",
        condition: "Dung dịch kiềm trong điều kiện hạn chế không khí",
        phenomenon: "Xuất hiện kết tủa màu TRẮNG XANH.",
        trapNote: "Trong thực tế để ngoài không khí kết tủa sẽ chuyển nhanh sang nâu đỏ.",
        difficulty: "Cơ bản",
      },
      {
        id: "fe-8",
        from: "feso4",
        to: "feoh2",
        reagent: "+ NaOH",
        equation: "FeSO_4 + 2NaOH -> Fe(OH)_2\\downarrow + Na_2SO_4",
        condition: "Nhiệt độ thường",
        phenomenon: "Xuất hiện kết tủa trắng xanh Fe(OH)₂.",
        trapNote: "Dùng NaOH hoặc KOH, tránh dùng Ba(OH)₂ nếu chỉ muốn tách riêng kết tủa Fe(OH)₂ vì lẫn thêm BaSO₄!",
        difficulty: "Hay bẫy thi",
      },
      {
        id: "fe-9",
        from: "feoh2",
        to: "feoh3",
        reagent: "+ O_2 + H_2O",
        equation: "4Fe(OH)_2 + O_2 + 2H_2O -> 4Fe(OH)_3\\downarrow",
        condition: "Để ngoài không khí ẩm ở nhiệt độ thường",
        phenomenon: "Kết tủa trắng xanh chuyển dần sang màu NÂU ĐỎ.",
        trapNote: "Phương trình thực nghiệm xuất hiện gần như mọi năm trong đề thi!",
        difficulty: "Hay bẫy thi",
        curveOffset: 55,
      },
      {
        id: "fe-10",
        from: "fecl3",
        to: "feoh3",
        reagent: "+ NaOH / NH_3",
        equation: "FeCl_3 + 3NaOH -> Fe(OH)_3\\downarrow + 3NaCl",
        condition: "Nhiệt độ thường",
        phenomenon: "Tạo kết tủa NÂU ĐỎ đặc trưng.",
        trapNote: "Fe(OH)₃ KHÔNG lưỡng tính nên không tan trong NaOH dư (khác với Al(OH)₃).",
        difficulty: "Cơ bản",
      },
      {
        id: "fe-11",
        from: "feoh2",
        to: "feo",
        reagent: "t° (không có không khí)",
        equation: "Fe(OH)_2 -> FeO + H_2O",
        condition: "Nung nóng trong chân không / khí trơ (KHÔNG có O₂)",
        phenomenon: "Thu được chất rắn màu đen FeO.",
        trapNote: "BẪY CỰC ĐỘC: Nung Fe(OH)₂ KHÔNG có O₂ → FeO; nhưng nung NGOÀI KHÔNG KHÍ → Fe₂O₃!",
        difficulty: "Hay bẫy thi",
      },
      {
        id: "fe-12",
        from: "feoh2",
        to: "fe2o3",
        reagent: "t° (ngoài không khí)",
        equation: "4Fe(OH)_2 + O_2 -> 2Fe_2O_3 + 4H_2O",
        condition: "Nung nóng đến khối lượng không đổi trong không khí",
        phenomenon: "Thu được chất rắn màu đỏ nâu Fe₂O₃.",
        trapNote: "Đề ghi 'nung trong không khí đến khối lượng không đổi' thì sản phẩm cuối LUÔN là Fe₂O₃!",
        difficulty: "Hay bẫy thi",
        curveOffset: -20,
      },
      {
        id: "fe-13",
        from: "feoh3",
        to: "fe2o3",
        reagent: "Nhiệt phân (t°)",
        equation: "2Fe(OH)_3 -> Fe_2O_3 + 3H_2O",
        condition: "Nung nóng",
        phenomenon: "Kết tủa nâu đỏ chuyển thành bột oxide đỏ nâu Fe₂O₃.",
        trapNote: "Phản ứng nhiệt phân base không tan quen thuộc.",
        difficulty: "Cơ bản",
      },
      {
        id: "fe-14",
        from: "feo",
        to: "fecl2",
        reagent: "+ HCl",
        equation: "FeO + 2HCl -> FeCl_2 + H_2O",
        condition: "Dung dịch HCl",
        phenomenon: "Chất rắn đen tan tạo dung dịch lục nhạt.",
        trapNote: "Chỉ xảy ra phản ứng trao đổi, giữ nguyên số oxi hóa +2.",
        difficulty: "Cơ bản",
        curveOffset: -72,
      },
      {
        id: "fe-15",
        from: "fe2o3",
        to: "fe",
        reagent: "+ CO / Al (t°)",
        equation: "Fe_2O_3 + 3CO -> 2Fe + 3CO_2",
        condition: "Nhiệt độ cao trong lò cao luyện gang (hoặc nhiệt nhôm với Al)",
        phenomenon: "Bột đỏ nâu bị khử thành kim loại sắt màu trắng xám.",
        trapNote: "Phương pháp nhiệt luyện điều chế các kim loại trung bình (sau Al).",
        difficulty: "Cơ bản",
        curveOffset: 85,
      },
      {
        id: "fe-16",
        from: "fe2o3",
        to: "fecl3",
        reagent: "+ HCl",
        equation: "Fe_2O_3 + 6HCl -> 2FeCl_3 + 3H_2O",
        condition: "Dung dịch HCl",
        phenomenon: "Chất rắn đỏ nâu tan tạo dung dịch màu vàng nâu.",
        trapNote: "Giữ nguyên số oxi hóa +3.",
        difficulty: "Cơ bản",
        curveOffset: 58,
      },
      {
        id: "fe-17",
        from: "fe3o4",
        to: "fecl3",
        reagent: "+ HCl (ra cả FeCl_2)",
        equation: "Fe_3O_4 + 8HCl -> FeCl_2 + 2FeCl_3 + 4H_2O",
        condition: "Dung dịch HCl",
        phenomenon: "Chất rắn đen tan tạo hỗn hợp 2 muối theo tỉ lệ 1 FeCl₂ : 2 FeCl₃.",
        trapNote: "Nhớ Fe₃O₄ = FeO · Fe₂O₃ nên luôn tạo đồng thời muối Fe²⁺ và Fe³⁺ với HCl!",
        difficulty: "Hay bẫy thi",
      },
    ],
  },

  /* =========================================================
     3. NHÔM LƯỠNG TÍNH & CHU TRÌNH ĐÁ VÔI (HÓA 12)
     ========================================================= */
  {
    id: "al-ca-cycle",
    gradeLabel: "Hóa 12 · Nhóm IA, IIA & Nhôm",
    title: "Bản đồ Nhôm lưỡng tính & Chu trình Đá vôi CaCO₃",
    subtitle:
      "Nắm trọn hai cụm câu hỏi vô cơ ăn điểm nhất: Hợp chất lưỡng tính của Al và chu trình nước cứng / thạch nhũ CaCO₃.",
    defaultStartId: "alcl3",
    defaultEndId: "al2o3",
    quickPairs: [
      { from: "alcl3", to: "al2o3", label: "AlCl₃ → Al₂O₃" },
      { from: "al2o3", to: "aloh3", label: "Al₂O₃ → Al(OH)₃" },
      { from: "caco3", to: "cahco3", label: "CaCO₃ → Ca(HCO₃)₂" },
      { from: "caco3", to: "caoh2", label: "CaCO₃ → Ca(OH)₂" },
    ],
    nodes: [
      // Upper half: Aluminium
      { id: "al2o3", formula: "Al_2O_3", name: "Aluminium oxide", kind: "OXIDE", x: 115, y: 105, note: "Oxide lưỡng tính (quặng boxit), nóng chảy ~2050°C." },
      { id: "al", formula: "Al", name: "Aluminium", kind: "METAL", x: 330, y: 105, note: "Kim loại nhẹ, thụ động trong HNO₃ & H₂SO₄ đặc nguội; tan trong NaOH!" },
      { id: "alcl3", formula: "AlCl_3", name: "Aluminium chloride", kind: "SALT", x: 550, y: 65, note: "Muối của acid mạnh, tạo kết tủa keo trắng Al(OH)₃ với NH₃." },
      { id: "naalo2", formula: "Na[Al(OH)_4]", name: "Sodium aluminate", kind: "SALT", x: 550, y: 185, note: "Phức chất tan không màu (SGK cũ viết NaAlO₂)." },
      { id: "aloh3", formula: "Al(OH)_3", name: "Aluminium hydroxide", kind: "BASE", x: 820, y: 115, note: "Kết tủa KEO TRẮNG lưỡng tính: tan trong cả HCl lẫn NaOH dư!" },

      // Lower half: Calcium cycle
      { id: "caco3", formula: "CaCO_3", name: "Calcium carbonate", kind: "SALT", x: 145, y: 345, note: "Đá vôi kết tủa trắng, thành phần chính của vỏ sò, đá hoa cương." },
      { id: "cao", formula: "CaO", name: "Calcium oxide", kind: "OXIDE", x: 385, y: 395, note: "Vôi sống, hút ẩm mạnh và tỏa nhiệt lớn khi gặp nước." },
      { id: "caoh2", formula: "Ca(OH)_2", name: "Calcium hydroxide", kind: "BASE", x: 635, y: 395, note: "Nước vôi trong, dùng để nhận biết khí CO₂." },
      { id: "cahco3", formula: "Ca(HCO_3)_2", name: "Calcium hydrogencarbonate", kind: "SALT", x: 820, y: 315, note: "Muối tan gây TÍNH CỨNG TẠM THỜI của nước, dễ bị phân hủy khi đun sôi." },
    ],
    edges: [
      {
        id: "al-1",
        from: "al2o3",
        to: "al",
        reagent: "Đpnc (criolit)",
        equation: "2Al_2O_3 -> 4Al + 3O_2\\uparrow",
        condition: "Điện phân nóng chảy có mặt criolit Na₃AlF₆ (~900°C)",
        phenomenon: "Al lỏng thu ở cathode, khí O₂ thoát ở anode (đốt cháy điện cực than chì).",
        trapNote: "Vai trò criolit: (1) Hạ nhiệt độ nóng chảy từ 2050°C xuống ~900°C, (2) Tăng độ dẫn điện, (3) Bảo vệ Al lỏng khỏi O₂!",
        difficulty: "Hay bẫy thi",
      },
      {
        id: "al-2",
        from: "al",
        to: "alcl3",
        reagent: "+ HCl / Cl_2",
        equation: "2Al + 6HCl -> 2AlCl_3 + 3H_2\\uparrow",
        condition: "Dung dịch HCl (hoặc khí Cl₂)",
        phenomenon: "Nhôm tan nhanh, sủi bọt khí H₂ mạnh.",
        trapNote: "Al tan tốt trong acid loãng nhưng KHÔNG tan trong HNO₃, H₂SO₄ đặc nguội.",
        difficulty: "Cơ bản",
      },
      {
        id: "al-3",
        from: "al",
        to: "naalo2",
        reagent: "+ NaOH + H_2O",
        equation: "2Al + 2NaOH + 6H_2O -> 2Na[Al(OH)_4] + 3H_2\\uparrow",
        condition: "Dung dịch kiềm NaOH ở nhiệt độ thường",
        phenomenon: "Nhôm tan dần và giải phóng nhiều khí H₂.",
        trapNote: "Bẫy kinh điển: Al KHÔNG phải kim loại lưỡng tính! Nó tan trong NaOH vì màng Al(OH)₃ bị hòa tan bởi OH⁻!",
        difficulty: "Hay bẫy thi",
      },
      {
        id: "al-4",
        from: "alcl3",
        to: "aloh3",
        reagent: "+ NH_3 dư / NaOH vừa đủ",
        equation: "AlCl_3 + 3NH_3 + 3H_2O -> Al(OH)_3\\downarrow + 3NH_4Cl",
        condition: "Dung dịch NH₃ dư",
        phenomenon: "Xuất hiện kết tủa KEO TRẮNG không tan trong NH₃ dư.",
        trapNote: "Mẹo cực hay: Muốn điều chế Al(OH)₃ tối đa không sợ tan lại thì LUÔN chọn dung dịch NH₃ dư!",
        difficulty: "Hay bẫy thi",
        curveOffset: -20,
      },
      {
        id: "al-5",
        from: "aloh3",
        to: "alcl3",
        reagent: "+ HCl",
        equation: "Al(OH)_3 + 3HCl -> AlCl_3 + 3H_2O",
        condition: "Dung dịch HCl",
        phenomenon: "Kết tủa keo trắng tan hoàn toàn tạo dung dịch trong suốt.",
        trapNote: "Thể hiện tính base của Al(OH)₃.",
        difficulty: "Cơ bản",
        curveOffset: -20,
      },
      {
        id: "al-6",
        from: "aloh3",
        to: "naalo2",
        reagent: "+ NaOH dư",
        equation: "Al(OH)_3 + NaOH -> Na[Al(OH)_4]",
        condition: "Dung dịch kiềm mạnh NaOH dư",
        phenomenon: "Kết tủa keo trắng tan hoàn toàn.",
        trapNote: "Thể hiện tính acid yếu của Al(OH)₃ (tính lưỡng tính).",
        difficulty: "Cơ bản",
        curveOffset: -20,
      },
      {
        id: "al-7",
        from: "naalo2",
        to: "aloh3",
        reagent: "+ CO_2 dư + H_2O",
        equation: "Na[Al(OH)_4] + CO_2 -> Al(OH)_3\\downarrow + NaHCO_3",
        condition: "Sục khí CO₂ dư vào dung dịch",
        phenomenon: "Xuất hiện kết tủa keo trắng Al(OH)₃ không tan khi CO₂ dư.",
        trapNote: "CO₂ + H₂O là acid yếu nên không hòa tan lại được Al(OH)₃ (an toàn hơn dùng HCl dư!).",
        difficulty: "Hay bẫy thi",
        curveOffset: -20,
      },
      {
        id: "al-8",
        from: "aloh3",
        to: "al2o3",
        reagent: "Nhiệt phân (t°)",
        equation: "2Al(OH)_3 -> Al_2O_3 + 3H_2O",
        condition: "Nung nóng ở nhiệt độ cao",
        phenomenon: "Thu được bột màu trắng Al₂O₃.",
        trapNote: "Cách chuẩn để điều chế Al₂O₃ tinh khiết từ quặng boxit (quy trình Bayer).",
        difficulty: "Cơ bản",
        curveOffset: -92,
      },
      {
        id: "al-9",
        from: "al2o3",
        to: "naalo2",
        reagent: "+ NaOH + H_2O",
        equation: "Al_2O_3 + 2NaOH + 3H_2O -> 2Na[Al(OH)_4]",
        condition: "Dung dịch NaOH đặc, đun nóng",
        phenomenon: "Al₂O₃ tan tạo dung dịch phức trong suốt.",
        trapNote: "Bước tách sạch Al₂O₃ khỏi tạp chất Fe₂O₃, SiO₂ trong công nghiệp tinh chế quặng boxit.",
        difficulty: "Vận dụng",
        curveOffset: 55,
      },
      // Calcium cycle edges
      {
        id: "ca-1",
        from: "caco3",
        to: "cao",
        reagent: "Nung ~1000°C",
        equation: "CaCO_3 -> CaO + CO_2\\uparrow",
        condition: "Nung nóng ở 900–1000°C (lò nung vôi)",
        phenomenon: "Đá vôi phân hủy thành vôi sống CaO và giải phóng khí CO₂.",
        trapNote: "Phản ứng thu nhiệt (ΔrH > 0).",
        difficulty: "Cơ bản",
      },
      {
        id: "ca-2",
        from: "cao",
        to: "caoh2",
        reagent: "+ H_2O (tôi vôi)",
        equation: "CaO + H_2O -> Ca(OH)_2",
        condition: "Nhiệt độ thường (phản ứng tôi vôi)",
        phenomenon: "Tỏa nhiệt rất mạnh, nước sôi sùng sục tạo vôi tôi.",
        trapNote: "Dung dịch Ca(OH)₂ lọc trong gọi là nước vôi trong.",
        difficulty: "Cơ bản",
      },
      {
        id: "ca-3",
        from: "caoh2",
        to: "caco3",
        reagent: "+ CO_2 vừa đủ",
        equation: "Ca(OH)_2 + CO_2 -> CaCO_3\\downarrow + H_2O",
        condition: "Sục khí CO₂ vào nước vôi trong dư",
        phenomenon: "Nước vôi trong hóa ĐỤC do tạo kết tủa trắng CaCO₃.",
        trapNote: "Phản ứng kinh điển để nhận biết khí CO₂.",
        difficulty: "Cơ bản",
        curveOffset: -45,
      },
      {
        id: "ca-4",
        from: "caco3",
        to: "cahco3",
        reagent: "+ CO_2 + H_2O",
        equation: "CaCO_3 + CO_2 + H_2O -> Ca(HCO_3)_2",
        condition: "Sục tiếp CO₂ dư vào hỗn hợp có kết tủa CaCO₃",
        phenomenon: "Kết tủa trắng TAN DẦN tạo dung dịch trong suốt (cơ chế xâm thực tạo hang động núi đá vôi!).",
        trapNote: "Đề hay hỏi: Hiện tượng khi sục từ từ CO₂ đến DƯ vào nước vôi trong → Xuất hiện kết tủa trắng, sau đó kết tủa tan dần!",
        difficulty: "Hay bẫy thi",
        curveOffset: -36,
      },
      {
        id: "ca-5",
        from: "cahco3",
        to: "caco3",
        reagent: "Đun nóng (t°)",
        equation: "Ca(HCO_3)_2 -> CaCO_3\\downarrow + CO_2\\uparrow + H_2O",
        condition: "Đun sôi (hoặc phản ứng tự nhiên tạo thạch nhũ hang động)",
        phenomenon: "Xuất hiện kết tủa trắng CaCO₃ bám đáy ấm (cặn ấm đun nước) và sủi bọt khí.",
        trapNote: "Đây chính là cơ chế làm mềm NƯỚC CỨNG TẠM THỜI bằng cách đun sôi!",
        difficulty: "Hay bẫy thi",
        curveOffset: -36,
      },
    ],
  },

  /* =========================================================
     4. PHI KIM NITROGEN & SULFUR (HÓA 11)
     ========================================================= */
  {
    id: "nitrogen-sulfur",
    gradeLabel: "Hóa 11 · Vô cơ trọng tâm",
    title: "Bản đồ Công nghiệp Nitrogen & Sulfur (HNO₃ · H₂SO₄)",
    subtitle:
      "Hai quy trình hóa học công nghiệp kinh điển nhất Hóa 11: Haber–Ostwald (HNO₃) và Phương pháp Tiếp xúc (H₂SO₄).",
    defaultStartId: "n2",
    defaultEndId: "hno3",
    quickPairs: [
      { from: "n2", to: "hno3", label: "N₂ → HNO₃ (Haber–Ostwald)" },
      { from: "fes2", to: "h2so4", label: "FeS₂ → H₂SO₄ (Tiếp xúc)" },
      { from: "h2so4", to: "s", label: "H₂SO₄ đặc → S" },
      { from: "nh4cl", to: "no2", label: "NH₄Cl → NO₂" },
    ],
    nodes: [
      // Upper row: Nitrogen
      { id: "n2", formula: "N_2", name: "Nitrogen", kind: "GAS", x: 95, y: 115, note: "Liên kết ba N≡N rất bền, chiếm 78% không khí." },
      { id: "nh3", formula: "NH_3", name: "Ammonia", kind: "GAS", x: 295, y: 115, note: "Khí mùi khai, làm quỳ tím ẨM hóa xanh, tan rất mạnh trong nước." },
      { id: "nh4cl", formula: "NH_4Cl", name: "Ammonium chloride", kind: "SALT", x: 295, y: 225, note: "Khói trắng tạo thành khi NH₃ gặp HCl đặc." },
      { id: "no", formula: "NO", name: "Nitrogen monoxide", kind: "GAS", x: 500, y: 115, note: "Khí không màu, hóa nâu đỏ ngay khi gặp không khí." },
      { id: "no2", formula: "NO_2", name: "Nitrogen dioxide", kind: "GAS", x: 690, y: 115, note: "Khí màu NÂU ĐỎ, độc, tác nhân gây mưa acid." },
      { id: "hno3", formula: "HNO_3", name: "Nitric acid", kind: "ACID", x: 870, y: 115, note: "Acid mạnh, chất oxi hóa cực mạnh (hòa tan cả Cu, Ag)." },

      // Lower row: Sulfur
      { id: "fes2", formula: "FeS_2", name: "Quặng Pyrite sắt", kind: "START", x: 95, y: 350, note: "Nguyên liệu chính sản xuất H₂SO₄ công nghiệp." },
      { id: "s", formula: "S", name: "Sulfur (Lưu huỳnh)", kind: "METAL", x: 295, y: 350, note: "Chất rắn màu vàng, số oxi hóa trung gian 0." },
      { id: "so2", formula: "SO_2", name: "Sulfur dioxide", kind: "GAS", x: 500, y: 350, note: "Khí mùi hắc, làm mất màu nước Br₂ và KMnO₄." },
      { id: "so3", formula: "SO_3", name: "Sulfur trioxide", kind: "OXIDE", x: 690, y: 350, note: "Hấp thụ vào H₂SO₄ đặc tạo oleum H₂SO₄·nSO₃." },
      { id: "h2so4", formula: "H_2SO_4", name: "Sulfuric acid", kind: "ACID", x: 870, y: 350, note: "Hóa chất nền tảng công nghiệp; H₂SO₄ đặc có tính háo nước và oxi hóa mạnh." },
    ],
    edges: [
      {
        id: "ns-1",
        from: "n2",
        to: "nh3",
        reagent: "+ H_2 (Fe, t°, p)",
        equation: "N_2 + 3H_2 <=> 2NH_3",
        condition: "450°C, 200 bar, xúc tác bột Fe (quy trình Haber–Bosch)",
        phenomenon: "Phản ứng thuận nghịch tỏa nhiệt (ΔrH < 0).",
        trapNote: "Muốn tăng hiệu suất NH₃: tăng áp suất, lấy NH₃ ra khỏi hỗn hợp (hóa lỏng).",
        difficulty: "Hay bẫy thi",
      },
      {
        id: "ns-2",
        from: "nh3",
        to: "nh4cl",
        reagent: "+ HCl",
        equation: "NH_3 + HCl -> NH_4Cl",
        condition: "Nhiệt độ thường",
        phenomenon: "Tạo đám KHÓI TRẮNG dày đặc ngay lập tức.",
        trapNote: "Dùng để nhận biết khí NH₃ hoặc khí HCl.",
        difficulty: "Cơ bản",
        curveOffset: -22,
      },
      {
        id: "ns-3",
        from: "nh4cl",
        to: "nh3",
        reagent: "+ NaOH, t°",
        equation: "NH_4Cl + NaOH -> NaCl + NH_3\\uparrow + H_2O",
        condition: "Đun nhẹ với dung dịch kiềm",
        phenomenon: "Thoát khí mùi khai làm xanh giấy quỳ tím ẩm.",
        trapNote: "Phản ứng chuẩn để nhận biết ion ammonium NH₄⁺ trong phòng thí nghiệm!",
        difficulty: "Cơ bản",
        curveOffset: -22,
      },
      {
        id: "ns-4",
        from: "nh3",
        to: "no",
        reagent: "+ O_2 (Pt, 850°C)",
        equation: "4NH_3 + 5O_2 -> 4NO + 6H_2O",
        condition: "Xúc tác lưới Pt, 800–900°C",
        phenomenon: "Sinh khí không màu NO.",
        trapNote: "CỰC HAY BẪY: Đốt NH₃ trong O₂ KHÔNG có xúc tác Pt thì tạo N₂ + H₂O chứ không tạo NO!",
        difficulty: "Hay bẫy thi",
      },
      {
        id: "ns-5",
        from: "no",
        to: "no2",
        reagent: "+ O_2 (thường)",
        equation: "2NO + O_2 -> 2NO_2",
        condition: "Nhiệt độ thường (xảy ra tức thì ngoài không khí)",
        phenomenon: "Khí không màu hóa NÂU ĐỎ ngay lập tức.",
        trapNote: "Dấu hiệu nhận biết không thể nhầm lẫn của khí NO.",
        difficulty: "Cơ bản",
      },
      {
        id: "ns-6",
        from: "no2",
        to: "hno3",
        reagent: "+ O_2 + H_2O",
        equation: "4NO_2 + O_2 + 2H_2O -> 4HNO_3",
        condition: "Tháp hấp thụ (quy trình Ostwald)",
        phenomenon: "Khí nâu đỏ tan tạo dung dịch nitric acid.",
        trapNote: "Cơ chế chính tạo mưa acid khi khí thải chứa nhiều NOₓ.",
        difficulty: "Cơ bản",
      },
      {
        id: "ns-7",
        from: "hno3",
        to: "no2",
        reagent: "+ Cu (HNO_3 đặc)",
        equation: "Cu + 4HNO_3(đặc) -> Cu(NO_3)_2 + 2NO_2\\uparrow + 2H_2O",
        condition: "HNO₃ đặc ở nhiệt độ thường",
        phenomenon: "Đồng tan tạo dung dịch xanh lam và sủi bọt khí nâu đỏ NO₂.",
        trapNote: "Nhớ quy tắc: HNO₃ ĐẶC ưu tiên sinh khí nâu đỏ NO₂; HNO₃ LOÃNG sinh khí không màu NO hóa nâu ngoài không khí!",
        difficulty: "Hay bẫy thi",
        curveOffset: 55,
      },
      // Sulfur edges
      {
        id: "ns-8",
        from: "fes2",
        to: "so2",
        reagent: "+ O_2, t°",
        equation: "4FeS_2 + 11O_2 -> 2Fe_2O_3 + 8SO_2\\uparrow",
        condition: "Đốt quặng pyrite trong không khí",
        phenomenon: "Tạo chất rắn đỏ nâu Fe₂O₃ và khí mùi hắc SO₂.",
        trapNote: "Nhớ tỉ lệ bảo toàn nguyên tố: 1 mol FeS₂ đốt cháy tạo 2 mol SO₂!",
        difficulty: "Cơ bản",
        curveOffset: 55,
      },
      {
        id: "ns-9",
        from: "s",
        to: "so2",
        reagent: "+ O_2, t°",
        equation: "S + O_2 -> SO_2",
        condition: "Đốt lưu huỳnh trong O₂",
        phenomenon: "Cháy với ngọn lửa màu xanh tím, sinh khí mùi hắc.",
        trapNote: "S thể hiện tính khử (tăng từ 0 lên +4).",
        difficulty: "Cơ bản",
        curveOffset: -20,
      },
      {
        id: "ns-10",
        from: "so2",
        to: "s",
        reagent: "+ H_2S",
        equation: "SO_2 + 2H_2S -> 3S\\downarrow + 2H_2O",
        condition: "Nhiệt độ thường (dung dịch hoặc khí ẩm)",
        phenomenon: "Dung dịch vẩn đục xuất hiện kết tủa màu VÀNG của lưu huỳnh.",
        trapNote: "Chứng minh SO₂ vừa có tính khử vừa có tính oxi hóa (ở đây SO₂ là chất oxi hóa!).",
        difficulty: "Hay bẫy thi",
        curveOffset: -20,
      },
      {
        id: "ns-11",
        from: "so2",
        to: "so3",
        reagent: "+ O_2 (V_2O_5, 450°C)",
        equation: "2SO_2 + O_2 <=> 2SO_3",
        condition: "Xúc tác V₂O₅, 450–500°C (phản ứng thuận nghịch)",
        phenomenon: "Oxi hóa SO₂ thành SO₃ trong tháp tiếp xúc.",
        trapNote: "Nhớ tên xúc tác kinh điển: V₂O₅ (vanadium(V) oxide).",
        difficulty: "Cơ bản",
      },
      {
        id: "ns-12",
        from: "so3",
        to: "h2so4",
        reagent: "+ H_2SO_4 đặc → oleum",
        equation: "SO_3 + H_2O -> H_2SO_4",
        condition: "Thực tế hấp thụ SO₃ vào H₂SO₄ 98% tạo oleum rồi pha loãng",
        phenomenon: "Tạo dung dịch sulfuric acid nồng độ cao.",
        trapNote: "Bẫy lý thuyết: Trong công nghiệp KHÔNG phun trực tiếp nước vào SO₃ vì tỏa nhiệt quá mạnh tạo mù acid khó ngưng tụ!",
        difficulty: "Hay bẫy thi",
      },
      {
        id: "ns-13",
        from: "h2so4",
        to: "so2",
        reagent: "+ Cu (H_2SO_4 đặc, t°)",
        equation: "Cu + 2H_2SO_4(đặc) -> CuSO_4 + SO_2\\uparrow + 2H_2O",
        condition: "H₂SO₄ đặc, đun nóng",
        phenomenon: "Đồng tan tạo dung dịch xanh lam và thoát khí mùi hắc SO₂.",
        trapNote: "Cu không tan trong H₂SO₄ loãng nhưng tan trong H₂SO₄ đặc nóng (tạo SO₂, không tạo H₂!).",
        difficulty: "Hay bẫy thi",
        curveOffset: 62,
      },
    ],
  },
];

/**
 * Tìm tối đa `maxPaths` con đường chuyển hóa đơn giản (không đi lặp nút) từ `startId` đến `endId`,
 * ưu tiên sắp xếp từ đường đi ngắn nhất (ít bước phản ứng nhất) đến các nhánh thay thế.
 */
export function findReactionPaths(
  cluster: ReactionGraphCluster,
  startId: string,
  endId: string,
  maxPaths = 3,
  maxDepth = 6,
): FoundReactionPath[] {
  if (!startId || !endId || startId === endId) return [];

  const adj = new Map<string, ReactionGraphEdge[]>();
  for (const edge of cluster.edges) {
    const list = adj.get(edge.from) ?? [];
    list.push(edge);
    adj.set(edge.from, list);
  }

  // BFS by path length so shortest paths are guaranteed to be discovered first
  const queue: Array<{ nodeIds: string[]; edges: ReactionGraphEdge[] }> = [
    { nodeIds: [startId], edges: [] },
  ];
  const found: FoundReactionPath[] = [];

  while (queue.length > 0 && found.length < maxPaths) {
    const current = queue.shift()!;
    const lastNode = current.nodeIds[current.nodeIds.length - 1];

    if (current.edges.length >= maxDepth) continue;

    const outgoing = adj.get(lastNode) ?? [];
    for (const edge of outgoing) {
      if (current.nodeIds.includes(edge.to)) continue; // Avoid cycles
      const nextNodeIds = [...current.nodeIds, edge.to];
      const nextEdges = [...current.edges, edge];

      if (edge.to === endId) {
        found.push({ nodeIds: nextNodeIds, edges: nextEdges });
        if (found.length >= maxPaths) break;
      } else {
        queue.push({ nodeIds: nextNodeIds, edges: nextEdges });
      }
    }
  }

  return found;
}
