import fs from "fs";
import path from "path";
import crypto from "crypto";
import multer from "multer";

type VercelBlobModule = typeof import("@vercel/blob");
const dynamicImportBlob = new Function(
  "specifier",
  "return import(specifier)",
) as <T>(specifier: string) => Promise<T>;

export const UPLOADS_DIR = path.resolve(process.cwd(), "uploads");

const ALLOWED_EXTENSIONS = new Set([
  ".jpg",
  ".jpeg",
  ".png",
  ".webp",
  ".pdf",
]);

const IMAGE_ONLY_EXTENSIONS = new Set([".jpg", ".jpeg", ".png", ".webp"]);

function buildSafeFilename(originalName: string): string {
  const ext = path.extname(originalName).toLowerCase();
  const safeBase = path
    .basename(originalName, ext)
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-zA-Z0-9_-]/g, "-")
    .replace(/-+/g, "-")
    .slice(0, 48)
    .toLowerCase();
  const uniqueSuffix = `${Date.now()}-${crypto.randomBytes(4).toString("hex")}`;
  return `${safeBase || "file"}-${uniqueSuffix}${ext}`;
}

export const uploadImageOnlyMiddleware = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 10 * 1024 * 1024, // Tối đa 10MB cho ảnh chụp bài tập học sinh
  },
  fileFilter: (_req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    if (!IMAGE_ONLY_EXTENSIONS.has(ext)) {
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
  storage: multer.memoryStorage(),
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

/**
 * Lưu file đã upload theo thứ tự ưu tiên:
 * 1) Bunny Storage (Region Singapore) nếu đã điền BUNNY_STORAGE_*
 * 2) Vercel Blob (Cloud CDN miễn phí trên Vercel) nếu có BLOB_READ_WRITE_TOKEN
 * 3) Ổ đĩa cục bộ BE/uploads/ khi chạy Local Dev hoặc VPS Docker
 */
export async function persistUploadedFile(
  file: Express.Multer.File,
  folder = "media",
): Promise<{
  url: string;
  filename: string;
  originalName: string;
  size: number;
  mimeType: string;
}> {
  const filename = buildSafeFilename(file.originalname);

  // 1) Bunny Storage Singapore
  const bunnyZone = process.env.BUNNY_STORAGE_ZONE?.trim();
  const bunnyKey = process.env.BUNNY_STORAGE_ACCESS_KEY?.trim();
  const bunnyCdn = process.env.BUNNY_CDN_URL?.trim().replace(/\/+$/, "");
  const bunnyHost =
    process.env.BUNNY_STORAGE_HOST?.trim() || "sg.storage.bunnycdn.com";

  if (bunnyZone && bunnyKey && bunnyCdn) {
    const remotePath = `${folder}/${filename}`;
    const putRes = await fetch(
      `https://${bunnyHost}/${encodeURIComponent(bunnyZone)}/${remotePath}`,
      {
        method: "PUT",
        headers: {
          AccessKey: bunnyKey,
          "Content-Type": file.mimetype || "application/octet-stream",
        },
        body: new Uint8Array(file.buffer),
      },
    );

    if (!putRes.ok) {
      const errText = await putRes.text().catch(() => "");
      throw new Error(`Upload Bunny Storage thất bại (${putRes.status}): ${errText}`);
    }

    return {
      url: `${bunnyCdn}/${remotePath}`,
      filename,
      originalName: file.originalname,
      size: file.size,
      mimeType: file.mimetype,
    };
  }

  // 2) Vercel Blob
  if (process.env.BLOB_READ_WRITE_TOKEN) {
    const { put } = await dynamicImportBlob<VercelBlobModule>("@vercel/blob");
    const blob = await put(`2tchem/${folder}/${filename}`, file.buffer, {
      access: "public",
      contentType: file.mimetype || "application/octet-stream",
    });

    return {
      url: blob.url,
      filename,
      originalName: file.originalname,
      size: file.size,
      mimeType: file.mimetype,
    };
  }

  // 3) Local / VPS Disk Storage
  if (process.env.VERCEL === "1") {
    throw new Error(
      "Chưa cấu hình Vercel Blob (BLOB_READ_WRITE_TOKEN) hoặc Bunny Storage trên máy chủ Vercel.",
    );
  }

  if (!fs.existsSync(UPLOADS_DIR)) {
    fs.mkdirSync(UPLOADS_DIR, { recursive: true });
  }
  await fs.promises.writeFile(path.join(UPLOADS_DIR, filename), file.buffer);

  return {
    url: `/api/uploads/${filename}`,
    filename,
    originalName: file.originalname,
    size: file.size,
    mimeType: file.mimetype,
  };
}
