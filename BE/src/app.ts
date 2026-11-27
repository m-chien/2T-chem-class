import "dotenv/config";
import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import helmet from "helmet";
import { UPLOADS_DIR } from "./lib/upload";
import { authRouter } from "./routes/auth";
import { publicRouter } from "./routes/public";
import { studentRouter } from "./routes/student";
import { adminRouter } from "./routes/admin";
import { quizRouter } from "./routes/quiz";
import { paymentsRouter } from "./routes/payments";

export const app = express();

const FRONTEND_ORIGIN = process.env.FRONTEND_ORIGIN || "http://localhost:3000";
const allowedOrigins = FRONTEND_ORIGIN.split(",")
  .map((o) => o.trim())
  .filter(Boolean);

app.set("trust proxy", 1);

app.use(
  helmet({
    crossOriginResourcePolicy: false,
  }),
);

app.use(
  cors({
    origin: (origin, cb) => {
      if (!origin || allowedOrigins.includes("*") || allowedOrigins.includes(origin)) {
        cb(null, true);
        return;
      }
      if (/\.vercel\.app$/i.test(origin)) {
        cb(null, true);
        return;
      }
      cb(null, false);
    },
    credentials: true,
  }),
);

app.use(express.json({ limit: "2mb" }));
app.use(cookieParser());

// Root & Health check
app.get("/", (_req, res) => {
  res.json({
    status: "ok",
    service: "2t-chem-class-be",
    message: "2T Chem Class API Server is running.",
  });
});

app.get("/api/health", (_req, res) => {
  res.json({
    status: "ok",
    service: "2t-chem-class-be",
    runtime: process.env.VERCEL ? "vercel-serverless" : "node-server",
    databaseConfigured: Boolean(process.env.DATABASE_URL),
    storageMode: process.env.BUNNY_STORAGE_ZONE
      ? "bunny-storage"
      : process.env.BLOB_READ_WRITE_TOKEN
        ? "vercel-blob"
        : "local-disk",
  });
});

// Phục vụ file upload cục bộ khi chạy Local / VPS Docker
if (process.env.VERCEL !== "1") {
  app.use(
    "/api/uploads",
    express.static(UPLOADS_DIR, {
      maxAge: "7d",
    }),
  );
}

// API Routes
app.use("/api/auth", authRouter);
app.use("/api/public", publicRouter);
app.use("/api/quizzes", quizRouter);
app.use("/api/payments", paymentsRouter);
app.use("/api/student", studentRouter);
app.use("/api/admin", adminRouter);

// Global error handler (bao gồm lỗi multer kích thước/định dạng file)
app.use(
  (
    err: Error,
    _req: express.Request,
    res: express.Response,
    _next: express.NextFunction,
  ) => {
    console.error("Unhandled API Error:", err.message);
    res.status(400).json({
      message: err.message || "Có lỗi xảy ra trên máy chủ.",
    });
  },
);

export default app;
