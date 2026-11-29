export type ParsedQuizPart =
  | "PART_1_MCQ"
  | "PART_2_TRUE_FALSE"
  | "PART_3_SHORT_ANSWER";

export interface ParsedMcqOption {
  key: string;
  text: string;
}

export interface ParsedTrueFalseItem {
  key: string;
  text: string;
  isTrue: boolean;
}

export interface ParsedExamQuestionDraft {
  tempId: string;
  part: ParsedQuizPart;
  prompt: string;
  mcqOptions?: ParsedMcqOption[];
  tfItems?: ParsedTrueFalseItem[];
  correctAnswer: string;
  explanation: string;
  points: number;
}

export interface ParsedExamResult {
  detectedTitle: string;
  detectedGrade: "GRADE_12" | "GRADE_11" | "GRADE_10" | "KHTN";
  detectedDurationMin: number;
  questions: ParsedExamQuestionDraft[];
  essaySectionText: string;
}

function cleanWhitespace(text: string): string {
  return text.replace(/[ \t]+/g, " ").replace(/\n{3,}/g, "\n\n").trim();
}

function detectExamMetadata(raw: string): {
  detectedTitle: string;
  detectedGrade: "GRADE_12" | "GRADE_11" | "GRADE_10" | "KHTN";
  detectedDurationMin: number;
} {
  const head = raw.slice(0, 900);

  let detectedGrade: "GRADE_12" | "GRADE_11" | "GRADE_10" | "KHTN" = "GRADE_12";
  if (/hóa\s*(?:học\s*)?11|lớp\s*11/i.test(head)) {
    detectedGrade = "GRADE_11";
  } else if (/hóa\s*(?:học\s*)?10|lớp\s*10/i.test(head)) {
    detectedGrade = "GRADE_10";
  } else if (/khtn|hóa\s*(?:học\s*)?9|lớp\s*9/i.test(head)) {
    detectedGrade = "KHTN";
  } else if (/hóa\s*(?:học\s*)?12|lớp\s*12|thpt/i.test(head)) {
    detectedGrade = "GRADE_12";
  }

  const durMatch = head.match(
    /thời\s*gian\s*(?:làm\s*bài)?\s*:?\s*(\d{1,3})\s*phút/i,
  );
  const detectedDurationMin = durMatch
    ? Math.min(180, Math.max(5, Number(durMatch[1])))
    : 45;

  const titleMatch = head.match(
    /(ĐỀ\s+(?:ÔN\s+TẬP|THI\s+THỬ|KIỂM\s+TRA|LUYỆN)[^\n]*)/i,
  );
  let detectedTitle = "";
  if (titleMatch) {
    detectedTitle = titleMatch[1]
      .replace(/thời\s*gian\s*(?:làm\s*bài)?\s*:?.*$/i, "")
      .replace(/năm\s*học\s*\d{4}.*$/i, "")
      .replace(/\s{2,}/g, " ")
      .replace(/[\s–—-]+$/, "")
      .trim();
  }

  return { detectedTitle, detectedGrade, detectedDurationMin };
}

/**
 * Dọn rác PDF copy-paste phổ biến của đề 2T Chem Class:
 * - Header/footer lặp lại mỗi trang ("2T Chem Class...", "GV Huỳnh Thị Thu Thảo", "Trang 1/5")
 * - Dòng chấm chấm viết tay ("..........")
 */
function sanitizePdfPaste(raw: string): string {
  let text = raw.replace(/\r\n/g, "\n").replace(/\u00a0/g, " ");

  // Xóa các chuỗi dấu chấm dài để viết tay (thay bằng xuống dòng để tách câu dính liền)
  text = text.replace(/[.…]{6,}/g, "\n");

  // Xóa các dòng header/footer lặp lại theo từng trang PDF
  const lines = text.split("\n").filter((line) => {
    const t = line.trim();
    if (!t) return false;
    if (/^2T\s*Chem\s*Class\b/i.test(t) && !/câu\s*\d+/i.test(t)) return false;
    if (/^GV\.?\s*Huỳnh\s*Thị\s*Thu\s*Thảo\s*$/i.test(t)) return false;
    if (/^LUYỆN\s*TH[IỊ]\s*HÓA\b/i.test(t) && !/câu\s*\d+/i.test(t)) return false;
    if (/^Trang\s*\d+(\s*\/\s*\d+)?\s*$/i.test(t)) return false;
    if (/^[-–—_.\s]+$/.test(t)) return false;
    return true;
  });

  return lines.join("\n");
}

function splitIntoQuestionBlocks(sectionBody: string): string[] {
  // Chèn xuống dòng trước mọi "Câu N:" hoặc "[P1]/[P2]/[P3]" kể cả khi bị dính cuối dòng trước
  const normalized = sectionBody.replace(
    /(^|[\s.;:?!)])((?:\[P[123]\]\s*)?Câu\s*\d+\s*[:.)])/gim,
    "$1\n$2",
  );
  return normalized
    .split(/(?=^(?:\[P[123]\]\s*)?Câu\s*\d+\s*[:.)])/gim)
    .map((b) => b.trim())
    .filter((b) => /^(?:\[P[123]\]\s*)?Câu\s*\d+\s*[:.)]/i.test(b));
}

function extractExplanation(block: string): { body: string; explanation: string } {
  const idx = block.search(/(?:^|\n)\s*(?:Giải thích|Hướng dẫn|HD|Lời giải)\s*:/i);
  if (idx < 0) return { body: block, explanation: "" };
  const body = block.slice(0, idx).trim();
  const explanation = block
    .slice(idx)
    .replace(/^\s*(?:Giải thích|Hướng dẫn|HD|Lời giải)\s*:\s*/i, "")
    .trim();
  return { body, explanation };
}

/**
 * Tách 4 phương án A. B. C. D. tuần tự — hoạt động chuẩn kể cả khi nằm chung 1 dòng!
 */
function parseMcqBlock(block: string, idx: number): ParsedExamQuestionDraft | null {
  const { body, explanation } = extractExplanation(block);

  // Tách dòng "Đáp án: B" nếu có
  let correctAnswer = "";
  const ansMatch = body.match(/(?:^|\n|\s)(?:Đáp án|ĐA|Key)\s*:\s*([A-D])\b/i);
  let mainText = body;
  if (ansMatch) {
    correctAnswer = ansMatch[1].toUpperCase();
    mainText = body.slice(0, ansMatch.index).trim();
  }

  // Tìm vị trí lần lượt của A., B., C., D. (bắt buộc theo thứ tự tăng dần)
  const markers: Array<{ key: string; start: number; contentStart: number }> = [];
  const letters = ["A", "B", "C", "D"];
  let searchFrom = 0;

  for (const letter of letters) {
    const re = new RegExp(`(?:^|[\\s\\n])(\\*?${letter})[.)]\\s+`, "g");
    re.lastIndex = searchFrom;
    let found: RegExpExecArray | null = null;
    while ((found = re.exec(mainText)) !== null) {
      // Đảm bảo vị trí nằm sau tiêu đề "Câu N:"
      if (found.index >= 4) {
        const prefixWhitespace = found[0].length - found[1].length - 2;
        const markerStart = found.index + Math.max(0, prefixWhitespace);
        markers.push({
          key: letter,
          start: found.index,
          contentStart: found.index + found[0].length,
        });
        if (found[1].startsWith("*") && !correctAnswer) {
          correctAnswer = letter;
        }
        searchFrom = found.index + found[0].length;
        void markerStart;
        break;
      }
    }
  }

  if (markers.length < 2) return null;

  const prompt = cleanWhitespace(
    mainText
      .slice(0, markers[0].start)
      .replace(/^\[P1\]\s*/i, "")
      .replace(/^Câu\s*\d+\s*[:.)]\s*/i, ""),
  );

  const mcqOptions: ParsedMcqOption[] = markers.map((m, i) => {
    const end = i < markers.length - 1 ? markers[i + 1].start : mainText.length;
    let optText = cleanWhitespace(mainText.slice(m.contentStart, end));
    if (/\[(ĐÚNG|KEY)\]\s*$/i.test(optText)) {
      if (!correctAnswer) correctAnswer = m.key;
      optText = optText.replace(/\s*\[(ĐÚNG|KEY)\]\s*$/i, "").trim();
    }
    return { key: m.key, text: optText };
  });

  if (!prompt) return null;

  return {
    tempId: `p1-${idx}-${Date.now()}`,
    part: "PART_1_MCQ",
    prompt,
    mcqOptions,
    correctAnswer: ["A", "B", "C", "D"].includes(correctAnswer)
      ? correctAnswer
      : "A",
    explanation,
    points: 0.25,
  };
}

/**
 * Tách 4 mệnh đề Đúng/Sai a) b) c) d) — hoạt động chuẩn kể cả khi a) b) dính cùng 1 dòng!
 */
function parseTrueFalseBlock(
  block: string,
  idx: number,
): ParsedExamQuestionDraft | null {
  const { body, explanation } = extractExplanation(block);
  const letters = ["a", "b", "c", "d"];
  const markers: Array<{ key: string; start: number; contentStart: number }> = [];
  let searchFrom = 0;

  for (const letter of letters) {
    const re = new RegExp(`(?:^|[\\s\\n])${letter}[.)]\\s+`, "g");
    re.lastIndex = searchFrom;
    const found = re.exec(body);
    if (found && found.index >= 4) {
      markers.push({
        key: letter,
        start: found.index,
        contentStart: found.index + found[0].length,
      });
      searchFrom = found.index + found[0].length;
    }
  }

  if (markers.length < 2) return null;

  const prompt = cleanWhitespace(
    body
      .slice(0, markers[0].start)
      .replace(/^\[P2\]\s*/i, "")
      .replace(/^Câu\s*\d+\s*[:.)]\s*/i, ""),
  );

  const tfItems: ParsedTrueFalseItem[] = markers.map((m, i) => {
    const end = i < markers.length - 1 ? markers[i + 1].start : body.length;
    const rawItem = cleanWhitespace(body.slice(m.contentStart, end));
    const isTrue = /\[(Đ|D|TRUE|ĐÚNG)\]\s*$/i.test(rawItem);
    const text = rawItem
      .replace(/\s*\[(Đ|D|S|TRUE|FALSE|ĐÚNG|SAI)\]\s*$/i, "")
      .trim();
    return { key: m.key, text, isTrue };
  });

  if (!prompt) return null;

  return {
    tempId: `p2-${idx}-${Date.now()}`,
    part: "PART_2_TRUE_FALSE",
    prompt,
    tfItems,
    correctAnswer: "",
    explanation,
    points: 1,
  };
}

function parseShortAnswerBlock(
  block: string,
  idx: number,
): ParsedExamQuestionDraft | null {
  const { body, explanation } = extractExplanation(block);
  let correctAnswer = "";
  let mainText = body;

  const ansMatch = body.match(
    /(?:^|\n|\s)(?:Đáp số|Đáp án|Trả lời ngắn)\s*:\s*([^\n]+)/i,
  );
  if (ansMatch) {
    correctAnswer = ansMatch[1].trim();
    mainText = body.slice(0, ansMatch.index).trim();
  }

  const prompt = cleanWhitespace(
    mainText
      .replace(/^\[P3\]\s*/i, "")
      .replace(/^Câu\s*\d+\s*[:.)]\s*/i, ""),
  );
  if (!prompt) return null;

  return {
    tempId: `p3-${idx}-${Date.now()}`,
    part: "PART_3_SHORT_ANSWER",
    prompt,
    correctAnswer,
    explanation,
    points: 0.5,
  };
}

/**
 * Bộ phân tích đề Hóa chuẩn Bộ GD trực tiếp từ Ctrl+C / Ctrl+V file PDF hoặc Word.
 */
export function parseVietnameseExamText(rawText: string): ParsedExamResult {
  const meta = detectExamMetadata(rawText);
  const cleaned = sanitizePdfPaste(rawText);

  // Tìm các mốc "Phần I:", "Phần II:", "Phần III:", "Phần IV:"
  const sectionRegex =
    /(?:^|\n|\s)(Phần\s+(IV|III|II|I|[1-4])\s*[:.])/gi;
  const sectionHits: Array<{ label: string; start: number; bodyStart: number }> =
    [];
  let match: RegExpExecArray | null;
  while ((match = sectionRegex.exec(cleaned)) !== null) {
    sectionHits.push({
      label: match[2].toUpperCase(),
      start: match.index,
      bodyStart: match.index + match[0].length,
    });
  }

  const questions: ParsedExamQuestionDraft[] = [];
  let essaySectionText = "";

  if (sectionHits.length > 0) {
    for (let i = 0; i < sectionHits.length; i++) {
      const sec = sectionHits[i];
      const end =
        i < sectionHits.length - 1 ? sectionHits[i + 1].start : cleaned.length;
      const body = cleaned.slice(sec.bodyStart, end).trim();

      if (sec.label === "IV" || sec.label === "4") {
        essaySectionText = body;
        continue;
      }

      const blocks = splitIntoQuestionBlocks(body);
      if (sec.label === "I" || sec.label === "1") {
        blocks.forEach((b, idx) => {
          const parsed = parseMcqBlock(b, idx);
          if (parsed) questions.push(parsed);
        });
      } else if (sec.label === "II" || sec.label === "2") {
        blocks.forEach((b, idx) => {
          const parsed = parseTrueFalseBlock(b, idx);
          if (parsed) questions.push(parsed);
        });
      } else if (sec.label === "III" || sec.label === "3") {
        blocks.forEach((b, idx) => {
          const parsed = parseShortAnswerBlock(b, idx);
          if (parsed) questions.push(parsed);
        });
      }
    }
  } else {
    // Fallback khi dán lẻ từng câu không có tiêu đề "Phần I / II / III"
    const blocks = splitIntoQuestionBlocks(cleaned);
    blocks.forEach((b, idx) => {
      if (/^\[P2\]/i.test(b) || (/(?:^|\s)a\)\s+/i.test(b) && /(?:^|\s)b\)\s+/i.test(b))) {
        const parsed = parseTrueFalseBlock(b, idx);
        if (parsed) {
          questions.push(parsed);
          return;
        }
      }
      if (/^\[P3\]/i.test(b) || /(?:Đáp số|Trả lời ngắn)\s*:/i.test(b)) {
        const parsed = parseShortAnswerBlock(b, idx);
        if (parsed) {
          questions.push(parsed);
          return;
        }
      }
      const mcq = parseMcqBlock(b, idx);
      if (mcq) {
        questions.push(mcq);
        return;
      }
      const sa = parseShortAnswerBlock(b, idx);
      if (sa) questions.push(sa);
    });
  }

  return {
    ...meta,
    questions,
    essaySectionText,
  };
}

/**
 * Áp nhanh chuỗi Key Phần I (hỗ trợ "1B 2C 3C 4D..." hoặc "B C C D A..." hoặc "BCCDA...")
 */
export function applyPart1AnswerKey(
  questions: ParsedExamQuestionDraft[],
  keyRaw: string,
): ParsedExamQuestionDraft[] {
  const numbered = Array.from(keyRaw.toUpperCase().matchAll(/(\d+)\s*[.:)-]?\s*([A-D])/g));
  const lettersOnly = keyRaw
    .toUpperCase()
    .replace(/[^A-D]/g, "")
    .split("");

  let p1Idx = 0;
  return questions.map((q) => {
    if (q.part !== "PART_1_MCQ") return q;
    p1Idx += 1;
    let ans = q.correctAnswer;
    if (numbered.length > 0) {
      const hit = numbered.find((m) => Number(m[1]) === p1Idx);
      if (hit) ans = hit[2];
    } else if (lettersOnly[p1Idx - 1]) {
      ans = lettersOnly[p1Idx - 1];
    }
    return { ...q, correctAnswer: ans };
  });
}

/**
 * Áp nhanh chuỗi Key Phần II (hỗ trợ "1: SSĐĐ, 2: ĐSSĐ" hoặc "SSĐĐ ĐSSĐ" hoặc "SSDD DSSD")
 */
export function applyPart2AnswerKey(
  questions: ParsedExamQuestionDraft[],
  keyRaw: string,
): ParsedExamQuestionDraft[] {
  const tokens = keyRaw
    .toUpperCase()
    .split(/[,;\n|]+/)
    .map((t) => t.trim())
    .filter(Boolean);

  // Extract sequences of 4 Đ/D/S/T/F characters
  const seqs: Array<{ num?: number; flags: boolean[] }> = [];
  for (const tk of tokens) {
    const numMatch = tk.match(/^(\d+)\s*[:.-]?\s*([ĐDSTF\s-]+)$/i);
    const rawFlags = (numMatch ? numMatch[2] : tk).replace(/[^ĐDSTF]/g, "");
    if (rawFlags.length >= 2) {
      seqs.push({
        num: numMatch ? Number(numMatch[1]) : undefined,
        flags: rawFlags.split("").map((ch) => ch === "Đ" || ch === "D" || ch === "T"),
      });
    }
  }
  if (seqs.length === 0) {
    const flat = keyRaw
      .toUpperCase()
      .split(/\s+/)
      .map((w) => w.replace(/[^ĐDSTF]/g, ""))
      .filter((w) => w.length >= 2);
    for (const f of flat) {
      seqs.push({
        flags: f.split("").map((ch) => ch === "Đ" || ch === "D" || ch === "T"),
      });
    }
  }

  let p2Idx = 0;
  return questions.map((q) => {
    if (q.part !== "PART_2_TRUE_FALSE" || !q.tfItems) return q;
    p2Idx += 1;
    const hit =
      seqs.find((s) => s.num === p2Idx) || seqs[p2Idx - 1];
    if (!hit) return q;
    return {
      ...q,
      tfItems: q.tfItems.map((it, i) => ({
        ...it,
        isTrue: hit.flags[i] !== undefined ? hit.flags[i] : it.isTrue,
      })),
    };
  });
}

/**
 * Áp nhanh chuỗi Key Phần III (hỗ trợ "1: 13 | 2: 7 | 3: 0.78 | 4: 0.74" hoặc mỗi đáp số cách nhau bằng | hoặc ;)
 */
export function applyPart3AnswerKey(
  questions: ParsedExamQuestionDraft[],
  keyRaw: string,
): ParsedExamQuestionDraft[] {
  const parts = keyRaw
    .split(/[|;\n]+/)
    .map((s) => s.trim())
    .filter(Boolean);

  const mapped = parts.map((p) => {
    const m = p.match(/^(\d+)\s*[:.)-]\s*(.+)$/);
    return m
      ? { num: Number(m[1]), val: m[2].trim() }
      : { num: undefined, val: p };
  });

  let p3Idx = 0;
  return questions.map((q) => {
    if (q.part !== "PART_3_SHORT_ANSWER") return q;
    p3Idx += 1;
    const hit = mapped.find((x) => x.num === p3Idx) || mapped[p3Idx - 1];
    if (!hit) return q;
    return { ...q, correctAnswer: hit.val };
  });
}
