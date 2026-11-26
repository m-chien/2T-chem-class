import fs from "fs";
import path from "path";
import crypto from "crypto";
import multer from "multer";

export const UPLOADS_DIR = path.resolve(process.cwd(), "uploads");

if (!fs.existsSync(UPLOADS_DIR)) {
  fs.mkdirSync(UPLOADS_DIR, { recursive: true });
}

const ALLOWED_EXTENSIONS = new Set([
  ".jpg",
  ".jpeg",
  ".png",
  ".webp",
  ".pdf",
]);

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => {
    cb(null, UPLOADS_DIR);
  },
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    const safeBase = path
      .basename(file.originalname, ext)
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-zA-Z0-9_-]/g, "-")
      .replace(/-+/g, "-")
      .slice(0, 48)
      .toLowerCase();
    const uniqueSuffix = `${Date.now()}-${crypto.randomBytes(4).toString("hex")}`;
    cb(null, `${safeBase || "file"}-${uniqueSuffix}${ext}`);
  },
});

export const uploadImageOnlyMiddleware = multer({
  storage,
  limits: {
    fileSize: 10 * 1024 * 1024, // Tối đa 10MB cho ảnh chụp bài tập học sinh
  },
  fileFilter: (_req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    if (!new Set([".jpg", ".jpeg", ".png", ".webp"]).has(ext)) {
      cb(
        new Error(
          "Chỉ hỗ trợ ảnh chụp (.jpg, .jpeg, .png, .webp) tối đa 10MB.",
        ),
      );
      return;
    }
    cb(null, true);
  },
});

export const uploadMiddleware = multer({
  storage,
  limits: {
    fileSize: 25 * 1024 * 1024, // Tối đa 25MB (ảnh poster hoặc đề thi PDF)
  },
  fileFilter: (_req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    if (!ALLOWED_EXTENSIONS.has(ext)) {
      cb(
        new Error(
          "Chỉ hỗ trợ tải lên ảnh (.jpg, .jpeg, .png, .webp) hoặc tài liệu (.pdf).",
        ),
      );
      return;
    }
    cb(null, true);
  },
});
