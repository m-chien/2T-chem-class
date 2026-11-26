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

const app = express();
const PORT = Number(process.env.PORT || 4000);
const FRONTEND_ORIGIN = process.env.FRONTEND_ORIGIN || "http://localhost:3000";

app.set("trust proxy", 1);

app.use(
  helmet({
    crossOriginResourcePolicy: false,
  }),
);

app.use(
  cors({
    origin: FRONTEND_ORIGIN.split(",").map((o) => o.trim()),
    credentials: true,
  }),
);

app.use(express.json({ limit: "2mb" }));
app.use(cookieParser());

// Health check
app.get("/api/health", (_req, res) => {
  res.json({ status: "ok", service: "2t-chem-class-be" });
});

// Phục vụ file ảnh poster / avatar / đề thi PDF đã upload từ /admin
app.use(
  "/api/uploads",
  express.static(UPLOADS_DIR, {
    maxAge: "7d",
  }),
);

// API Routes
app.use("/api/auth", authRouter);
app.use("/api/public", publicRouter);
app.use("/api/quizzes", quizRouter);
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

app.listen(PORT, () => {
  console.log(`🚀 2T Chem Class BE listening on http://localhost:${PORT}`);
});
