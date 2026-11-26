# 2T Chem Class – Nền tảng Học Hóa Online & Quản lý Lớp học (Cô Thu Thảo)

Dự án được tổ chức gọn gàng thành 2 thư mục độc lập **`FE/`** và **`BE/`**, sẵn sàng chạy local hoặc deploy trọn gói lên **VPS Việt Nam** bằng Docker Compose (kết nối cùng tên miền qua `/api/*` để cookie `HttpOnly` tương thích tuyệt đối với iPhone/Safari).

## 1. Cấu trúc thư mục

```text
ThuThaoTeachingOnline/
├── FE/                       # Next.js 15 (App Router + Tailwind CSS v4 + Framer Motion)
│   ├── public/images/        # Ảnh mặc định ban đầu của Cô Thảo & các Poster
│   ├── src/app/              # /, /tai-lieu, /login, /hoc-tap, /hoc-tap/[slug], /admin
│   ├── src/components/       # Giao diện Editorial Storybook + LMS + Admin CMS
│   ├── src/lib/api.ts        # Helper fetch qua proxy /api/* & Device Fingerprint
│   ├── next.config.ts        # Rewrite /api/* -> BACKEND_URL (Same-origin Cookie)
│   └── Dockerfile
├── BE/                       # Node.js + Express + TypeScript + Prisma + PostgreSQL
│   ├── prisma/schema.prisma  # SiteConfig, MediaPoster, User, UserDevice, Course, Chapter, Lesson, ExamDocument...
│   ├── prisma/seed.ts        # Tạo sẵn Admin, Học sinh mẫu, Cấu hình năm học, Khóa học & Kho đề
│   ├── src/routes/           # auth.ts, public.ts, student.ts, admin.ts
│   ├── src/lib/              # auth.ts (JWT HttpOnly + Device Binding + Single Session), bunny.ts, upload.ts
│   ├── uploads/              # Lưu ảnh Poster/Avatar/Banner và file PDF cô Thảo upload theo từng năm
│   └── Dockerfile
└── docker-compose.yml        # Chạy 1 lệnh cho PostgreSQL + BE + FE trên VPS / Local
```

---

## 2. Tính năng nổi bật

1. **Chống share tài khoản 2 lớp (Custom Auth với `jose` JWT `HttpOnly` Cookie + `bcryptjs`):**
   - **Device Binding (Tối đa 2 thiết bị):** Mỗi học sinh chỉ đăng nhập được tối đa 2 máy (vd: 1 điện thoại + 1 laptop). Máy thứ 3 bị chặn ngay kèm hướng dẫn nhắn Zalo Cô Thảo (`0778 666 762`) để Reset.
   - **Single Session:** Đăng nhập ở máy mới sẽ tự động đăng xuất máy cũ ở lần thao tác kế tiếp (`401 SESSION_REPLACED`).
2. **Bảo vệ video bài giảng 1h30–2h (Bunny Stream + Watermark động):**
   - Hỗ trợ **Bunny Stream Embed** có chữ ký Token SHA-256 (chống lấy link video gốc).
   - **Watermark động** hiển thị `Họ tên · SĐT · username` tự dịch chuyển vị trí mỗi 4,2 giây trên khung phát video.
3. **Quản lý hình ảnh & lên lớp hàng năm (`K11 → K12`) ngay trên `/admin` (không cần sửa code):**
   - **Tab `Năm học, Ảnh & Poster`**: Đổi tên năm học (`2026 – 2027` → `2027 – 2028`), tải ảnh đại diện mới của Cô Thảo, tải Banner chính, thêm Poster lịch học/tuyển sinh mới và ẩn/lưu trữ Poster năm cũ chỉ bằng 1 cú bấm.
   - **Tab `Khóa học & Bài giảng`**: Sửa tên khóa, nhãn khóa (`2K9 XPS` → `2K10 XPS`), lịch học mới hoặc tạo khóa học mới kèm chương/bài giảng Bunny Stream + PDF đính kèm.
   - **Tab `Học sinh & Thiết bị`**: Tạo tài khoản nhanh cho học sinh sau khi chốt Zalo, tích chọn mở quyền từng lớp, theo dõi số thiết bị và bấm **Reset thiết bị** khi học sinh đổi máy.
   - **Tab `Kho đề PDF`**: Thêm/sửa/xóa và tải thẳng file `.pdf` đề ôn tập miễn phí.

---

## 3. Chạy dự án ở máy cá nhân (Local Dev)

### Bước 1: Khởi động PostgreSQL bằng Docker
```bash
docker compose up -d postgres
```
*(Nếu dùng DB cloud như Neon/Supabase thì bỏ qua Bước 1 và dán `DATABASE_URL` vào `BE/.env`.)*

### Bước 2: Cài đặt & chạy Backend (`BE/`, cổng `4000`)
```bash
cd BE
copy .env.example .env
npm install
npx prisma db push
npm run db:seed
npm run dev
```

### Bước 3: Cài đặt & chạy Frontend (`FE/`, cổng `3000`)
```bash
cd FE
copy .env.example .env.local
npm install
npm run dev
```

Mở trình duyệt tại `http://localhost:3000`:
- **Tài khoản Quản trị (Cô Thảo):** `cothao_admin` / `admin123` → `/admin`
- **Tài khoản Học sinh mẫu:** `baouyen2k9` / `123456` → `/hoc-tap`

---

## 4. Deploy trọn gói lên VPS Việt Nam bằng Docker

1. Cài Docker & Docker Compose trên VPS (Ubuntu 22.04/24.04).
2. Clone dự án lên VPS, tạo file `.env` cùng cấp `docker-compose.yml` (đổi mật khẩu mạnh cho `POSTGRES_PASSWORD` và `JWT_SECRET` dài ≥ 32 ký tự, thêm `BUNNY_LIBRARY_ID` & `BUNNY_TOKEN_AUTH_KEY` nếu bật ký token Bunny Stream).
3. Khởi chạy toàn bộ hệ thống (PostgreSQL + BE + FE):
   ```bash
   docker compose up -d --build
   ```
4. Khởi tạo bảng & dữ liệu mẫu lần đầu:
   ```bash
   docker compose exec be npx prisma db push
   docker compose exec be npm run db:seed
   ```
5. Trỏ domain (ví dụ `2tchemclass.vn`) về IP VPS và cấu hình Nginx / Caddy Reverse Proxy trỏ cổng `80/443` (SSL Let's Encrypt) vào `http://127.0.0.1:3000`.
   - Ảnh & PDF upload trong `/admin` được lưu bền vững trong Docker volume `be_uploads` (không mất khi rebuild container).
