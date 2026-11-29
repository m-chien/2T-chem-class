"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import {
  ArrowDown,
  ArrowUp,
  BookOpen,
  Calendar,
  CalendarClock,
  CheckCircle2,
  ClipboardCheck,
  Copy,
  Download,
  FileHeart,
  FileSpreadsheet,
  FileText,
  GripVertical,
  ImagePlus,
  Inbox,
  MessageSquareMore,
  MonitorSmartphone,
  Pencil,
  Plus,
  QrCode,
  RotateCcw,
  Save,
  Search,
  ShieldCheck,
  Star,
  Ticket,
  Trash2,
  Upload,
  UserPlus,
  Users,
  Video,
  X,
} from "lucide-react";
import {
  DEMO_ACCOUNTS,
  INITIAL_ADMIN_STUDENTS,
  LMS_COURSES,
  type AdminStudentRecord,
  type DemoStudentSession,
  type LmsCourse,
} from "@/data/lms-mock-data";
import {
  BRAND_IMAGES,
  ENCHANTED_SCROLLS,
  POSTER_SHOWCASE,
  type EnchantedScrollExam,
  type GradeFilter,
} from "@/data/storybook-data";
import { PortalHeader } from "@/components/lms/PortalHeader";
import { ApiError, apiFetch, uploadAdminMedia } from "@/lib/api";
import { POPULAR_VN_BANKS } from "@/lib/vietqr";
import {
  AdminLeadsTab,
  AdminParentReportModal,
  AdminQuestionsTab,
  AdminQuizzesTab,
  AdminTuitionModal,
  type AdminLeadItem,
  type AdminLessonQuestionItem,
  type AdminQuizItem,
  type StudentEnrollmentExpiry,
  type StudentParentReportSummary,
} from "@/components/lms/AdminExtraTabs";
import {
  AdminBulkImportStudentsModal,
  AdminBulkParentReportModal,
  AdminFinanceVoucherTab,
  AdminStaffTab,
  type AdminPaymentOrderItem,
  type AdminStaffMember,
  type AdminVoucherItem,
} from "@/components/lms/AdminScaleTabs";

type AdminTab =
  | "students"
  | "courses"
  | "leads"
  | "questions"
  | "quizzes"
  | "finance"
  | "staff"
  | "media"
  | "exams";

interface EnrichedAdminStudent extends AdminStudentRecord {
  email?: string;
  enrollments?: StudentEnrollmentExpiry[];
  parentReports?: StudentParentReportSummary[];
}

interface ApiAdminDevice {
  id: string;
  deviceId: string;
  deviceName?: string | null;
  userAgent?: string | null;
  ipAddress?: string | null;
  lastActiveAt?: string | null;
}

interface ApiAdminStudent {
  id: string;
  username: string;
  email?: string | null;
  fullName: string;
  phone?: string;
  gradeLabel?: string;
  isActive: boolean;
  maxDevices: number;
  note?: string;
  enrolledCourseSlugs: string[];
  enrollments?: StudentEnrollmentExpiry[];
  parentReports?: StudentParentReportSummary[];
  devices: ApiAdminDevice[];
}

interface ApiAdminCourse {
  id: string;
  slug: string;
  title: string;
  grade: Exclude<GradeFilter, "ALL">;
  cohortTag?: string | null;
  schedule?: string | null;
  thumbnailUrl?: string | null;
  description?: string | null;
  price?: number | null;
  chapters: Array<{
    id: string;
    title: string;
    lessons: Array<{
      id: string;
      title: string;
      durationLabel?: string | null;
      durationSec?: number | null;
      bunnyVideoId?: string | null;
      description?: string | null;
      keyFormulas?: string[];
      attachmentUrl?: string | null;
      attachmentName?: string | null;
      isFreePreview?: boolean;
    }>;
  }>;
}

interface ApiAdminExam {
  id: string;
  code: string;
  title: string;
  grade: Exclude<GradeFilter, "ALL">;
  categoryLabel?: string | null;
  questionCount?: number;
  durationMin?: number;
  downloadCount?: number;
  sealSymbol?: string | null;
  description?: string | null;
  pdfUrl?: string | null;
  isFeatured?: boolean;
}

interface AdminTestimonialItem {
  id: string;
  studentName: string;
  cohortLabel: string;
  scoreBadge?: string | null;
  oneWordTag?: string | null;
  content: string;
  isFeatured: boolean;
  isPublished: boolean;
}

interface AdminStudentsCounts {
  all: number;
  expiring: number;
  expired: number;
  locked: number;
  totalDevices: number;
}

const GRADE_LABEL_MAP: Record<Exclude<GradeFilter, "ALL">, string> = {
  GRADE_12: "Hóa 12",
  GRADE_11: "Hóa 11",
  GRADE_10: "Hóa 10",
  KHTN: "KHTN 9",
};

function formatDeviceTime(iso?: string | null): string {
  if (!iso) return "Đã đăng nhập";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "Đã đăng nhập";
  const dd = String(d.getDate()).padStart(2, "0");
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const hh = String(d.getHours()).padStart(2, "0");
  const min = String(d.getMinutes()).padStart(2, "0");
  return `${dd}/${mm} · ${hh}:${min}`;
}

function mapApiStudent(s: ApiAdminStudent): EnrichedAdminStudent {
  return {
    id: s.id,
    username: s.username,
    email: s.email || "",
    fullName: s.fullName,
    phone: s.phone || "",
    gradeLabel: s.gradeLabel || "Học viên 2T Chem",
    isActive: s.isActive,
    maxDevices: s.maxDevices,
    enrolledCourseSlugs: s.enrolledCourseSlugs || [],
    enrollments: s.enrollments || [],
    parentReports: s.parentReports || [],
    note: s.note || "",
    devices: (s.devices || []).map((d) => ({
      id: d.id,
      deviceId: d.deviceId,
      deviceName: d.deviceName || "Trình duyệt học viên",
      browserInfo: d.userAgent || "",
      ipAddress: d.ipAddress || "IP ẩn",
      lastActive: formatDeviceTime(d.lastActiveAt),
      isCurrentSession: true,
    })),
  };
}

function mapApiCourse(c: ApiAdminCourse): LmsCourse {
  const fallback = LMS_COURSES.find((m) => m.slug === c.slug);
  return {
    id: c.id,
    slug: c.slug,
    title: c.title,
    gradeTag: GRADE_LABEL_MAP[c.grade] || "Hóa học",
    cohortTag: c.cohortTag || fallback?.cohortTag || "2T Chem",
    teacherName: "Cô Huỳnh Thị Thu Thảo",
    schedule: c.schedule || fallback?.schedule || "",
    thumbnailSrc:
      c.thumbnailUrl || fallback?.thumbnailSrc || BRAND_IMAGES.schedulePoster,
    description: c.description || fallback?.description || "",
    price: c.price ?? 500000,
    chapters: (c.chapters || []).map((ch) => ({
      id: ch.id,
      title: ch.title,
      lessons: (ch.lessons || []).map((ls) => ({
        id: ls.id,
        title: ls.title,
        durationLabel: ls.durationLabel || "40:00",
        durationSec: ls.durationSec || 2400,
        bunnyVideoId: ls.bunnyVideoId || "",
        summary: ls.description || "",
        keyFormulas: Array.isArray(ls.keyFormulas) ? ls.keyFormulas : [],
        attachmentUrl: ls.attachmentUrl ?? null,
        attachmentName: ls.attachmentName || undefined,
        isFreePreview: Boolean(ls.isFreePreview),
      })),
    })),
  };
}

function mapApiExam(ex: ApiAdminExam, academicYear: string): EnchantedScrollExam {
  return {
    id: ex.id,
    code: ex.code,
    title: ex.title,
    shortSpineLabel: ex.code,
    grade: ex.grade,
    gradeLabel: GRADE_LABEL_MAP[ex.grade] || "Hóa học",
    categoryLabel: ex.categoryLabel || "Ôn tập",
    questionCount: ex.questionCount || 28,
    durationMin: ex.durationMin || 50,
    bookmarkTone: "rose",
    sealSymbol: ex.sealSymbol || "H₂O",
    updatedLabel: academicYear,
    description:
      ex.description || "Đề ôn tập PDF kèm đáp án chi tiết do Cô Thảo biên soạn.",
    isFeatured: Boolean(ex.isFeatured),
    pdfUrl: ex.pdfUrl,
    downloadCount: ex.downloadCount ?? 0,
  };
}

interface SiteMediaConfig {
  academicYear: string;
  teacherAvatarUrl: string;
  mainBannerUrl: string;
  hotlineDisplay: string;
  address: string;
  bankBin?: string;
  bankName?: string;
  bankAccountNo?: string;
  bankAccountName?: string;
  tuitionNote?: string;
}

interface AdminPosterItem {
  id: string;
  title: string;
  subtitle: string;
  badge: string;
  academicYear: string;
  imageUrl: string;
  layoutType: "LANDSCAPE" | "PORTRAIT" | "WIDE";
  isPublished: boolean;
}

export function AdminDashboardClient() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<AdminTab>("students");
  const [backendConnected, setBackendConnected] = useState(false);
  const [checkingAuth, setCheckingAuth] = useState(true);
  const [staffSession, setStaffSession] = useState<DemoStudentSession>(
    DEMO_ACCOUNTS.cothao_admin.session,
  );
  const isMainAdmin = staffSession.role === "ADMIN";

  const [students, setStudents] = useState<EnrichedAdminStudent[]>(
    INITIAL_ADMIN_STUDENTS,
  );
  const [courses, setCourses] = useState<LmsCourse[]>(LMS_COURSES);
  const [exams, setExams] = useState<EnchantedScrollExam[]>(ENCHANTED_SCROLLS);
  const [leads, setLeads] = useState<AdminLeadItem[]>([]);
  const [questions, setQuestions] = useState<AdminLessonQuestionItem[]>([]);
  const [quizzes, setQuizzes] = useState<AdminQuizItem[]>([]);
  const [orders, setOrders] = useState<AdminPaymentOrderItem[]>([]);
  const [vouchers, setVouchers] = useState<AdminVoucherItem[]>([]);
  const [webhookConfigured, setWebhookConfigured] = useState(false);
  const [staffMembers, setStaffMembers] = useState<AdminStaffMember[]>([]);
  const [testimonials, setTestimonials] = useState<AdminTestimonialItem[]>([]);
  const [newTestiName, setNewTestiName] = useState("");
  const [newTestiCohort, setNewTestiCohort] = useState("2K9 · THPT Phan Châu Trinh");
  const [newTestiScore, setNewTestiScore] = useState("9.5 Hóa");
  const [newTestiTag, setNewTestiTag] = useState("Dễ hiểu");
  const [newTestiContent, setNewTestiContent] = useState("");

  // Server-side Student Pagination & KPI Counts (Supports 1,000+ students!)
  const [studentCounts, setStudentCounts] = useState<AdminStudentsCounts | null>(
    null,
  );
  const [studentTotalFiltered, setStudentTotalFiltered] = useState<number>(
    INITIAL_ADMIN_STUDENTS.length,
  );
  const [studentServerPages, setStudentServerPages] = useState<number>(1);
  const [loadingStudents, setLoadingStudents] = useState<boolean>(false);

  // Student Modals (Parent Report, Bulk Report, Tuition Expiry, Bulk Import)
  const [reportStudentId, setReportStudentId] = useState<string | null>(null);
  const [bulkReportOpen, setBulkReportOpen] = useState(false);
  const [tuitionStudentId, setTuitionStudentId] = useState<string | null>(null);
  const [bulkImportStudentsOpen, setBulkImportStudentsOpen] = useState(false);

  // Drag-and-Drop Reorder state for Chapters & Lessons
  const [dragChapterId, setDragChapterId] = useState<string | null>(null);
  const [dragLesson, setDragLesson] = useState<{
    chapterId: string;
    lessonId: string;
  } | null>(null);
  const [studentFilter, setStudentFilter] = useState<
    "all" | "expiring" | "expired" | "locked"
  >("all");
  const [studentPage, setStudentPage] = useState(1);

  // Dynamic Yearly Site Config & Posters (Thay ảnh & năm học K11 -> K12 mỗi năm!)
  const [siteConfig, setSiteConfig] = useState<SiteMediaConfig>({
    academicYear: "2026 – 2027",
    teacherAvatarUrl: BRAND_IMAGES.teacherAvatar,
    mainBannerUrl: BRAND_IMAGES.mainBanner,
    hotlineDisplay: "0778 666 762",
    address: "391/40 Trần Cao Vân, Thanh Khê, Đà Nẵng",
    bankBin: "970422",
    bankName: "MB Bank",
    bankAccountNo: "",
    bankAccountName: "HUYNH THI THU THAO",
    tuitionNote: "HP 2TChem",
  });
  const [posters, setPosters] = useState<AdminPosterItem[]>(() =>
    POSTER_SHOWCASE.map((p, idx) => ({
      id: p.id,
      title: p.title,
      subtitle: p.subtitle,
      badge: p.badge,
      academicYear: "2026 – 2027",
      imageUrl: p.imageSrc,
      layoutType: idx === 0 ? "LANDSCAPE" : "PORTRAIT",
      isPublished: true,
    })),
  );

  // New Poster form
  const [newPosterTitle, setNewPosterTitle] = useState("");
  const [newPosterSubtitle, setNewPosterSubtitle] = useState("");
  const [newPosterBadge, setNewPosterBadge] = useState("Lịch học 2027–2028");
  const [newPosterLayout, setNewPosterLayout] = useState<
    "LANDSCAPE" | "PORTRAIT"
  >("LANDSCAPE");
  const [newPosterImageUrl, setNewPosterImageUrl] = useState("");
  const [uploadingField, setUploadingField] = useState<string | null>(null);

  const [studentQuery, setStudentQuery] = useState("");
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  // Create Student Modal State
  const [createStudentOpen, setCreateStudentOpen] = useState(false);
  const [newFullName, setNewFullName] = useState("");
  const [newUsername, setNewUsername] = useState("");
  const [newPhone, setNewPhone] = useState("");
  const [newGrade, setNewGrade] = useState("Lớp 12 · 2K9");
  const [newSelectedSlugs, setNewSelectedSlugs] = useState<string[]>([
    "2k9-xps-hoa-thpt",
  ]);
  const [lastCreatedCredentials, setLastCreatedCredentials] = useState<{
    fullName: string;
    username: string;
    password: string;
  } | null>(null);

  // Course / Lesson Tab State + Yearly Cohort Editor
  const [selectedCourseId, setSelectedCourseId] = useState<string>(
    LMS_COURSES[0].id,
  );
  const [courseTitleEdit, setCourseTitleEdit] = useState(LMS_COURSES[0].title);
  const [courseCohortEdit, setCourseCohortEdit] = useState(
    LMS_COURSES[0].cohortTag,
  );
  const [courseScheduleEdit, setCourseScheduleEdit] = useState(
    LMS_COURSES[0].schedule,
  );
  const [coursePriceEdit, setCoursePriceEdit] = useState<string>("500000");

  const [lessonTitle, setLessonTitle] = useState("");
  const [lessonChapterId, setLessonChapterId] = useState(
    LMS_COURSES[0].chapters[0].id,
  );
  const [lessonBunnyId, setLessonBunnyId] = useState("");
  const [lessonDuration, setLessonDuration] = useState("40:00");
  const [lessonDescription, setLessonDescription] = useState("");
  const [lessonKeyFormulas, setLessonKeyFormulas] = useState("");
  const [lessonIsFreePreview, setLessonIsFreePreview] = useState(false);
  const [lessonPdfName, setLessonPdfName] = useState("");
  const [lessonPdfUrl, setLessonPdfUrl] = useState("");

  // Edit Lesson Modal state
  const [editingLesson, setEditingLesson] = useState<{
    chapterId: string;
    id: string;
    title: string;
    bunnyVideoId: string;
    durationLabel: string;
    description: string;
    keyFormulasText: string;
    attachmentUrl: string;
    attachmentName: string;
    isFreePreview: boolean;
  } | null>(null);

  // New Course & New Chapter state (Full CRUD in Tab 2)
  const [showNewCourseForm, setShowNewCourseForm] = useState(false);
  const [newCourseTitle, setNewCourseTitle] = useState("");
  const [newCourseGrade, setNewCourseGrade] =
    useState<Exclude<GradeFilter, "ALL">>("GRADE_12");
  const [newCourseCohort, setNewCourseCohort] = useState("2K10 XPS");
  const [newCourseSchedule, setNewCourseSchedule] = useState("");
  const [newCoursePrice, setNewCoursePrice] = useState("500000");
  const [newChapterTitle, setNewChapterTitle] = useState("");

  // Exam Tab State
  const [examTitle, setExamTitle] = useState("");
  const [examGrade, setExamGrade] =
    useState<Exclude<GradeFilter, "ALL">>("GRADE_11");
  const [examCategory, setExamCategory] = useState("Giữa kì I");
  const [examPdfUrl, setExamPdfUrl] = useState("");
  const [examPdfName, setExamPdfName] = useState("");

  function showToast(msg: string) {
    setToastMsg(msg);
    window.setTimeout(() => setToastMsg(null), 3500);
  }

  const STUDENTS_PER_PAGE = 15;

  async function reloadStudents(opts?: {
    page?: number;
    q?: string;
    filter?: "all" | "expiring" | "expired" | "locked";
  }) {
    const p = opts?.page ?? studentPage;
    const q = opts?.q ?? studentQuery;
    const f = opts?.filter ?? studentFilter;
    setLoadingStudents(true);
    try {
      const params = new URLSearchParams();
      params.set("page", String(p));
      params.set("limit", String(STUDENTS_PER_PAGE));
      if (q.trim()) params.set("q", q.trim());
      if (f && f !== "all") params.set("filter", f);

      const studentsRes = await apiFetch<{
        students: ApiAdminStudent[];
        counts?: AdminStudentsCounts;
        pagination?: { total: number; totalPages: number };
      }>(`/api/admin/students?${params.toString()}`);

      if (Array.isArray(studentsRes.students)) {
        setStudents(studentsRes.students.map(mapApiStudent));
      }
      if (studentsRes.counts) setStudentCounts(studentsRes.counts);
      if (studentsRes.pagination) {
        setStudentTotalFiltered(studentsRes.pagination.total);
        setStudentServerPages(studentsRes.pagination.totalPages);
      }
    } catch {
      // ignore
    } finally {
      setLoadingStudents(false);
    }
  }

  // Hydrate from real BE if connected & authenticated as ADMIN or TEACHER_ASSISTANT
  useEffect(() => {
    let active = true;
    async function hydrateFromBackend() {
      try {
        const meRes = await apiFetch<{ user: DemoStudentSession }>(
          "/api/auth/me",
        );
        if (!active) return;
        const userRole = meRes.user?.role;
        if (userRole !== "ADMIN" && userRole !== "TEACHER_ASSISTANT") {
          router.replace("/login?reason=admin_required");
          return;
        }
        setStaffSession(meRes.user);
        const adminOnly = userRole === "ADMIN";

        const [
          studentsRes,
          coursesRes,
          examsRes,
          leadsRes,
          questionsRes,
          quizzesRes,
          mediaRes,
          ordersRes,
          vouchersRes,
          staffRes,
          testimonialsRes,
        ] = await Promise.all([
          apiFetch<{
            students: ApiAdminStudent[];
            counts?: AdminStudentsCounts;
            pagination?: { total: number; totalPages: number };
          }>(`/api/admin/students?page=1&limit=${STUDENTS_PER_PAGE}`),
          apiFetch<{ courses: ApiAdminCourse[] }>("/api/admin/courses"),
          apiFetch<{ exams: ApiAdminExam[] }>("/api/admin/exams"),
          apiFetch<{ leads: AdminLeadItem[] }>("/api/admin/leads"),
          apiFetch<{ questions: AdminLessonQuestionItem[] }>(
            "/api/admin/questions",
          ),
          apiFetch<{ quizzes: AdminQuizItem[] }>("/api/admin/quizzes"),
          adminOnly
            ? apiFetch<{
                siteConfig: SiteMediaConfig;
                posters: AdminPosterItem[];
              }>("/api/admin/site-media")
            : Promise.resolve(null),
          adminOnly
            ? apiFetch<{
                orders: AdminPaymentOrderItem[];
                webhookConfigured: boolean;
              }>("/api/admin/orders")
            : Promise.resolve(null),
          adminOnly
            ? apiFetch<{ vouchers: AdminVoucherItem[] }>("/api/admin/vouchers")
            : Promise.resolve(null),
          adminOnly
            ? apiFetch<{ staff: AdminStaffMember[] }>("/api/admin/staff")
            : Promise.resolve(null),
          adminOnly
            ? apiFetch<{ testimonials: AdminTestimonialItem[] }>(
                "/api/admin/testimonials",
              )
            : Promise.resolve(null),
        ]);
        if (!active) return;

        setBackendConnected(true);

        if (Array.isArray(studentsRes.students)) {
          setStudents(studentsRes.students.map(mapApiStudent));
        }
        if (studentsRes.counts) setStudentCounts(studentsRes.counts);
        if (studentsRes.pagination) {
          setStudentTotalFiltered(studentsRes.pagination.total);
          setStudentServerPages(studentsRes.pagination.totalPages);
        }

        const liveYear = mediaRes?.siteConfig?.academicYear || "2026 – 2027";
        if (mediaRes?.siteConfig) {
          setSiteConfig((prev) => ({ ...prev, ...mediaRes.siteConfig }));
        }
        if (mediaRes && Array.isArray(mediaRes.posters)) {
          setPosters(mediaRes.posters);
        }
        if (ordersRes) {
          if (Array.isArray(ordersRes.orders)) setOrders(ordersRes.orders);
          setWebhookConfigured(Boolean(ordersRes.webhookConfigured));
        }
        if (vouchersRes && Array.isArray(vouchersRes.vouchers)) {
          setVouchers(vouchersRes.vouchers);
        }
        if (staffRes && Array.isArray(staffRes.staff)) {
          setStaffMembers(staffRes.staff);
        }
        if (testimonialsRes && Array.isArray(testimonialsRes.testimonials)) {
          setTestimonials(testimonialsRes.testimonials);
        }

        if (Array.isArray(coursesRes.courses) && coursesRes.courses.length > 0) {
          const mappedCourses = coursesRes.courses.map(mapApiCourse);
          setCourses(mappedCourses);
          const first = mappedCourses[0];
          setSelectedCourseId(first.id);
          setCourseTitleEdit(first.title);
          setCourseCohortEdit(first.cohortTag);
          setCourseScheduleEdit(first.schedule);
          setCoursePriceEdit(String(first.price ?? 500000));
          if (first.chapters[0]) {
            setLessonChapterId(first.chapters[0].id);
          }
        }

        if (Array.isArray(examsRes.exams)) {
          setExams(examsRes.exams.map((ex) => mapApiExam(ex, liveYear)));
        }
        if (Array.isArray(leadsRes.leads)) {
          setLeads(leadsRes.leads);
        }
        if (Array.isArray(questionsRes.questions)) {
          setQuestions(questionsRes.questions);
        }
        if (Array.isArray(quizzesRes.quizzes)) {
          setQuizzes(quizzesRes.quizzes);
        }

        setCheckingAuth(false);
      } catch (err) {
        if (!active) return;
        // Nếu BE đang chạy và trả 401/403 -> BẮT BUỘC đăng nhập tài khoản Admin/Trợ giảng
        if (err instanceof ApiError && (err.status === 401 || err.status === 403)) {
          router.replace("/login?reason=admin_required");
          return;
        }
        // Chỉ fallback sang chế độ UI Demo khi BE thực sự đang tắt (network / 502 / 503)
        setCheckingAuth(false);
      }
    }
    void hydrateFromBackend();
    return () => {
      active = false;
    };
  }, [router]);

  // Server-side Student Search, Filter & Pagination (supports 1,000+ students cleanly)
  useEffect(() => {
    if (!backendConnected) return;
    const timer = window.setTimeout(() => {
      void reloadStudents({
        page: studentPage,
        q: studentQuery,
        filter: studentFilter,
      });
    }, 220);
    return () => window.clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [backendConnected, studentPage, studentFilter, studentQuery]);

  // Reusable File Uploader (Uploads to BE /api/admin/upload, falls back to local object URL in UI Preview)
  async function handleFileUpload(
    file: File | undefined,
    fieldKey: string,
    onSuccess: (url: string, originalName: string) => void,
  ) {
    if (!file) return;
    setUploadingField(fieldKey);
    try {
      const uploaded = await uploadAdminMedia(file);
      onSuccess(uploaded.url, uploaded.originalName);
      showToast(`Đã tải lên máy chủ: ${uploaded.originalName}`);
    } catch {
      const previewUrl = URL.createObjectURL(file);
      onSuccess(previewUrl, file.name);
      showToast(
        `Đã chọn ảnh xem trước "${file.name}" (chạy BE để lưu vĩnh viễn vào /uploads).`,
      );
    } finally {
      setUploadingField(null);
    }
  }

  // --- Site Config & Yearly Posters Actions ---
  async function handleSaveSiteConfig(e: React.FormEvent) {
    e.preventDefault();
    try {
      if (backendConnected) {
        await apiFetch("/api/admin/site-config", {
          method: "PATCH",
          body: JSON.stringify(siteConfig),
        });
      }
      showToast(
        `Đã lưu cấu hình năm học ${siteConfig.academicYear}, ảnh đại diện & banner chính!`,
      );
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Lỗi lưu cấu hình.");
    }
  }

  async function handleAddPoster(e: React.FormEvent) {
    e.preventDefault();
    if (!newPosterTitle.trim() || !newPosterImageUrl.trim()) {
      showToast("Vui lòng chọn ảnh poster và nhập tiêu đề.");
      return;
    }

    const draft: AdminPosterItem = {
      id: `poster-${Date.now()}`,
      title: newPosterTitle.trim(),
      subtitle:
        newPosterSubtitle.trim() ||
        `Thông tin tuyển sinh & lịch học năm ${siteConfig.academicYear}`,
      badge: newPosterBadge.trim() || siteConfig.academicYear,
      academicYear: siteConfig.academicYear,
      imageUrl: newPosterImageUrl.trim(),
      layoutType: newPosterLayout,
      isPublished: true,
    };

    if (backendConnected) {
      try {
        const res = await apiFetch<{ poster: AdminPosterItem }>(
          "/api/admin/posters",
          { method: "POST", body: JSON.stringify(draft) },
        );
        setPosters((prev) => [res.poster, ...prev]);
      } catch (err) {
        showToast(err instanceof Error ? err.message : "Lỗi tạo poster.");
        return;
      }
    } else {
      setPosters((prev) => [draft, ...prev]);
    }

    setNewPosterTitle("");
    setNewPosterSubtitle("");
    setNewPosterImageUrl("");
    showToast("Đã đăng poster mới cho năm học hiện tại!");
  }

  async function handleTogglePosterPublish(poster: AdminPosterItem) {
    const nextVal = !poster.isPublished;
    setPosters((prev) =>
      prev.map((p) => (p.id === poster.id ? { ...p, isPublished: nextVal } : p)),
    );
    if (backendConnected) {
      await apiFetch(`/api/admin/posters/${poster.id}`, {
        method: "PATCH",
        body: JSON.stringify({ isPublished: nextVal }),
      }).catch(() => null);
    }
    showToast(
      nextVal
        ? `Đã hiển thị lại poster "${poster.title}" trên Trang chủ.`
        : `Đã lưu trữ (ẩn) poster cũ "${poster.title}".`,
    );
  }

  async function handleDeletePoster(id: string) {
    setPosters((prev) => prev.filter((p) => p.id !== id));
    if (backendConnected) {
      await apiFetch(`/api/admin/posters/${id}`, { method: "DELETE" }).catch(
        () => null,
      );
    }
    showToast("Đã xóa poster khỏi bảng tin.");
  }

  // --- Testimonials CRUD (Cảm nhận học viên Trang chủ) ---
  async function handleAddTestimonial(e: React.FormEvent) {
    e.preventDefault();
    if (!newTestiName.trim() || !newTestiContent.trim()) return;
    if (backendConnected) {
      try {
        const res = await apiFetch<{ testimonial: AdminTestimonialItem }>(
          "/api/admin/testimonials",
          {
            method: "POST",
            body: JSON.stringify({
              studentName: newTestiName.trim(),
              cohortLabel: newTestiCohort.trim() || "Học viên 2T Chem",
              scoreBadge: newTestiScore.trim() || undefined,
              oneWordTag: newTestiTag.trim() || undefined,
              content: newTestiContent.trim(),
              isFeatured: true,
              isPublished: true,
            }),
          },
        );
        setTestimonials((prev) => [res.testimonial, ...prev]);
      } catch (err) {
        showToast(err instanceof Error ? err.message : "Lỗi thêm cảm nhận.");
        return;
      }
    } else {
      setTestimonials((prev) => [
        {
          id: `testi-${Date.now()}`,
          studentName: newTestiName.trim(),
          cohortLabel: newTestiCohort.trim() || "Học viên 2T Chem",
          scoreBadge: newTestiScore.trim() || null,
          oneWordTag: newTestiTag.trim() || null,
          content: newTestiContent.trim(),
          isFeatured: true,
          isPublished: true,
        },
        ...prev,
      ]);
    }
    setNewTestiName("");
    setNewTestiContent("");
    showToast("Đã thêm cảm nhận học viên lên Trang chủ!");
  }

  async function handleToggleTestimonialPublish(item: AdminTestimonialItem) {
    const nextVal = !item.isPublished;
    setTestimonials((prev) =>
      prev.map((t) => (t.id === item.id ? { ...t, isPublished: nextVal } : t)),
    );
    if (backendConnected) {
      await apiFetch(`/api/admin/testimonials/${item.id}`, {
        method: "PATCH",
        body: JSON.stringify({ isPublished: nextVal }),
      }).catch(() => null);
    }
    showToast(
      nextVal ? "Đã hiện cảm nhận trên Trang chủ." : "Đã ẩn cảm nhận này.",
    );
  }

  async function handleDeleteTestimonial(id: string) {
    setTestimonials((prev) => prev.filter((t) => t.id !== id));
    if (backendConnected) {
      await apiFetch(`/api/admin/testimonials/${id}`, {
        method: "DELETE",
      }).catch(() => null);
    }
    showToast("Đã xóa cảm nhận học viên.");
  }

  // --- Student Actions ---
  async function handleResetDevices(studentId: string, fullName: string) {
    if (backendConnected) {
      try {
        await apiFetch(`/api/admin/students/${studentId}/reset-devices`, {
          method: "POST",
        });
      } catch (err) {
        if (err instanceof ApiError && (err.status === 401 || err.status === 403)) {
          router.replace("/login?reason=admin_required");
          return;
        }
        showToast(
          err instanceof Error
            ? `Lỗi reset thiết bị: ${err.message}`
            : "Không thể reset thiết bị lúc này.",
        );
        return;
      }
    }
    setStudents((prev) =>
      prev.map((s) => (s.id === studentId ? { ...s, devices: [] } : s)),
    );
    showToast(
      `Đã reset toàn bộ thiết bị cho ${fullName} (0/2). Học sinh có thể đăng nhập máy mới!`,
    );
  }

  async function handleToggleCourseAccess(studentId: string, slug: string) {
    const target = students.find((s) => s.id === studentId);
    if (!target) return;
    const has = target.enrolledCourseSlugs.includes(slug);
    const nextSlugs = has
      ? target.enrolledCourseSlugs.filter((x) => x !== slug)
      : [...target.enrolledCourseSlugs, slug];

    if (backendConnected) {
      try {
        await apiFetch(`/api/admin/students/${studentId}`, {
          method: "PATCH",
          body: JSON.stringify({ enrolledCourseSlugs: nextSlugs }),
        });
      } catch (err) {
        if (err instanceof ApiError && (err.status === 401 || err.status === 403)) {
          router.replace("/login?reason=admin_required");
          return;
        }
        showToast(
          err instanceof Error ? err.message : "Lỗi cập nhật quyền khóa học.",
        );
        return;
      }
    }
    setStudents((prev) =>
      prev.map((s) =>
        s.id === studentId ? { ...s, enrolledCourseSlugs: nextSlugs } : s,
      ),
    );
    showToast("Đã cập nhật quyền khóa học cho học sinh.");
  }

  async function handleToggleActive(studentId: string) {
    const target = students.find((s) => s.id === studentId);
    if (!target) return;
    const nextActive = !target.isActive;
    if (backendConnected) {
      try {
        await apiFetch(`/api/admin/students/${studentId}`, {
          method: "PATCH",
          body: JSON.stringify({ isActive: nextActive }),
        });
      } catch (err) {
        if (err instanceof ApiError && (err.status === 401 || err.status === 403)) {
          router.replace("/login?reason=admin_required");
          return;
        }
        showToast(
          err instanceof Error ? err.message : "Lỗi cập nhật trạng thái tài khoản.",
        );
        return;
      }
    }
    setStudents((prev) =>
      prev.map((s) =>
        s.id === studentId ? { ...s, isActive: nextActive } : s,
      ),
    );
    showToast(
      nextActive
        ? `Đã mở khóa tài khoản ${target.fullName}.`
        : `Đã tạm khóa tài khoản ${target.fullName}.`,
    );
  }

  async function handleDeleteStudent(studentId: string, fullName: string) {
    if (backendConnected) {
      try {
        await apiFetch(`/api/admin/students/${studentId}`, {
          method: "DELETE",
        });
      } catch (err) {
        if (err instanceof ApiError && (err.status === 401 || err.status === 403)) {
          router.replace("/login?reason=admin_required");
          return;
        }
        showToast(err instanceof Error ? err.message : "Lỗi xóa học sinh.");
        return;
      }
    }
    setStudents((prev) => prev.filter((s) => s.id !== studentId));
    showToast(`Đã xóa tài khoản học sinh ${fullName}.`);
  }

  async function handleCreateStudent(e: React.FormEvent) {
    e.preventDefault();
    if (!newFullName.trim() || !newUsername.trim()) return;
    const cleanUsername = newUsername.trim().toLowerCase().replace(/\s+/g, "");

    if (backendConnected) {
      try {
        const res = await apiFetch<{
          student: ApiAdminStudent;
          generatedPassword: string;
        }>("/api/admin/students", {
          method: "POST",
          body: JSON.stringify({
            fullName: newFullName.trim(),
            username: cleanUsername,
            phone: newPhone.trim(),
            gradeLabel: newGrade,
            enrolledCourseSlugs: newSelectedSlugs,
          }),
        });
        const mapped = mapApiStudent(res.student);
        setStudents((prev) => [mapped, ...prev]);
        setLastCreatedCredentials({
          fullName: mapped.fullName,
          username: mapped.username,
          password: res.generatedPassword,
        });
      } catch (err) {
        showToast(err instanceof Error ? err.message : "Lỗi tạo học sinh.");
        return;
      }
    } else {
      const generatedPassword = `2t${Math.floor(100000 + Math.random() * 900000)}`;
      const record: AdminStudentRecord = {
        id: `stu-${Date.now()}`,
        username: cleanUsername,
        fullName: newFullName.trim(),
        phone: newPhone.trim() || "Chưa cập nhật",
        gradeLabel: newGrade,
        isActive: true,
        maxDevices: 2,
        enrolledCourseSlugs: newSelectedSlugs,
        devices: [],
        note: "Tạo mới từ trang Quản trị",
      };
      setStudents((prev) => [record, ...prev]);
      setLastCreatedCredentials({
        fullName: record.fullName,
        username: record.username,
        password: generatedPassword,
      });
    }

    setNewFullName("");
    setNewUsername("");
    setNewPhone("");
    setCreateStudentOpen(false);
    showToast(`Đã tạo tài khoản ${cleanUsername}!`);
  }

  // --- Course & Lesson Actions ---
  const activeCourse =
    courses.find((c) => c.id === selectedCourseId) ?? courses[0];

  function handleSelectCourse(courseId: string) {
    setSelectedCourseId(courseId);
    const found = courses.find((c) => c.id === courseId);
    if (found) {
      setCourseTitleEdit(found.title);
      setCourseCohortEdit(found.cohortTag);
      setCourseScheduleEdit(found.schedule);
      setCoursePriceEdit(String(found.price ?? 500000));
      if (found.chapters[0]) setLessonChapterId(found.chapters[0].id);
    }
  }

  async function handleSaveCourseYearMeta(e: React.FormEvent) {
    e.preventDefault();
    const numericPrice = Math.max(0, Number(coursePriceEdit.replace(/\D/g, "")) || 500000);
    if (backendConnected) {
      try {
        await apiFetch(`/api/admin/courses/${activeCourse.id}`, {
          method: "PATCH",
          body: JSON.stringify({
            title: courseTitleEdit.trim(),
            cohortTag: courseCohortEdit.trim(),
            schedule: courseScheduleEdit.trim(),
            price: numericPrice,
            academicYear: siteConfig.academicYear,
          }),
        });
      } catch (err) {
        showToast(
          err instanceof Error ? err.message : "Lỗi cập nhật thông tin khóa học.",
        );
        return;
      }
    }
    setCourses((prev) =>
      prev.map((c) =>
        c.id === activeCourse.id
          ? {
              ...c,
              title: courseTitleEdit.trim() || c.title,
              cohortTag: courseCohortEdit.trim() || c.cohortTag,
              schedule: courseScheduleEdit.trim() || c.schedule,
              price: numericPrice,
            }
          : c,
      ),
    );
    showToast("Đã cập nhật tên khóa, học phí VietQR & lịch học mới!");
  }

  async function handleDeleteCourse(courseId: string, title: string) {
    if (!window.confirm(`Xóa vĩnh viễn khóa học "${title}" cùng toàn bộ chương/bài giảng?`)) {
      return;
    }
    if (backendConnected) {
      try {
        await apiFetch(`/api/admin/courses/${courseId}`, { method: "DELETE" });
      } catch (err) {
        showToast(err instanceof Error ? err.message : "Lỗi xóa khóa học.");
        return;
      }
    }
    const nextCourses = courses.filter((c) => c.id !== courseId);
    setCourses(nextCourses);
    if (nextCourses[0]) handleSelectCourse(nextCourses[0].id);
    showToast(`Đã xóa khóa học "${title}".`);
  }

  async function handleCreateCourse(e: React.FormEvent) {
    e.preventDefault();
    if (!newCourseTitle.trim()) return;
    const numericPrice = Math.max(0, Number(newCoursePrice.replace(/\D/g, "")) || 500000);

    if (backendConnected) {
      try {
        const res = await apiFetch<{ course: ApiAdminCourse }>(
          "/api/admin/courses",
          {
            method: "POST",
            body: JSON.stringify({
              title: newCourseTitle.trim(),
              grade: newCourseGrade,
              cohortTag: newCourseCohort.trim() || "Khóa mới",
              academicYear: siteConfig.academicYear,
              schedule: newCourseSchedule.trim() || undefined,
              price: numericPrice,
            }),
          },
        );
        const mapped = mapApiCourse(res.course);
        setCourses((prev) => [...prev, mapped]);
        handleSelectCourse(mapped.id);
        setNewCourseTitle("");
        setNewCourseSchedule("");
        setNewCoursePrice("500000");
        setShowNewCourseForm(false);
        showToast(`Đã tạo khóa học mới "${mapped.title}"!`);
        return;
      } catch (err) {
        showToast(err instanceof Error ? err.message : "Lỗi tạo khóa học.");
        return;
      }
    }
  }

  async function handleAddChapter(e: React.FormEvent) {
    e.preventDefault();
    if (!newChapterTitle.trim() || !activeCourse) return;

    if (backendConnected) {
      try {
        const res = await apiFetch<{
          chapter: { id: string; title: string };
        }>(`/api/admin/courses/${activeCourse.id}/chapters`, {
          method: "POST",
          body: JSON.stringify({ title: newChapterTitle.trim() }),
        });
        setCourses((prev) =>
          prev.map((c) =>
            c.id === activeCourse.id
              ? {
                  ...c,
                  chapters: [
                    ...c.chapters,
                    { id: res.chapter.id, title: res.chapter.title, lessons: [] },
                  ],
                }
              : c,
          ),
        );
        setLessonChapterId(res.chapter.id);
        setNewChapterTitle("");
        showToast(`Đã thêm chương "${res.chapter.title}"!`);
        return;
      } catch (err) {
        showToast(err instanceof Error ? err.message : "Lỗi thêm chương.");
        return;
      }
    }
  }

  async function persistChapterOrder(
    courseId: string,
    nextChapters: LmsCourse["chapters"],
  ) {
    setCourses((prev) =>
      prev.map((c) => (c.id === courseId ? { ...c, chapters: nextChapters } : c)),
    );
    if (backendConnected) {
      try {
        await apiFetch(`/api/admin/courses/${courseId}/chapters/reorder`, {
          method: "PATCH",
          body: JSON.stringify({ orderedIds: nextChapters.map((ch) => ch.id) }),
        });
        showToast("Đã lưu thứ tự chương mới!");
      } catch {
        showToast("Lỗi lưu thứ tự chương.");
      }
    }
  }

  function handleDropChapter(targetChapterId: string) {
    if (!activeCourse || !dragChapterId || dragChapterId === targetChapterId)
      return;
    const list = [...activeCourse.chapters];
    const fromIdx = list.findIndex((ch) => ch.id === dragChapterId);
    const toIdx = list.findIndex((ch) => ch.id === targetChapterId);
    if (fromIdx < 0 || toIdx < 0) return;
    const [moved] = list.splice(fromIdx, 1);
    list.splice(toIdx, 0, moved);
    setDragChapterId(null);
    void persistChapterOrder(activeCourse.id, list);
  }

  function moveChapterByOffset(chapterId: string, delta: -1 | 1) {
    if (!activeCourse) return;
    const list = [...activeCourse.chapters];
    const idx = list.findIndex((ch) => ch.id === chapterId);
    const targetIdx = idx + delta;
    if (idx < 0 || targetIdx < 0 || targetIdx >= list.length) return;
    const [moved] = list.splice(idx, 1);
    list.splice(targetIdx, 0, moved);
    void persistChapterOrder(activeCourse.id, list);
  }

  async function persistLessonOrder(
    courseId: string,
    chapterId: string,
    nextLessons: LmsCourse["chapters"][number]["lessons"],
  ) {
    setCourses((prev) =>
      prev.map((c) =>
        c.id === courseId
          ? {
              ...c,
              chapters: c.chapters.map((ch) =>
                ch.id === chapterId ? { ...ch, lessons: nextLessons } : ch,
              ),
            }
          : c,
      ),
    );
    if (backendConnected) {
      try {
        await apiFetch(`/api/admin/chapters/${chapterId}/lessons/reorder`, {
          method: "PATCH",
          body: JSON.stringify({ orderedIds: nextLessons.map((l) => l.id) }),
        });
        showToast("Đã lưu thứ tự bài giảng mới!");
      } catch {
        showToast("Lỗi lưu thứ tự bài giảng.");
      }
    }
  }

  function handleDropLesson(chapterId: string, targetLessonId: string) {
    if (
      !activeCourse ||
      !dragLesson ||
      dragLesson.chapterId !== chapterId ||
      dragLesson.lessonId === targetLessonId
    ) {
      return;
    }
    const chapter = activeCourse.chapters.find((ch) => ch.id === chapterId);
    if (!chapter) return;
    const list = [...chapter.lessons];
    const fromIdx = list.findIndex((l) => l.id === dragLesson.lessonId);
    const toIdx = list.findIndex((l) => l.id === targetLessonId);
    if (fromIdx < 0 || toIdx < 0) return;
    const [moved] = list.splice(fromIdx, 1);
    list.splice(toIdx, 0, moved);
    setDragLesson(null);
    void persistLessonOrder(activeCourse.id, chapterId, list);
  }

  function moveLessonByOffset(
    chapterId: string,
    lessonId: string,
    delta: -1 | 1,
  ) {
    if (!activeCourse) return;
    const chapter = activeCourse.chapters.find((ch) => ch.id === chapterId);
    if (!chapter) return;
    const list = [...chapter.lessons];
    const idx = list.findIndex((l) => l.id === lessonId);
    const targetIdx = idx + delta;
    if (idx < 0 || targetIdx < 0 || targetIdx >= list.length) return;
    const [moved] = list.splice(idx, 1);
    list.splice(targetIdx, 0, moved);
    void persistLessonOrder(activeCourse.id, chapterId, list);
  }

  async function handleDeleteChapter(chapterId: string, title: string) {
    if (backendConnected) {
      try {
        await apiFetch(`/api/admin/chapters/${chapterId}`, {
          method: "DELETE",
        });
      } catch (err) {
        showToast(err instanceof Error ? err.message : "Lỗi xóa chương.");
        return;
      }
    }
    setCourses((prev) =>
      prev.map((c) =>
        c.id === activeCourse.id
          ? { ...c, chapters: c.chapters.filter((ch) => ch.id !== chapterId) }
          : c,
      ),
    );
    showToast(`Đã xóa chương "${title}".`);
  }

  async function handleDeleteLesson(chapterId: string, lessonId: string) {
    if (backendConnected) {
      try {
        await apiFetch(`/api/admin/lessons/${lessonId}`, {
          method: "DELETE",
        });
      } catch (err) {
        showToast(err instanceof Error ? err.message : "Lỗi xóa bài giảng.");
        return;
      }
    }
    setCourses((prev) =>
      prev.map((c) =>
        c.id === activeCourse.id
          ? {
              ...c,
              chapters: c.chapters.map((ch) =>
                ch.id === chapterId
                  ? {
                      ...ch,
                      lessons: ch.lessons.filter((l) => l.id !== lessonId),
                    }
                  : ch,
              ),
            }
          : c,
      ),
    );
    showToast("Đã xóa bài giảng khỏi chương.");
  }

  async function handleRenameChapter(chapterId: string, currentTitle: string) {
    const nextTitle = window.prompt("Nhập tên chương mới:", currentTitle)?.trim();
    if (!nextTitle || nextTitle === currentTitle) return;
    if (backendConnected) {
      try {
        await apiFetch(`/api/admin/chapters/${chapterId}`, {
          method: "PATCH",
          body: JSON.stringify({ title: nextTitle }),
        });
      } catch (err) {
        showToast(err instanceof Error ? err.message : "Lỗi đổi tên chương.");
        return;
      }
    }
    setCourses((prev) =>
      prev.map((c) =>
        c.id === activeCourse.id
          ? {
              ...c,
              chapters: c.chapters.map((ch) =>
                ch.id === chapterId ? { ...ch, title: nextTitle } : ch,
              ),
            }
          : c,
      ),
    );
    showToast(`Đã đổi tên chương thành "${nextTitle}".`);
  }

  async function handleSaveLessonEdit(e: React.FormEvent) {
    e.preventDefault();
    if (!editingLesson || !editingLesson.title.trim()) return;
    const formulas = editingLesson.keyFormulasText
      .split(/\r?\n/)
      .map((s) => s.trim())
      .filter(Boolean);

    if (backendConnected) {
      try {
        await apiFetch(`/api/admin/lessons/${editingLesson.id}`, {
          method: "PATCH",
          body: JSON.stringify({
            title: editingLesson.title.trim(),
            bunnyVideoId: editingLesson.bunnyVideoId.trim(),
            durationLabel: editingLesson.durationLabel.trim() || "40:00",
            description: editingLesson.description.trim() || undefined,
            keyFormulas: formulas,
            attachmentUrl: editingLesson.attachmentUrl.trim() || undefined,
            attachmentName: editingLesson.attachmentName.trim() || undefined,
            isFreePreview: editingLesson.isFreePreview,
          }),
        });
      } catch (err) {
        showToast(err instanceof Error ? err.message : "Lỗi cập nhật bài giảng.");
        return;
      }
    }

    setCourses((prev) =>
      prev.map((c) =>
        c.id === activeCourse.id
          ? {
              ...c,
              chapters: c.chapters.map((ch) =>
                ch.id === editingLesson.chapterId
                  ? {
                      ...ch,
                      lessons: ch.lessons.map((l) =>
                        l.id === editingLesson.id
                          ? {
                              ...l,
                              title: editingLesson.title.trim(),
                              bunnyVideoId: editingLesson.bunnyVideoId.trim(),
                              durationLabel:
                                editingLesson.durationLabel.trim() || "40:00",
                              summary: editingLesson.description.trim(),
                              keyFormulas: formulas,
                              attachmentUrl:
                                editingLesson.attachmentUrl.trim() || null,
                              attachmentName:
                                editingLesson.attachmentName.trim() || undefined,
                              isFreePreview: editingLesson.isFreePreview,
                            }
                          : l,
                      ),
                    }
                  : ch,
              ),
            }
          : c,
      ),
    );
    setEditingLesson(null);
    showToast("Đã lưu cập nhật bài giảng!");
  }

  async function handleAddLesson(e: React.FormEvent) {
    e.preventDefault();
    if (!lessonTitle.trim()) return;
    if (!lessonChapterId) {
      showToast("Khóa học này chưa có chương nào để thêm bài giảng.");
      return;
    }

    const parsedFormulas = lessonKeyFormulas
      .split(/\r?\n/)
      .map((s) => s.trim())
      .filter(Boolean);

    let createdLessonId = `ls-${Date.now()}`;
    if (backendConnected) {
      try {
        const res = await apiFetch<{ lesson: { id: string } }>(
          `/api/admin/chapters/${lessonChapterId}/lessons`,
          {
            method: "POST",
            body: JSON.stringify({
              title: lessonTitle.trim(),
              description: lessonDescription.trim() || undefined,
              keyFormulas: parsedFormulas,
              bunnyVideoId: lessonBunnyId.trim(),
              durationLabel: lessonDuration.trim() || "40:00",
              attachmentUrl: lessonPdfUrl.trim() || undefined,
              attachmentName: lessonPdfName.trim() || undefined,
              isFreePreview: lessonIsFreePreview,
            }),
          },
        );
        if (res.lesson?.id) createdLessonId = res.lesson.id;
      } catch (err) {
        showToast(
          err instanceof Error ? err.message : "Lỗi thêm bài giảng mới.",
        );
        return;
      }
    }

    setCourses((prev) =>
      prev.map((c) => {
        if (c.id !== activeCourse.id) return c;
        return {
          ...c,
          chapters: c.chapters.map((ch) => {
            if (ch.id !== lessonChapterId) return ch;
            return {
              ...ch,
              lessons: [
                ...ch.lessons,
                {
                  id: createdLessonId,
                  title: lessonTitle.trim(),
                  durationLabel: lessonDuration.trim() || "40:00",
                  durationSec: 2400,
                  bunnyVideoId:
                    lessonBunnyId.trim() || "bunny-stream-new-video",
                  summary:
                    lessonDescription.trim() ||
                    "Bài giảng mới vừa được Cô Thảo cập nhật từ trang Quản trị.",
                  keyFormulas: parsedFormulas,
                  attachmentUrl: lessonPdfUrl.trim() || null,
                  attachmentName: lessonPdfName.trim() || undefined,
                  attachmentSize: lessonPdfName.trim() ? "PDF" : undefined,
                  isFreePreview: lessonIsFreePreview,
                },
              ],
            };
          }),
        };
      }),
    );

    setLessonTitle("");
    setLessonBunnyId("");
    setLessonDescription("");
    setLessonKeyFormulas("");
    setLessonIsFreePreview(false);
    setLessonPdfName("");
    setLessonPdfUrl("");
    showToast("Đã thêm bài giảng Bunny Stream mới vào khóa học!");
  }

  // --- Exam Actions ---
  async function handleAddExam(e: React.FormEvent) {
    e.preventDefault();
    if (!examTitle.trim()) return;
    const gradeMeta: Record<
      Exclude<GradeFilter, "ALL">,
      { label: string; symbol: string; codePrefix: string }
    > = {
      GRADE_12: { label: "Hóa 12", symbol: "RCOOR'", codePrefix: "H12" },
      GRADE_11: { label: "Hóa 11", symbol: "NH₃", codePrefix: "H11" },
      GRADE_10: { label: "Hóa 10", symbol: "Na", codePrefix: "H10" },
      KHTN: { label: "KHTN 9", symbol: "Cu", codePrefix: "KHTN" },
    };
    const meta = gradeMeta[examGrade];
    let newExam: EnchantedScrollExam = {
      id: `exam-${Date.now()}`,
      code: `${meta.codePrefix}-${String(exams.length + 1).padStart(2, "0")}`,
      title: examTitle.trim(),
      shortSpineLabel: `${meta.label} · Mới`,
      grade: examGrade,
      gradeLabel: meta.label,
      categoryLabel: examCategory,
      questionCount: 28,
      durationMin: 50,
      bookmarkTone: "rose",
      sealSymbol: meta.symbol,
      updatedLabel: siteConfig.academicYear,
      description: "Đề ôn tập PDF kèm đáp án chi tiết do Cô Thảo biên soạn.",
      isFeatured: false,
      pdfUrl: examPdfUrl.trim() || null,
    };

    if (backendConnected) {
      try {
        const res = await apiFetch<{ exam: ApiAdminExam }>("/api/admin/exams", {
          method: "POST",
          body: JSON.stringify({
            title: newExam.title,
            grade: examGrade,
            categoryLabel: examCategory,
            sealSymbol: meta.symbol,
            pdfUrl: examPdfUrl.trim() || "/tai-lieu",
          }),
        });
        if (res.exam) {
          newExam = mapApiExam(res.exam, siteConfig.academicYear);
        }
      } catch (err) {
        showToast(err instanceof Error ? err.message : "Lỗi thêm đề thi PDF.");
        return;
      }
    }

    setExams((prev) => [newExam, ...prev]);
    setExamTitle("");
    setExamPdfUrl("");
    setExamPdfName("");
    showToast("Đã thêm đề thi PDF mới vào kho tài liệu!");
  }

  async function handleDeleteExam(exam: EnchantedScrollExam) {
    if (backendConnected) {
      try {
        await apiFetch(`/api/admin/exams/${exam.id}`, {
          method: "DELETE",
        });
      } catch (err) {
        if (err instanceof ApiError && (err.status === 401 || err.status === 403)) {
          router.replace("/login?reason=admin_required");
          return;
        }
        showToast(err instanceof Error ? err.message : "Lỗi xóa đề thi.");
        return;
      }
    }
    setExams((prev) => prev.filter((item) => item.id !== exam.id));
    showToast(`Đã xóa đề "${exam.title}" khỏi kho tài liệu.`);
  }

  const nowMs = Date.now();
  const sevenDaysMs = 7 * 24 * 60 * 60 * 1000;

  const isStudentExpiring = (s: EnrichedAdminStudent) =>
    (s.enrollments || []).some((en) => {
      if (!en.expiresAt) return false;
      const diff = new Date(en.expiresAt).getTime() - nowMs;
      return diff > 0 && diff <= sevenDaysMs;
    });

  const isStudentExpired = (s: EnrichedAdminStudent) =>
    (s.enrollments || []).some((en) => {
      if (!en.expiresAt) return false;
      return new Date(en.expiresAt).getTime() < nowMs;
    });

  const filteredStudents = backendConnected
    ? students
    : students.filter((s) => {
        if (studentFilter === "locked" && s.isActive) return false;
        if (studentFilter === "expiring" && !isStudentExpiring(s)) return false;
        if (studentFilter === "expired" && !isStudentExpired(s)) return false;

        const q = studentQuery.trim().toLowerCase();
        if (!q) return true;
        return (
          s.fullName.toLowerCase().includes(q) ||
          s.username.toLowerCase().includes(q) ||
          s.phone.toLowerCase().includes(q) ||
          (s.email || "").toLowerCase().includes(q)
        );
      });

  const totalFilteredCount = backendConnected
    ? studentTotalFiltered
    : filteredStudents.length;
  const totalStudentPages = backendConnected
    ? Math.max(1, studentServerPages)
    : Math.max(1, Math.ceil(filteredStudents.length / STUDENTS_PER_PAGE));
  const safeStudentPage = Math.min(studentPage, totalStudentPages);
  const paginatedStudents = backendConnected
    ? students
    : filteredStudents.slice(
        (safeStudentPage - 1) * STUDENTS_PER_PAGE,
        safeStudentPage * STUDENTS_PER_PAGE,
      );

  const totalStudentsCount =
    backendConnected && studentCounts ? studentCounts.all : students.length;
  const expiringCount =
    backendConnected && studentCounts
      ? studentCounts.expiring
      : students.filter(isStudentExpiring).length;
  const expiredCount =
    backendConnected && studentCounts
      ? studentCounts.expired
      : students.filter(isStudentExpired).length;
  const lockedCount =
    backendConnected && studentCounts
      ? studentCounts.locked
      : students.filter((s) => !s.isActive).length;
  const pendingOrdersCount = orders.filter((o) => o.status === "PENDING").length;

  const totalDevices =
    backendConnected && studentCounts
      ? studentCounts.totalDevices
      : students.reduce((acc, s) => acc + s.devices.length, 0);
  const totalLessons = courses.reduce(
    (acc, c) =>
      acc + c.chapters.reduce((sum, ch) => sum + ch.lessons.length, 0),
    0,
  );

  const newLeadsCount = leads.filter((l) => l.status === "NEW").length;
  const unansweredQaCount = questions.filter((q) => !q.teacherReply).length;

  const sidebarGroups: Array<{
    groupTitle: string;
    items: Array<{
      id: AdminTab;
      label: string;
      subtitle: string;
      icon: typeof Users;
      badge?: number;
      alert?: boolean;
    }>;
  }> = [
    {
      groupTitle: "Học viên & Tương tác",
      items: [
        {
          id: "students",
          label: "Học sinh & Học phí",
          subtitle: "Tài khoản, phân trang, nhập/xuất Excel, hạn học phí & Reset thiết bị",
          icon: Users,
          badge: totalStudentsCount,
        },
        {
          id: "leads",
          label: "Tư vấn & Leads",
          subtitle: "Danh sách phụ huynh / học sinh gửi lời nhắn đăng ký học thử",
          icon: Inbox,
          badge: newLeadsCount > 0 ? newLeadsCount : leads.length,
          alert: newLeadsCount > 0,
        },
        {
          id: "questions",
          label: "Hỏi đáp bài tập",
          subtitle: "Giải đáp câu hỏi & ảnh chụp vở học sinh gửi dưới mỗi bài giảng",
          icon: MessageSquareMore,
          badge: unansweredQaCount > 0 ? unansweredQaCount : questions.length,
          alert: unansweredQaCount > 0,
        },
      ],
    },
    {
      groupTitle: "Nội dung & Đề thi",
      items: [
        {
          id: "courses",
          label: "Khóa học & Bài giảng",
          subtitle: "Tạo khóa mới, sửa niên khóa K11 → K12, thêm chương & video Bunny",
          icon: Video,
          badge: courses.length,
        },
        {
          id: "quizzes",
          label: "Luyện đề 3 phần",
          subtitle: "Soạn & nhập nhanh từ Word đề thi chuẩn Bộ GD kèm công thức Hóa học",
          icon: ClipboardCheck,
          badge: quizzes.length,
        },
        {
          id: "exams",
          label: "Kho đề PDF",
          subtitle: "Tải lên & quản lý tài liệu đề ôn tập PDF miễn phí",
          icon: FileText,
          badge: exams.length,
        },
      ],
    },
    ...(isMainAdmin
      ? [
          {
            groupTitle: "Tài chính & Hệ thống (Admin)",
            items: [
              {
                id: "finance" as AdminTab,
                label: "Đơn VietQR & Voucher",
                subtitle: "Tự động duyệt SePay Webhook, xác nhận CK & tạo mã lớp offline",
                icon: Ticket,
                badge:
                  pendingOrdersCount > 0 ? pendingOrdersCount : orders.length,
                alert: pendingOrdersCount > 0,
              },
              {
                id: "staff" as AdminTab,
                label: "Đội ngũ Trợ giảng",
                subtitle: "Cấp tài khoản Trợ giảng (T.A) hỗ trợ dạy học mà không lộ STK/tài chính",
                icon: ShieldCheck,
                badge: staffMembers.length,
              },
              {
                id: "media" as AdminTab,
                label: "Năm học, Ảnh & VietQR",
                subtitle: "Đổi năm học, thay ảnh Cô Thảo, Banner, Poster & STK VietQR",
                icon: ImagePlus,
              },
            ],
          },
        ]
      : []),
  ];

  const allNavItems = sidebarGroups.flatMap((g) => g.items);
  const currentNavMeta =
    allNavItems.find((item) => item.id === activeTab) ?? allNavItems[0];

  if (checkingAuth) {
    return (
      <div className="min-h-screen bg-[#FCF9F7] font-sans">
        <PortalHeader session={staffSession} />
        <div className="flex min-h-[60vh] items-center justify-center text-[15px] font-semibold text-[#593D46]">
          Đang xác thực quyền Quản trị 2T Chem Class...
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#FCF9F7] font-sans">
      <PortalHeader session={staffSession} />

      {/* Mobile / Tablet Compact Horizontal Taskbar (< lg) */}
      <div className="sticky top-[58px] z-30 border-b border-[rgba(190,75,102,0.14)] bg-[#FFFDFB]/96 px-3.5 py-2 backdrop-blur-md sm:top-[64px] sm:px-4 sm:py-2.5 lg:hidden">
        <div className="no-scrollbar flex items-center gap-2 overflow-x-auto pb-0.5">
          {allNavItems.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                className={`inline-flex shrink-0 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-full px-3.5 py-2 text-[13px] font-bold transition-colors ${
                  active
                    ? "bg-[#BE4B66] text-[#FFFDFB]"
                    : "border border-[rgba(190,75,102,0.16)] bg-[#FCF9F7] text-[#593D46]"
                }`}
              >
                <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>{item.label}</span>
                {item.badge !== undefined && item.badge > 0 ? (
                  <span
                    className={`rounded-full px-1.5 py-0.5 text-[10.5px] font-bold ${
                      active
                        ? "bg-white/20 text-white"
                        : item.alert
                          ? "bg-rose-100 text-[#A63A54]"
                          : "bg-[#FAF3E3] text-[#7C5725]"
                    }`}
                  >
                    {item.badge}
                  </span>
                ) : null}
              </button>
            );
          })}
        </div>
      </div>

      {/* STUDIO WORKSPACE: FIXED LEFT TASKBAR + SPACIOUS RIGHT CONTENT */}
      <div className="mx-auto flex max-w-[1440px] items-start">
        {/* LEFT SIDEBAR TASKBAR (Desktop lg+) */}
        <aside
          aria-label="Thanh điều hướng Quản trị"
          className="sticky top-[64px] hidden h-[calc(100vh-64px)] w-[272px] shrink-0 flex-col justify-between overflow-y-auto border-r border-[rgba(190,75,102,0.14)] bg-[#FFFDFB] px-4 py-5 lg:flex"
        >
          <div className="space-y-5">
            {/* Compact Status + Primary Action */}
            <div className="rounded-2xl border border-[rgba(200,159,101,0.4)] bg-gradient-to-br from-[#FDF2F5]/80 to-[#FAF3E3]/70 p-3.5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[12px] font-bold text-[#7C5725]">
                  Năm học {siteConfig.academicYear}
                </span>
                <span
                  className={`rounded-full px-2 py-0.5 text-[10.5px] font-bold ${
                    backendConnected
                      ? "bg-emerald-50 text-emerald-700"
                      : "bg-[#FCEEF2] text-[#A63A54]"
                  }`}
                >
                  {backendConnected ? "● Live DB" : "● Demo"}
                </span>
              </div>

              <button
                type="button"
                onClick={() => setCreateStudentOpen(true)}
                className="btn-shimmer mt-3 inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#BE4B66] px-4 py-2.5 text-[13.5px] font-bold text-[#FFFDFB] shadow-[0_8px_20px_-8px_rgba(190,75,102,0.5)] hover:bg-[#A63A54]"
              >
                <UserPlus className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>Tạo tài khoản học sinh</span>
              </button>
            </div>

            {/* Grouped Vertical Navigation */}
            <nav role="tablist" aria-label="Mục quản trị" className="space-y-5">
              {sidebarGroups.map((group) => (
                <div key={group.groupTitle}>
                  <p className="mb-1.5 px-3 text-[11px] font-bold tracking-wider text-[#8C5A68] uppercase">
                    {group.groupTitle}
                  </p>
                  <div className="space-y-1">
                    {group.items.map((item) => {
                      const Icon = item.icon;
                      const active = activeTab === item.id;
                      return (
                        <button
                          key={item.id}
                          type="button"
                          role="tab"
                          aria-selected={active}
                          onClick={() => setActiveTab(item.id)}
                          className={`group flex w-full cursor-pointer items-center justify-between gap-2 rounded-xl px-3 py-2.5 text-left text-[13.5px] font-bold transition-all ${
                            active
                              ? "bg-[#BE4B66] text-[#FFFDFB] shadow-[0_8px_18px_-10px_rgba(190,75,102,0.65)]"
                              : "text-[#3B232B] hover:bg-[#FDF2F5] hover:text-[#A63A54]"
                          }`}
                        >
                          <span className="flex min-w-0 items-center gap-2.5">
                            <Icon
                              className={`h-4 w-4 shrink-0 ${
                                active
                                  ? "text-[#FAF3E3]"
                                  : "text-[#BE4B66]/80 group-hover:text-[#BE4B66]"
                              }`}
                              aria-hidden="true"
                            />
                            <span className="truncate">{item.label}</span>
                          </span>

                          {item.badge !== undefined ? (
                            <span
                              className={`shrink-0 rounded-full px-2 py-0.5 text-[11px] font-bold ${
                                active
                                  ? "bg-white/20 text-[#FFFDFB]"
                                  : item.alert
                                    ? "bg-rose-100 text-[#A63A54]"
                                    : "bg-[#FCF9F7] text-[#593D46]"
                              }`}
                            >
                              {item.badge}
                            </span>
                          ) : null}
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
            </nav>
          </div>

          {/* Sidebar Footer Quick Links */}
          <div className="mt-6 space-y-1 border-t border-[rgba(190,75,102,0.12)] pt-4 text-[12.5px] font-semibold text-[#593D46]">
            <Link
              href="/"
              target="_blank"
              className="flex items-center justify-between rounded-lg px-3 py-1.5 hover:bg-[#FDF2F5] hover:text-[#A63A54]"
            >
              <span>Xem Trang chủ</span>
              <span>↗</span>
            </Link>
            <Link
              href="/luyen-de"
              target="_blank"
              className="flex items-center justify-between rounded-lg px-3 py-1.5 hover:bg-[#FDF2F5] hover:text-[#A63A54]"
            >
              <span>Phòng Luyện đề 3 phần</span>
              <span>↗</span>
            </Link>
          </div>
        </aside>

        {/* RIGHT MAIN WORKSPACE CONTENT */}
        <main className="min-w-0 flex-1 px-4 py-6 sm:px-6 lg:px-9 lg:py-8">
          {/* Active Section Header Row */}
          <div className="flex flex-col justify-between gap-4 border-b border-[rgba(190,75,102,0.14)] pb-5 sm:flex-row sm:items-end">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-block rounded-full bg-[#FAF3E3] px-3 py-0.5 text-[12px] font-bold text-[#7C5725]">
                  Quản trị 2T Chem Class · {siteConfig.academicYear}
                </span>
                <span
                  className={`inline-block rounded-full px-2.5 py-0.5 text-[11.5px] font-bold ${
                    backendConnected
                      ? "bg-emerald-50 text-emerald-700"
                      : "bg-[#FCEEF2] text-[#A63A54]"
                  }`}
                >
                  {backendConnected
                    ? "● Đã kết nối BE PostgreSQL"
                    : "● Chế độ xem trước UI"}
                </span>
              </div>
              <h1 className="mt-2 font-serif text-[26px] leading-snug font-bold text-[#3B232B] sm:text-[31px]">
                {currentNavMeta.label}
              </h1>
              <p className="mt-0.5 text-[14px] font-medium text-[#593D46]">
                {currentNavMeta.subtitle}
              </p>
            </div>

            <button
              type="button"
              onClick={() => setCreateStudentOpen(true)}
              className="btn-shimmer inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#BE4B66] px-4 py-2.5 text-[14px] font-bold text-[#FFFDFB] shadow-[0_10px_24px_-10px_rgba(190,75,102,0.45)] hover:bg-[#A63A54] lg:hidden"
            >
              <UserPlus className="h-4 w-4" aria-hidden="true" />
              <span>Tạo tài khoản học sinh</span>
            </button>
          </div>

          {/* Toast */}
          {toastMsg ? (
            <div className="mt-5 flex items-center justify-between gap-3 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-[14px] font-bold text-emerald-800">
              <span className="flex items-center gap-2">
                <CheckCircle2 className="h-4.5 w-4.5 shrink-0" aria-hidden="true" />
                <span>{toastMsg}</span>
              </span>
              <button
                type="button"
                onClick={() => setToastMsg(null)}
                className="cursor-pointer rounded p-1 hover:bg-emerald-100"
                aria-label="Đóng thông báo"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          ) : null}

          {/* Newly Created Credentials Copy Card */}
          {lastCreatedCredentials ? (
            <div className="mt-5 flex flex-col justify-between gap-3 rounded-2xl border border-[rgba(200,159,101,0.5)] bg-[#FAF3E3]/80 px-5 py-4 sm:flex-row sm:items-center">
              <div className="text-[14px] font-medium text-[#3B232B]">
                <p className="font-bold text-[#7C5725]">
                  Thông tin tài khoản mới tạo cho {lastCreatedCredentials.fullName}:
                </p>
                <p className="mt-1">
                  Username:{" "}
                  <strong className="rounded bg-white px-2 py-0.5 font-mono text-[#A63A54]">
                    {lastCreatedCredentials.username}
                  </strong>{" "}
                  · Mật khẩu:{" "}
                  <strong className="rounded bg-white px-2 py-0.5 font-mono text-[#A63A54]">
                    {lastCreatedCredentials.password}
                  </strong>
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    navigator.clipboard?.writeText(
                      `Tài khoản 2T Chem Class của ${lastCreatedCredentials.fullName}:\n- Username: ${lastCreatedCredentials.username}\n- Mật khẩu: ${lastCreatedCredentials.password}`,
                    );
                    showToast("Đã copy thông tin tài khoản để gửi Zalo!");
                  }}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-[#3B232B] px-3.5 py-2 text-[13px] font-bold text-[#FFFDFB]"
                >
                  <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Copy gửi Zalo</span>
                </button>
                <button
                  type="button"
                  onClick={() => setLastCreatedCredentials(null)}
                  className="cursor-pointer rounded-lg p-1.5 text-[#593D46] hover:bg-white"
                  aria-label="Đóng"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>
          ) : null}

          {/* Compact Overview KPI Strip (Only on Students Overview Tab so other tabs feel spacious!) */}
          {activeTab === "students" ? (
            <div className="mt-5 grid grid-cols-2 rounded-2xl border border-[rgba(190,75,102,0.14)] bg-[#FFFDFB] sm:grid-cols-4">
              <div className="px-5 py-3.5">
                <p className="text-[12.5px] font-semibold text-[#593D46]">Học sinh</p>
                <p className="mt-0.5 font-serif text-[24px] font-bold text-[#BE4B66]">
                  {totalStudentsCount}
                </p>
              </div>
              <div className="border-l border-[rgba(190,75,102,0.14)] px-5 py-3.5">
                <p className="text-[12.5px] font-semibold text-[#593D46]">
                  Thiết bị đang gắn
                </p>
                <p className="mt-0.5 font-serif text-[24px] font-bold text-[#3B232B]">
                  {totalDevices}
                </p>
              </div>
              <div className="border-t border-[rgba(190,75,102,0.14)] px-5 py-3.5 sm:border-t-0 sm:border-l">
                <p className="text-[12.5px] font-semibold text-[#593D46]">
                  Video bài giảng
                </p>
                <p className="mt-0.5 font-serif text-[24px] font-bold text-[#3B232B]">
                  {totalLessons}
                </p>
              </div>
              <div className="border-t border-l border-[rgba(190,75,102,0.14)] px-5 py-3.5 sm:border-t-0">
                <p className="text-[12.5px] font-semibold text-[#593D46]">
                  Tư vấn mới · Hỏi đáp
                </p>
                <p className="mt-0.5 font-serif text-[24px] font-bold text-[#3B232B]">
                  {newLeadsCount} · {unansweredQaCount}
                </p>
              </div>
            </div>
          ) : null}

        {/* ====================================================
            TAB 1: STUDENTS & DEVICE RESET
            ==================================================== */}
        {activeTab === "students" ? (
          <section className="mt-6 space-y-5">
            <div className="flex flex-col justify-between gap-3 xl:flex-row xl:items-center">
              <div className="relative w-full max-w-md">
                <Search
                  className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#A63A54]"
                  aria-hidden="true"
                />
                <input
                  type="search"
                  value={studentQuery}
                  onChange={(e) => {
                    setStudentQuery(e.target.value);
                    setStudentPage(1);
                  }}
                  placeholder="Tìm theo tên, username, email hoặc SĐT..."
                  className="w-full rounded-full border border-[rgba(190,75,102,0.22)] bg-[#FFFDFB] py-2.5 pr-4 pl-10 text-[14.5px] font-medium text-[#3B232B] placeholder:text-[#7A5C66]"
                />
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => setBulkReportOpen(true)}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-[rgba(190,75,102,0.3)] bg-[#FCEEF2] px-3.5 py-2 text-[13px] font-bold text-[#A63A54] hover:bg-[#BE4B66] hover:text-white"
                >
                  <FileHeart className="h-4 w-4" aria-hidden="true" />
                  <span>Phiếu PH cả lớp</span>
                </button>
                <button
                  type="button"
                  onClick={() => setBulkImportStudentsOpen(true)}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-[rgba(200,159,101,0.55)] bg-[#FAF3E3] px-3.5 py-2 text-[13px] font-bold text-[#7C5725] hover:bg-[#F3E5C8]"
                >
                  <FileSpreadsheet className="h-4 w-4" aria-hidden="true" />
                  <span>Nhập hàng loạt (Excel)</span>
                </button>
                <a
                  href="/api/admin/students/export-csv"
                  download
                  className="inline-flex items-center gap-1.5 rounded-xl border border-[rgba(190,75,102,0.25)] bg-[#FFFDFB] px-3.5 py-2 text-[13px] font-bold text-[#3B232B] hover:bg-[#FCEEF2]"
                >
                  <Download className="h-4 w-4 text-[#BE4B66]" aria-hidden="true" />
                  <span>Xuất Excel (.csv)</span>
                </a>
              </div>
            </div>

            {/* Filter Pills */}
            <div className="flex flex-wrap items-center gap-2">
              {(
                [
                  { id: "all", label: `Tất cả (${totalStudentsCount})` },
                  {
                    id: "expiring",
                    label: `Sắp hết hạn ≤7 ngày (${expiringCount})`,
                  },
                  { id: "expired", label: `Đã hết hạn (${expiredCount})` },
                  { id: "locked", label: `Đang tạm khóa (${lockedCount})` },
                ] as const
              ).map((f) => (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => {
                    setStudentFilter(f.id);
                    setStudentPage(1);
                  }}
                  className={`cursor-pointer rounded-full px-3.5 py-1.5 text-[12.5px] font-bold transition-colors ${
                    studentFilter === f.id
                      ? "bg-[#3B232B] text-[#FFFDFB]"
                      : "border border-[rgba(190,75,102,0.2)] bg-[#FFFDFB] text-[#593D46] hover:bg-[#FCEEF2]"
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>

            <div className="space-y-4">
              {loadingStudents ? (
                <div className="editorial-card rounded-2xl bg-[#FFFDFB] p-8 text-center text-[14px] font-semibold text-[#593D46]">
                  Đang tải danh sách học sinh...
                </div>
              ) : null}
              {!loadingStudents && paginatedStudents.length === 0 ? (
                <div className="editorial-card rounded-2xl bg-[#FFFDFB] p-10 text-center">
                  <p className="text-[15.5px] font-bold text-[#3B232B]">
                    Không tìm thấy học sinh nào khớp bộ lọc hiện tại.
                  </p>
                </div>
              ) : null}
              {paginatedStudents.map((student) => (
                <article
                  key={student.id}
                  className="editorial-card rounded-2xl bg-[#FFFDFB] p-5 sm:p-6"
                >
                  <div className="flex flex-col justify-between gap-4 border-b border-[rgba(190,75,102,0.12)] pb-4 md:flex-row md:items-center">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <h2 className="font-sans text-[18px] font-bold text-[#3B232B]">
                          {student.fullName}
                        </h2>
                        <span className="rounded-md bg-[#FCF9F7] px-2 py-0.5 font-mono text-[12.5px] font-semibold text-[#593D46]">
                          @{student.username}
                        </span>
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-[12px] font-bold ${
                            student.isActive
                              ? "bg-emerald-50 text-emerald-700"
                              : "bg-rose-100 text-[#A63A54]"
                          }`}
                        >
                          {student.isActive ? "Đang hoạt động" : "Đang khóa"}
                        </span>
                      </div>
                      <p className="mt-1 text-[14px] font-medium text-[#593D46]">
                        SĐT:{" "}
                        <strong className="text-[#3B232B]">{student.phone}</strong>{" "}
                        · {student.gradeLabel}
                        {student.note ? ` · ${student.note}` : ""}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setTuitionStudentId(student.id)}
                        className="inline-flex cursor-pointer items-center gap-1 rounded-xl border border-[rgba(200,159,101,0.55)] bg-[#FAF3E3] px-3 py-2 text-[12.5px] font-bold text-[#7C5725] hover:bg-[#F3E5C8]"
                      >
                        <CalendarClock className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Hạn học phí</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setReportStudentId(student.id)}
                        className="inline-flex cursor-pointer items-center gap-1 rounded-xl border border-[rgba(190,75,102,0.28)] bg-[#FCEEF2] px-3 py-2 text-[12.5px] font-bold text-[#A63A54] hover:bg-[#BE4B66] hover:text-[#FFFDFB]"
                      >
                        <FileHeart className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Báo cáo PH</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => void handleToggleActive(student.id)}
                        className="cursor-pointer rounded-xl border border-[rgba(190,75,102,0.22)] bg-[#FCF9F7] px-3.5 py-2 text-[13px] font-bold text-[#593D46] hover:bg-[#FCEEF2]"
                      >
                        {student.isActive ? "Tạm khóa" : "Mở khóa"}
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          void handleDeleteStudent(student.id, student.fullName)
                        }
                        className="inline-flex cursor-pointer items-center gap-1 rounded-xl border border-rose-200 px-3 py-2 text-[13px] font-bold text-[#A63A54] hover:bg-rose-50"
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Xóa</span>
                      </button>
                    </div>
                  </div>

                  <div className="mt-4 grid grid-cols-1 gap-6 lg:grid-cols-12">
                    <div className="lg:col-span-5">
                      <p className="text-[13px] font-bold text-[#593D46]">
                        Khóa học được cấp quyền:
                      </p>
                      <div className="mt-2.5 flex flex-wrap gap-2">
                        {courses.map((course) => {
                          const assigned = student.enrolledCourseSlugs.includes(
                            course.slug,
                          );
                          return (
                            <button
                              key={course.id}
                              type="button"
                              onClick={() =>
                                void handleToggleCourseAccess(
                                  student.id,
                                  course.slug,
                                )
                              }
                              className={`cursor-pointer rounded-full px-3 py-1.5 text-[12.5px] font-bold transition-colors ${
                                assigned
                                  ? "bg-[#BE4B66] text-[#FFFDFB]"
                                  : "border border-[rgba(190,75,102,0.2)] bg-[#FCF9F7] text-[#593D46] hover:bg-[#FCEEF2]"
                              }`}
                            >
                              {assigned ? "✓ " : "+ "}
                              {course.cohortTag} ({course.gradeTag})
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <div className="lg:col-span-7">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <p className="inline-flex items-center gap-1.5 text-[13px] font-bold text-[#593D46]">
                          <MonitorSmartphone
                            className="h-4 w-4 text-[#BE4B66]"
                            aria-hidden="true"
                          />
                          <span>
                            Thiết bị đã đăng nhập ({student.devices.length}/
                            {student.maxDevices})
                          </span>
                        </p>

                        <button
                          type="button"
                          disabled={student.devices.length === 0}
                          onClick={() =>
                            void handleResetDevices(
                              student.id,
                              student.fullName,
                            )
                          }
                          className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-[rgba(200,159,101,0.55)] bg-[#FAF3E3] px-3.5 py-1.5 text-[13px] font-bold text-[#7C5725] transition-colors hover:bg-[#F3E5C8] disabled:cursor-not-allowed disabled:opacity-45"
                        >
                          <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Reset thiết bị</span>
                        </button>
                      </div>

                      {student.devices.length === 0 ? (
                        <p className="mt-2 rounded-xl border border-dashed border-[rgba(190,75,102,0.2)] bg-[#FCF9F7] px-3.5 py-2.5 text-[13px] font-medium text-[#593D46]">
                          Chưa gắn thiết bị nào — học sinh sẵn sàng đăng nhập máy mới.
                        </p>
                      ) : (
                        <ul className="mt-2 space-y-2">
                          {student.devices.map((dev) => (
                            <li
                              key={dev.id}
                              className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[rgba(190,75,102,0.14)] bg-[#FCF9F7] px-3.5 py-2 text-[13px]"
                            >
                              <span className="font-bold text-[#3B232B]">
                                {dev.deviceName}{" "}
                                <span className="font-medium text-[#593D46]">
                                  ({dev.ipAddress || "IP ẩn"})
                                </span>
                              </span>
                              <span className="font-semibold text-[#A63A54]">
                                {dev.lastActive || "Đã đăng nhập"}
                              </span>
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>
                  </div>
                </article>
              ))}
            </div>

            {totalStudentPages > 1 ? (
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[rgba(190,75,102,0.14)] bg-[#FFFDFB] px-5 py-3 text-[13.5px] font-semibold text-[#593D46]">
                <span>
                  Hiển thị {(safeStudentPage - 1) * STUDENTS_PER_PAGE + 1}–
                  {Math.min(
                    safeStudentPage * STUDENTS_PER_PAGE,
                    totalFilteredCount,
                  )}{" "}
                  trong tổng số{" "}
                  <strong className="text-[#3B232B]">
                    {totalFilteredCount}
                  </strong>{" "}
                  học sinh
                </span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    disabled={safeStudentPage <= 1}
                    onClick={() => setStudentPage((p) => Math.max(1, p - 1))}
                    className="cursor-pointer rounded-xl border border-[rgba(190,75,102,0.22)] px-3.5 py-1.5 font-bold text-[#3B232B] hover:bg-[#FCEEF2] disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    ← Trang trước
                  </button>
                  <span className="px-2 font-bold text-[#A63A54]">
                    {safeStudentPage} / {totalStudentPages}
                  </span>
                  <button
                    type="button"
                    disabled={safeStudentPage >= totalStudentPages}
                    onClick={() =>
                      setStudentPage((p) => Math.min(totalStudentPages, p + 1))
                    }
                    className="cursor-pointer rounded-xl border border-[rgba(190,75,102,0.22)] px-3.5 py-1.5 font-bold text-[#3B232B] hover:bg-[#FCEEF2] disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    Trang sau →
                  </button>
                </div>
              </div>
            ) : null}
          </section>
        ) : null}

        {/* ====================================================
            TAB 2: COURSES, YEARLY COHORT EDIT (K11 -> K12) & LESSONS
            ==================================================== */}
        {activeTab === "courses" ? (
          <section className="mt-6 grid grid-cols-1 items-start gap-7 lg:grid-cols-12">
            <div className="space-y-5 lg:col-span-5">
              <div className="editorial-card rounded-2xl bg-[#FFFDFB] p-5">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-[13.5px] font-bold text-[#593D46]">
                    Chọn khóa học để quản lý:
                  </p>
                  <button
                    type="button"
                    onClick={() => setShowNewCourseForm((v) => !v)}
                    className="inline-flex cursor-pointer items-center gap-1 rounded-lg bg-[#FCEEF2] px-2.5 py-1 text-[12px] font-bold text-[#A63A54] hover:bg-[#BE4B66] hover:text-white"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    <span>{showNewCourseForm ? "Đóng" : "Khóa mới"}</span>
                  </button>
                </div>

                {showNewCourseForm ? (
                  <form
                    onSubmit={handleCreateCourse}
                    className="mt-3 space-y-2.5 rounded-xl border border-[rgba(190,75,102,0.2)] bg-[#FDF2F5]/60 p-3.5"
                  >
                    <input
                      type="text"
                      required
                      value={newCourseTitle}
                      onChange={(e) => setNewCourseTitle(e.target.value)}
                      placeholder="Tên khóa mới (vd: Khóa 2K10 XPS – Hóa 12)"
                      className="w-full rounded-lg border border-[rgba(190,75,102,0.22)] bg-[#FFFDFB] px-3 py-2 text-[13.5px]"
                    />
                    <div className="grid grid-cols-2 gap-2">
                      <select
                        value={newCourseGrade}
                        onChange={(e) =>
                          setNewCourseGrade(
                            e.target.value as Exclude<GradeFilter, "ALL">,
                          )
                        }
                        className="rounded-lg border border-[rgba(190,75,102,0.22)] bg-[#FFFDFB] px-2.5 py-2 text-[13px] font-semibold"
                      >
                        <option value="GRADE_12">Hóa 12</option>
                        <option value="GRADE_11">Hóa 11</option>
                        <option value="GRADE_10">Hóa 10</option>
                        <option value="KHTN">KHTN 9</option>
                      </select>
                      <input
                        type="text"
                        value={newCourseCohort}
                        onChange={(e) => setNewCourseCohort(e.target.value)}
                        placeholder="Nhãn (2K10 XPS)"
                        className="rounded-lg border border-[rgba(190,75,102,0.22)] bg-[#FFFDFB] px-2.5 py-2 text-[13px]"
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <input
                        type="text"
                        value={newCourseSchedule}
                        onChange={(e) => setNewCourseSchedule(e.target.value)}
                        placeholder="Lịch học (vd: 19h30 T2,4,6)"
                        className="rounded-lg border border-[rgba(190,75,102,0.22)] bg-[#FFFDFB] px-2.5 py-2 text-[13px]"
                      />
                      <input
                        type="number"
                        min={0}
                        step={10000}
                        value={newCoursePrice}
                        onChange={(e) => setNewCoursePrice(e.target.value)}
                        placeholder="Học phí/tháng (VNĐ)"
                        className="rounded-lg border border-[rgba(190,75,102,0.22)] bg-[#FFFDFB] px-2.5 py-2 text-[13px] font-semibold"
                      />
                    </div>
                    <button
                      type="submit"
                      className="w-full cursor-pointer rounded-lg bg-[#BE4B66] py-2 text-[13px] font-bold text-white hover:bg-[#A63A54]"
                    >
                      Tạo khóa học mới
                    </button>
                  </form>
                ) : null}

                <div className="mt-3 space-y-2">
                  {courses.map((course) => (
                    <button
                      key={course.id}
                      type="button"
                      onClick={() => handleSelectCourse(course.id)}
                      className={`flex w-full cursor-pointer items-center justify-between rounded-xl px-4 py-3 text-left text-[14.5px] font-bold transition-colors ${
                        course.id === activeCourse.id
                          ? "bg-[#FCEEF2] text-[#A63A54]"
                          : "bg-[#FCF9F7] text-[#3B232B] hover:bg-[#FDF2F5]"
                      }`}
                    >
                      <span className="truncate">{course.title}</span>
                      <BookOpen className="h-4 w-4 shrink-0" aria-hidden="true" />
                    </button>
                  ))}
                </div>
              </div>

              {/* Edit Course Cohort/Schedule (K11 -> K12 every new year!) */}
              <form
                onSubmit={handleSaveCourseYearMeta}
                className="editorial-card space-y-3.5 rounded-2xl bg-[#FFFDFB] p-5"
              >
                <h2 className="flex items-center gap-2 font-sans text-[16.5px] font-bold text-[#3B232B]">
                  <Calendar className="h-4 w-4 text-[#BE4B66]" aria-hidden="true" />
                  <span>Cập nhật khóa học theo năm mới (vd: K11 → K12)</span>
                </h2>

                <div>
                  <label
                    htmlFor="edit-course-title"
                    className="block text-[13px] font-bold text-[#3B232B]"
                  >
                    Tên khóa học hiển thị
                  </label>
                  <input
                    id="edit-course-title"
                    type="text"
                    value={courseTitleEdit}
                    onChange={(e) => setCourseTitleEdit(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-[rgba(190,75,102,0.22)] bg-[#FCF9F7] px-3.5 py-2 text-[14px] font-medium text-[#3B232B]"
                  />
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="edit-course-cohort"
                      className="block text-[13px] font-bold text-[#3B232B]"
                    >
                      Nhãn niên khóa (2K9/2K10/2K11)
                    </label>
                    <input
                      id="edit-course-cohort"
                      type="text"
                      value={courseCohortEdit}
                      onChange={(e) => setCourseCohortEdit(e.target.value)}
                      className="mt-1 w-full rounded-xl border border-[rgba(190,75,102,0.22)] bg-[#FCF9F7] px-3.5 py-2 text-[14px] font-medium text-[#3B232B]"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="edit-course-schedule"
                      className="block text-[13px] font-bold text-[#3B232B]"
                    >
                      Lịch học ca mới
                    </label>
                    <input
                      id="edit-course-schedule"
                      type="text"
                      value={courseScheduleEdit}
                      onChange={(e) => setCourseScheduleEdit(e.target.value)}
                      className="mt-1 w-full rounded-xl border border-[rgba(190,75,102,0.22)] bg-[#FCF9F7] px-3.5 py-2 text-[14px] font-medium text-[#3B232B]"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="edit-course-price"
                    className="block text-[13px] font-bold text-[#3B232B]"
                  >
                    Học phí / tháng (VNĐ · dùng tạo mã VietQR tự động)
                  </label>
                  <input
                    id="edit-course-price"
                    type="number"
                    min={0}
                    step={10000}
                    value={coursePriceEdit}
                    onChange={(e) => setCoursePriceEdit(e.target.value)}
                    placeholder="500000"
                    className="mt-1 w-full rounded-xl border border-[rgba(190,75,102,0.22)] bg-[#FCF9F7] px-3.5 py-2 font-mono text-[14px] font-bold text-[#3B232B]"
                  />
                </div>

                <div className="flex flex-wrap gap-2">
                  <button
                    type="submit"
                    className="inline-flex flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-[rgba(200,159,101,0.55)] bg-[#FAF3E3] px-4 py-2.5 text-[14px] font-bold text-[#3B232B] hover:bg-[#F3E5C8]"
                  >
                    <Save className="h-4 w-4 text-[#8C6530]" aria-hidden="true" />
                    <span>Lưu thay đổi khóa học</span>
                  </button>
                  {isMainAdmin && courses.length > 1 ? (
                    <button
                      type="button"
                      onClick={() =>
                        void handleDeleteCourse(activeCourse.id, activeCourse.title)
                      }
                      className="inline-flex cursor-pointer items-center justify-center gap-1 rounded-xl border border-rose-200 bg-rose-50/70 px-3.5 py-2.5 text-[13px] font-bold text-[#A63A54] hover:bg-rose-100"
                      title="Chỉ Admin chính mới xóa được khóa học"
                    >
                      <Trash2 className="h-4 w-4" aria-hidden="true" />
                      <span>Xóa khóa</span>
                    </button>
                  ) : null}
                </div>
              </form>

              {/* Add Bunny Stream Lesson */}
              <form
                onSubmit={handleAddLesson}
                className="editorial-card space-y-4 rounded-2xl bg-[#FFFDFB] p-5"
              >
                <h2 className="font-sans text-[16.5px] font-bold text-[#3B232B]">
                  + Thêm bài giảng mới (Bunny Stream)
                </h2>

                <div>
                  <label
                    htmlFor="admin-chapter"
                    className="block text-[13.5px] font-bold text-[#3B232B]"
                  >
                    Thuộc chương
                  </label>
                  <select
                    id="admin-chapter"
                    value={lessonChapterId}
                    onChange={(e) => setLessonChapterId(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-[rgba(190,75,102,0.22)] bg-[#FCF9F7] px-3.5 py-2.5 text-[14.5px] font-medium text-[#3B232B]"
                  >
                    {activeCourse.chapters.map((ch) => (
                      <option key={ch.id} value={ch.id}>
                        {ch.title}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="admin-lesson-title"
                    className="block text-[13.5px] font-bold text-[#3B232B]"
                  >
                    Tên bài giảng <span className="text-[#BE4B66]">*</span>
                  </label>
                  <input
                    id="admin-lesson-title"
                    type="text"
                    required
                    value={lessonTitle}
                    onChange={(e) => setLessonTitle(e.target.value)}
                    placeholder="Ví dụ: Bài 8: Chữa đề luyện thi số 1"
                    className="mt-1 w-full rounded-xl border border-[rgba(190,75,102,0.22)] bg-[#FCF9F7] px-3.5 py-2.5 text-[14.5px] font-medium text-[#3B232B]"
                  />
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                  <div className="sm:col-span-2">
                    <label
                      htmlFor="admin-bunny-id"
                      className="block text-[13.5px] font-bold text-[#3B232B]"
                    >
                      Bunny Video ID / Link nhúng
                    </label>
                    <input
                      id="admin-bunny-id"
                      type="text"
                      value={lessonBunnyId}
                      onChange={(e) => setLessonBunnyId(e.target.value)}
                      placeholder="vd: 7e8a9c01-..."
                      className="mt-1 w-full rounded-xl border border-[rgba(190,75,102,0.22)] bg-[#FCF9F7] px-3.5 py-2.5 text-[14px] font-medium text-[#3B232B]"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="admin-duration"
                      className="block text-[13.5px] font-bold text-[#3B232B]"
                    >
                      Thời lượng
                    </label>
                    <input
                      id="admin-duration"
                      type="text"
                      value={lessonDuration}
                      onChange={(e) => setLessonDuration(e.target.value)}
                      placeholder="95:00"
                      className="mt-1 w-full rounded-xl border border-[rgba(190,75,102,0.22)] bg-[#FCF9F7] px-3.5 py-2.5 text-[14px] font-medium text-[#3B232B]"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="admin-lesson-desc"
                    className="block text-[13px] font-bold text-[#3B232B]"
                  >
                    Tóm tắt trọng tâm bài giảng (tùy chọn)
                  </label>
                  <textarea
                    id="admin-lesson-desc"
                    rows={2}
                    value={lessonDescription}
                    onChange={(e) => setLessonDescription(e.target.value)}
                    placeholder="Nội dung chính học sinh cần nắm sau khi học bài này..."
                    className="mt-1 w-full rounded-xl border border-[rgba(190,75,102,0.22)] bg-[#FCF9F7] px-3.5 py-2 text-[13.5px] font-medium text-[#3B232B]"
                  />
                </div>

                <div>
                  <label
                    htmlFor="admin-lesson-formulas"
                    className="block text-[13px] font-bold text-[#3B232B]"
                  >
                    Công thức &amp; phương trình trọng tâm (mỗi dòng 1 công thức)
                  </label>
                  <textarea
                    id="admin-lesson-formulas"
                    rows={2}
                    value={lessonKeyFormulas}
                    onChange={(e) => setLessonKeyFormulas(e.target.value)}
                    placeholder={"CH3COOC2H5 + NaOH -> CH3COONa + C2H5OH\nn_{ester} = m / M"}
                    className="mt-1 w-full rounded-xl border border-[rgba(190,75,102,0.22)] bg-[#FCF9F7] px-3.5 py-2 font-mono text-[12.5px] text-[#3B232B]"
                  />
                </div>

                <label className="flex cursor-pointer items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50/50 px-3.5 py-2 text-[13px] font-bold text-emerald-900">
                  <input
                    type="checkbox"
                    checked={lessonIsFreePreview}
                    onChange={(e) => setLessonIsFreePreview(e.target.checked)}
                    className="h-4 w-4 accent-emerald-600"
                  />
                  <span>Cho phép học viên chưa mua khóa xem học thử miễn phí bài này</span>
                </label>

                <div>
                  <label className="block text-[13.5px] font-bold text-[#3B232B]">
                    Tài liệu PDF bài giảng kèm theo (tùy chọn)
                  </label>
                  <label className="mt-1 inline-flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-dashed border-[rgba(190,75,102,0.3)] bg-[#FCF9F7] px-3.5 py-2.5 text-[13.5px] font-bold text-[#A63A54] hover:bg-[#FCEEF2]">
                    <Upload className="h-4 w-4" aria-hidden="true" />
                    <span>
                      {uploadingField === "lesson-pdf"
                        ? "Đang tải PDF bài giảng..."
                        : lessonPdfUrl
                          ? `✓ Đã tải: ${lessonPdfName} (Đổi file)`
                          : "Tải file PDF bài giảng từ máy tính"}
                    </span>
                    <input
                      type="file"
                      accept="application/pdf,.pdf"
                      className="hidden"
                      onChange={(e) => {
                        void handleFileUpload(
                          e.target.files?.[0],
                          "lesson-pdf",
                          (url, originalName) => {
                            setLessonPdfUrl(url);
                            setLessonPdfName(originalName);
                          },
                        );
                        e.target.value = "";
                      }}
                    />
                  </label>
                </div>

                <button
                  type="submit"
                  className="btn-shimmer inline-flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-xl bg-[#BE4B66] px-5 py-2.5 text-[14.5px] font-bold text-[#FFFDFB] hover:bg-[#A63A54]"
                >
                  <Plus className="h-4 w-4" aria-hidden="true" />
                  <span>Thêm vào khóa học</span>
                </button>
              </form>
            </div>

            <div className="editorial-card rounded-2xl bg-[#FFFDFB] p-6 lg:col-span-7">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[rgba(190,75,102,0.12)] pb-4">
                <div>
                  <h2 className="font-sans text-[19px] font-bold text-[#3B232B]">
                    {activeCourse.title}
                  </h2>
                  <p className="text-[13.5px] font-medium text-[#593D46]">
                    {activeCourse.schedule}
                  </p>
                </div>
                <Link
                  href={`/hoc-tap/${activeCourse.slug}`}
                  className="rounded-xl border border-[rgba(200,159,101,0.5)] bg-[#FAF3E3] px-3.5 py-2 text-[13px] font-bold text-[#3B232B] hover:bg-[#F3E5C8]"
                >
                  Xem thử giao diện HS →
                </Link>
              </div>

              {/* Quick Add Chapter Form */}
              <form
                onSubmit={handleAddChapter}
                className="mt-4 flex flex-col gap-2 sm:flex-row"
              >
                <input
                  type="text"
                  value={newChapterTitle}
                  onChange={(e) => setNewChapterTitle(e.target.value)}
                  placeholder="Tên chương mới (vd: Chương 2: Carbohydrate)..."
                  className="flex-1 rounded-xl border border-[rgba(190,75,102,0.22)] bg-[#FCF9F7] px-3.5 py-2 text-[14px] font-medium text-[#3B232B]"
                />
                <button
                  type="submit"
                  className="inline-flex cursor-pointer items-center justify-center gap-1 rounded-xl border border-[rgba(200,159,101,0.55)] bg-[#FAF3E3] px-4 py-2 text-[13.5px] font-bold text-[#7C5725] hover:bg-[#F3E5C8]"
                >
                  <Plus className="h-4 w-4" />
                  <span>Thêm chương</span>
                </button>
              </form>

              <p className="mt-4 text-[12px] font-medium text-[#8C5A68]">
                Mẹo: Kéo-thả biểu tượng ⋮⋮ hoặc bấm mũi tên ↑/↓ để sắp xếp lại thứ tự chương và bài giảng.
              </p>

              <div className="mt-3 space-y-5">
                {activeCourse.chapters.map((chapter, chIdx) => (
                  <div
                    key={chapter.id}
                    draggable
                    onDragStart={() => setDragChapterId(chapter.id)}
                    onDragOver={(e) => e.preventDefault()}
                    onDrop={() => handleDropChapter(chapter.id)}
                    onDragEnd={() => setDragChapterId(null)}
                    className={`rounded-xl transition-opacity ${
                      dragChapterId === chapter.id ? "opacity-60" : ""
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h3 className="flex items-center gap-1.5 font-sans text-[15.5px] font-bold text-[#A63A54]">
                        <span
                          title="Kéo để sắp xếp chương"
                          className="cursor-grab text-[#8C5A68] hover:text-[#BE4B66]"
                        >
                          <GripVertical className="h-4 w-4" />
                        </span>
                        <span>
                          {chapter.title} ({chapter.lessons.length} bài)
                        </span>
                      </h3>
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          disabled={chIdx === 0}
                          onClick={() => moveChapterByOffset(chapter.id, -1)}
                          className="cursor-pointer rounded-lg p-1 text-[#593D46] hover:bg-[#FCEEF2] disabled:opacity-30"
                          title="Đưa chương lên"
                        >
                          <ArrowUp className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          disabled={chIdx === activeCourse.chapters.length - 1}
                          onClick={() => moveChapterByOffset(chapter.id, 1)}
                          className="cursor-pointer rounded-lg p-1 text-[#593D46] hover:bg-[#FCEEF2] disabled:opacity-30"
                          title="Đưa chương xuống"
                        >
                          <ArrowDown className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            void handleRenameChapter(chapter.id, chapter.title)
                          }
                          className="inline-flex cursor-pointer items-center gap-1 rounded-lg px-2 py-1 text-[12px] font-bold text-[#593D46] hover:bg-[#FCEEF2]"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                          <span>Đổi tên</span>
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            void handleDeleteChapter(chapter.id, chapter.title)
                          }
                          className="inline-flex cursor-pointer items-center gap-1 rounded-lg px-2 py-1 text-[12px] font-bold text-[#A63A54] hover:bg-rose-50"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                          <span>Xóa chương</span>
                        </button>
                      </div>
                    </div>
                    <ul className="mt-2.5 divide-y divide-[rgba(190,75,102,0.1)] rounded-xl border border-[rgba(190,75,102,0.14)] bg-[#FCF9F7]">
                      {chapter.lessons.map((lesson, lsIdx) => (
                        <li
                          key={lesson.id}
                          draggable
                          onDragStart={(e) => {
                            e.stopPropagation();
                            setDragLesson({
                              chapterId: chapter.id,
                              lessonId: lesson.id,
                            });
                          }}
                          onDragOver={(e) => {
                            e.preventDefault();
                            e.stopPropagation();
                          }}
                          onDrop={(e) => {
                            e.stopPropagation();
                            handleDropLesson(chapter.id, lesson.id);
                          }}
                          onDragEnd={() => setDragLesson(null)}
                          className={`flex flex-wrap items-center justify-between gap-2 px-3.5 py-3 text-[14px] ${
                            dragLesson?.lessonId === lesson.id
                              ? "bg-[#FCEEF2]/60 opacity-65"
                              : ""
                          }`}
                        >
                          <div className="flex min-w-0 flex-1 items-start gap-2">
                            <span
                              title="Kéo để sắp xếp bài giảng"
                              className="mt-1 cursor-grab text-[#8C5A68] hover:text-[#BE4B66]"
                            >
                              <GripVertical className="h-4 w-4" />
                            </span>
                            <div className="min-w-0 flex-1">
                              <div className="flex flex-wrap items-center gap-1.5">
                                <p className="font-bold text-[#3B232B]">
                                  {lesson.title}
                                </p>
                                {lesson.isFreePreview ? (
                                  <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[10.5px] font-bold text-emerald-700">
                                    Học thử
                                  </span>
                                ) : null}
                              </div>
                              <p className="mt-0.5 font-mono text-[12px] text-[#593D46]">
                                Bunny ID: {lesson.bunnyVideoId || "chưa gắn"} ·{" "}
                                {lesson.durationLabel}
                                {lesson.keyFormulas.length > 0
                                  ? ` · ${lesson.keyFormulas.length} công thức`
                                  : ""}
                                {lesson.attachmentName
                                  ? ` · PDF: ${lesson.attachmentName}`
                                  : ""}
                              </p>
                            </div>
                          </div>
                          <div className="flex items-center gap-1">
                            <button
                              type="button"
                              disabled={lsIdx === 0}
                              onClick={() =>
                                moveLessonByOffset(chapter.id, lesson.id, -1)
                              }
                              className="cursor-pointer rounded-lg p-1 text-[#593D46] hover:bg-[#FCEEF2] disabled:opacity-30"
                              title="Đưa bài lên"
                            >
                              <ArrowUp className="h-3.5 w-3.5" />
                            </button>
                            <button
                              type="button"
                              disabled={lsIdx === chapter.lessons.length - 1}
                              onClick={() =>
                                moveLessonByOffset(chapter.id, lesson.id, 1)
                              }
                              className="cursor-pointer rounded-lg p-1 text-[#593D46] hover:bg-[#FCEEF2] disabled:opacity-30"
                              title="Đưa bài xuống"
                            >
                              <ArrowDown className="h-3.5 w-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                setEditingLesson({
                                  chapterId: chapter.id,
                                  id: lesson.id,
                                  title: lesson.title,
                                  bunnyVideoId: lesson.bunnyVideoId || "",
                                  durationLabel: lesson.durationLabel || "40:00",
                                  description: lesson.summary || "",
                                  keyFormulasText: (lesson.keyFormulas || []).join("\n"),
                                  attachmentUrl: lesson.attachmentUrl || "",
                                  attachmentName: lesson.attachmentName || "",
                                  isFreePreview: Boolean(lesson.isFreePreview),
                                })
                              }
                              className="cursor-pointer rounded-lg border border-[rgba(190,75,102,0.22)] bg-white p-1.5 text-[#593D46] hover:bg-[#FCEEF2] hover:text-[#A63A54]"
                              aria-label="Sửa bài giảng"
                              title="Sửa bài giảng"
                            >
                              <Pencil className="h-3.5 w-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                void handleDeleteLesson(chapter.id, lesson.id)
                              }
                              className="cursor-pointer rounded-lg border border-rose-200 p-1.5 text-[#A63A54] hover:bg-rose-50"
                              aria-label="Xóa bài giảng"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </div>
          </section>
        ) : null}

        {/* ====================================================
            TAB 3: DYNAMIC YEAR, AVATAR, BANNER & SCHEDULE POSTERS
            (Mỗi năm học mới K11 -> K12 chỉ việc upload ảnh mới tại đây!)
            ==================================================== */}
        {activeTab === "media" ? (
          <section className="mt-6 space-y-7">
            {/* Site-Wide Academic Year, Avatar & Main Banner */}
            <form
              onSubmit={handleSaveSiteConfig}
              className="editorial-card rounded-2xl bg-[#FFFDFB] p-6"
            >
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[rgba(190,75,102,0.12)] pb-4">
                <div>
                  <h2 className="font-sans text-[19px] font-bold text-[#3B232B]">
                    Cấu hình Năm học, Ảnh đại diện &amp; Banner Trang chủ
                  </h2>
                  <p className="mt-0.5 text-[14px] font-medium text-[#593D46]">
                    Mỗi khi sang năm học mới (khóa 2K10 lên Lớp 12, 2K11 lên Lớp 11...), cô đổi năm học và tải ảnh mới trực tiếp tại đây mà không cần sửa code.
                  </p>
                </div>
                <button
                  type="submit"
                  className="btn-shimmer inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-[#BE4B66] px-5 py-2.5 text-[14px] font-bold text-[#FFFDFB] hover:bg-[#A63A54]"
                >
                  <Save className="h-4 w-4" aria-hidden="true" />
                  <span>Lưu cấu hình Trang chủ</span>
                </button>
              </div>

              <div className="mt-5 grid grid-cols-1 gap-6 lg:grid-cols-12">
                <div className="space-y-4 lg:col-span-5">
                  <div>
                    <label
                      htmlFor="cfg-year"
                      className="block text-[13.5px] font-bold text-[#3B232B]"
                    >
                      Năm học hiện tại
                    </label>
                    <input
                      id="cfg-year"
                      type="text"
                      value={siteConfig.academicYear}
                      onChange={(e) =>
                        setSiteConfig((prev) => ({
                          ...prev,
                          academicYear: e.target.value,
                        }))
                      }
                      placeholder="2026 – 2027"
                      className="mt-1 w-full rounded-xl border border-[rgba(190,75,102,0.22)] bg-[#FCF9F7] px-3.5 py-2.5 text-[14.5px] font-semibold text-[#3B232B]"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="cfg-hotline"
                      className="block text-[13.5px] font-bold text-[#3B232B]"
                    >
                      Hotline / Zalo hiển thị
                    </label>
                    <input
                      id="cfg-hotline"
                      type="text"
                      value={siteConfig.hotlineDisplay}
                      onChange={(e) =>
                        setSiteConfig((prev) => ({
                          ...prev,
                          hotlineDisplay: e.target.value,
                        }))
                      }
                      className="mt-1 w-full rounded-xl border border-[rgba(190,75,102,0.22)] bg-[#FCF9F7] px-3.5 py-2.5 text-[14.5px] font-medium text-[#3B232B]"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="cfg-address"
                      className="block text-[13.5px] font-bold text-[#3B232B]"
                    >
                      Địa chỉ lớp trực tiếp
                    </label>
                    <input
                      id="cfg-address"
                      type="text"
                      value={siteConfig.address}
                      onChange={(e) =>
                        setSiteConfig((prev) => ({
                          ...prev,
                          address: e.target.value,
                        }))
                      }
                      className="mt-1 w-full rounded-xl border border-[rgba(190,75,102,0.22)] bg-[#FCF9F7] px-3.5 py-2.5 text-[14.5px] font-medium text-[#3B232B]"
                    />
                  </div>

                  {/* VietQR Tuition Settings */}
                  <div className="rounded-2xl border border-[rgba(200,159,101,0.45)] bg-[#FAF3E3]/55 p-4 space-y-3">
                    <p className="flex items-center gap-1.5 text-[13.5px] font-bold text-[#7C5725]">
                      <QrCode className="h-4 w-4" aria-hidden="true" />
                      <span>Cấu hình VietQR nhắc gia hạn học phí</span>
                    </p>
                    <div className="grid grid-cols-2 gap-2.5">
                      <select
                        value={siteConfig.bankBin || "970422"}
                        onChange={(e) => {
                          const found = POPULAR_VN_BANKS.find(
                            (b) => b.bin === e.target.value,
                          );
                          setSiteConfig((prev) => ({
                            ...prev,
                            bankBin: e.target.value,
                            bankName: found?.name || prev.bankName,
                          }));
                        }}
                        className="rounded-xl border border-[rgba(190,75,102,0.22)] bg-[#FFFDFB] px-3 py-2 text-[13px] font-semibold text-[#3B232B]"
                      >
                        {POPULAR_VN_BANKS.map((b) => (
                          <option key={b.bin} value={b.bin}>
                            {b.name}
                          </option>
                        ))}
                      </select>
                      <input
                        type="text"
                        value={siteConfig.bankAccountNo || ""}
                        onChange={(e) =>
                          setSiteConfig((prev) => ({
                            ...prev,
                            bankAccountNo: e.target.value,
                          }))
                        }
                        placeholder="Số tài khoản ngân hàng"
                        className="rounded-xl border border-[rgba(190,75,102,0.22)] bg-[#FFFDFB] px-3 py-2 font-mono text-[13px] font-semibold text-[#3B232B]"
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-2.5">
                      <input
                        type="text"
                        value={siteConfig.bankAccountName || ""}
                        onChange={(e) =>
                          setSiteConfig((prev) => ({
                            ...prev,
                            bankAccountName: e.target.value,
                          }))
                        }
                        placeholder="Chủ TK (không dấu)"
                        className="rounded-xl border border-[rgba(190,75,102,0.22)] bg-[#FFFDFB] px-3 py-2 text-[13px] font-medium text-[#3B232B]"
                      />
                      <input
                        type="text"
                        value={siteConfig.tuitionNote || "HP 2TChem"}
                        onChange={(e) =>
                          setSiteConfig((prev) => ({
                            ...prev,
                            tuitionNote: e.target.value,
                          }))
                        }
                        placeholder="Cú pháp CK"
                        className="rounded-xl border border-[rgba(190,75,102,0.22)] bg-[#FFFDFB] px-3 py-2 text-[13px] font-medium text-[#3B232B]"
                      />
                    </div>
                  </div>
                </div>

                {/* Live Avatar & Main Banner Upload Previewers */}
                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:col-span-7">
                  {/* Avatar */}
                  <div className="rounded-2xl border border-[rgba(190,75,102,0.14)] bg-[#FCF9F7] p-4">
                    <p className="text-[13.5px] font-bold text-[#3B232B]">
                      Ảnh chân dung Cô Thảo (Hero)
                    </p>
                    <div className="relative mx-auto mt-3 aspect-[4/5] w-36 overflow-hidden rounded-t-full rounded-b-2xl border border-[rgba(200,159,101,0.5)] bg-[#FCEEF2]">
                      <Image
                        src={siteConfig.teacherAvatarUrl}
                        alt="Ảnh chân dung Cô Thảo"
                        fill
                        sizes="144px"
                        className="object-cover object-top"
                      />
                    </div>
                    <label className="mt-3 inline-flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-[rgba(190,75,102,0.25)] bg-[#FFFDFB] px-3 py-2 text-[13px] font-bold text-[#A63A54] hover:bg-[#FCEEF2]">
                      <Upload className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>
                        {uploadingField === "avatar"
                          ? "Đang tải lên..."
                          : "Đổi ảnh chân dung mới"}
                      </span>
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) =>
                          void handleFileUpload(
                            e.target.files?.[0],
                            "avatar",
                            (url) =>
                              setSiteConfig((prev) => ({
                                ...prev,
                                teacherAvatarUrl: url,
                              })),
                          )
                        }
                      />
                    </label>
                  </div>

                  {/* Main Banner */}
                  <div className="flex flex-col justify-between rounded-2xl border border-[rgba(190,75,102,0.14)] bg-[#FCF9F7] p-4">
                    <div>
                      <p className="text-[13.5px] font-bold text-[#3B232B]">
                        Banner ngang 2T Chem Class
                      </p>
                      <div className="relative mt-3 aspect-[2.4/1] w-full overflow-hidden rounded-xl border border-[rgba(190,75,102,0.16)] bg-[#FCEEF2]">
                        <Image
                          src={siteConfig.mainBannerUrl}
                          alt="Banner chính 2T Chem Class"
                          fill
                          sizes="280px"
                          className="object-cover"
                        />
                      </div>
                    </div>
                    <label className="mt-3 inline-flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-[rgba(190,75,102,0.25)] bg-[#FFFDFB] px-3 py-2 text-[13px] font-bold text-[#A63A54] hover:bg-[#FCEEF2]">
                      <Upload className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>
                        {uploadingField === "banner"
                          ? "Đang tải lên..."
                          : "Tải Banner năm mới"}
                      </span>
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) =>
                          void handleFileUpload(
                            e.target.files?.[0],
                            "banner",
                            (url) =>
                              setSiteConfig((prev) => ({
                                ...prev,
                                mainBannerUrl: url,
                              })),
                          )
                        }
                      />
                    </label>
                  </div>
                </div>
              </div>
            </form>

            {/* Upload & Manage Yearly Schedule / Enrollment Posters */}
            <div className="grid grid-cols-1 items-start gap-7 lg:grid-cols-12">
              <form
                onSubmit={handleAddPoster}
                className="editorial-card space-y-4 rounded-2xl bg-[#FFFDFB] p-5 lg:col-span-5"
              >
                <h3 className="font-sans text-[17px] font-bold text-[#3B232B]">
                  + Đăng Poster Lịch học / Tuyển sinh mới
                </h3>

                <div>
                  <label className="inline-flex w-full cursor-pointer flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-[rgba(190,75,102,0.3)] bg-[#FCF9F7] px-4 py-6 text-center transition-colors hover:bg-[#FDF2F5]">
                    {newPosterImageUrl ? (
                      <div className="relative aspect-[16/10] w-full overflow-hidden rounded-xl">
                        <Image
                          src={newPosterImageUrl}
                          alt="Preview poster mới"
                          fill
                          sizes="320px"
                          className="object-contain"
                        />
                      </div>
                    ) : (
                      <>
                        <ImagePlus
                          className="h-7 w-7 text-[#BE4B66]"
                          aria-hidden="true"
                        />
                        <span className="text-[13.5px] font-bold text-[#3B232B]">
                          {uploadingField === "new-poster"
                            ? "Đang tải ảnh lên..."
                            : "Chọn file ảnh Poster (PNG/JPG)"}
                        </span>
                      </>
                    )}
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) =>
                        void handleFileUpload(
                          e.target.files?.[0],
                          "new-poster",
                          (url) => setNewPosterImageUrl(url),
                        )
                      }
                    />
                  </label>
                </div>

                <div>
                  <label
                    htmlFor="poster-title"
                    className="block text-[13.5px] font-bold text-[#3B232B]"
                  >
                    Tiêu đề Poster <span className="text-[#BE4B66]">*</span>
                  </label>
                  <input
                    id="poster-title"
                    type="text"
                    required
                    value={newPosterTitle}
                    onChange={(e) => setNewPosterTitle(e.target.value)}
                    placeholder="Ví dụ: Lịch học năm học 2027 – 2028 (2K10 lên 12)"
                    className="mt-1 w-full rounded-xl border border-[rgba(190,75,102,0.22)] bg-[#FCF9F7] px-3.5 py-2.5 text-[14px] font-medium text-[#3B232B]"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label
                      htmlFor="poster-badge"
                      className="block text-[13px] font-bold text-[#3B232B]"
                    >
                      Nhãn ngắn
                    </label>
                    <input
                      id="poster-badge"
                      type="text"
                      value={newPosterBadge}
                      onChange={(e) => setNewPosterBadge(e.target.value)}
                      className="mt-1 w-full rounded-xl border border-[rgba(190,75,102,0.22)] bg-[#FCF9F7] px-3 py-2 text-[13.5px] font-medium text-[#3B232B]"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="poster-layout"
                      className="block text-[13px] font-bold text-[#3B232B]"
                    >
                      Khổ ảnh
                    </label>
                    <select
                      id="poster-layout"
                      value={newPosterLayout}
                      onChange={(e) =>
                        setNewPosterLayout(
                          e.target.value as "LANDSCAPE" | "PORTRAIT",
                        )
                      }
                      className="mt-1 w-full rounded-xl border border-[rgba(190,75,102,0.22)] bg-[#FCF9F7] px-3 py-2 text-[13.5px] font-medium text-[#3B232B]"
                    >
                      <option value="LANDSCAPE">Ảnh ngang (3:2)</option>
                      <option value="PORTRAIT">Ảnh đứng (4:5)</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="poster-sub"
                    className="block text-[13px] font-bold text-[#3B232B]"
                  >
                    Mô tả ngắn
                  </label>
                  <input
                    id="poster-sub"
                    type="text"
                    value={newPosterSubtitle}
                    onChange={(e) => setNewPosterSubtitle(e.target.value)}
                    placeholder="Khung giờ các lớp 12, 11, 10 & Lớp 9..."
                    className="mt-1 w-full rounded-xl border border-[rgba(190,75,102,0.22)] bg-[#FCF9F7] px-3.5 py-2 text-[14px] font-medium text-[#3B232B]"
                  />
                </div>

                <button
                  type="submit"
                  className="btn-shimmer inline-flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-xl bg-[#BE4B66] px-5 py-2.5 text-[14.5px] font-bold text-[#FFFDFB] hover:bg-[#A63A54]"
                >
                  <Plus className="h-4 w-4" aria-hidden="true" />
                  <span>Đăng lên Bảng tin Trang chủ</span>
                </button>
              </form>

              {/* Current Posters List */}
              <div className="space-y-4 lg:col-span-7">
                {posters.map((poster) => (
                  <div
                    key={poster.id}
                    className="editorial-card flex flex-col gap-4 rounded-2xl bg-[#FFFDFB] p-4 sm:flex-row sm:items-center"
                  >
                    <div className="relative aspect-[3/2] w-full shrink-0 overflow-hidden rounded-xl bg-[#FCEEF2] sm:w-40">
                      <Image
                        src={poster.imageUrl}
                        alt={poster.title}
                        fill
                        sizes="160px"
                        className="object-cover"
                      />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="rounded-full bg-[#FAF3E3] px-2.5 py-0.5 text-[11.5px] font-bold text-[#7C5725]">
                          {poster.academicYear}
                        </span>
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-[11.5px] font-bold ${
                            poster.isPublished
                              ? "bg-emerald-50 text-emerald-700"
                              : "bg-slate-100 text-slate-600"
                          }`}
                        >
                          {poster.isPublished ? "Đang hiện Trang chủ" : "Đã ẩn (Lưu trữ)"}
                        </span>
                      </div>
                      <h4 className="mt-1.5 font-sans text-[16px] font-bold text-[#3B232B]">
                        {poster.title}
                      </h4>
                      <p className="mt-0.5 line-clamp-2 text-[13.5px] font-medium text-[#593D46]">
                        {poster.subtitle}
                      </p>

                      <div className="mt-3 flex flex-wrap gap-2">
                        <button
                          type="button"
                          onClick={() => void handleTogglePosterPublish(poster)}
                          className="cursor-pointer rounded-lg border border-[rgba(190,75,102,0.22)] bg-[#FCF9F7] px-3 py-1.5 text-[12.5px] font-bold text-[#3B232B] hover:bg-[#FCEEF2]"
                        >
                          {poster.isPublished ? "Ẩn (Lưu trữ năm cũ)" : "Hiện lại"}
                        </button>
                        <button
                          type="button"
                          onClick={() => void handleDeletePoster(poster.id)}
                          className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-rose-200 px-3 py-1.5 text-[12.5px] font-bold text-[#A63A54] hover:bg-rose-50"
                        >
                          <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Xóa</span>
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Testimonials CRUD (Cảm nhận học viên trên Trang chủ) */}
            <div className="grid grid-cols-1 items-start gap-7 border-t border-[rgba(190,75,102,0.14)] pt-7 lg:grid-cols-12">
              <form
                onSubmit={handleAddTestimonial}
                className="editorial-card space-y-3.5 rounded-2xl bg-[#FFFDFB] p-5 lg:col-span-5"
              >
                <h3 className="flex items-center gap-2 font-sans text-[17px] font-bold text-[#3B232B]">
                  <Star className="h-4.5 w-4.5 text-[#C89F65]" aria-hidden="true" />
                  <span>+ Thêm Cảm nhận học viên Trang chủ</span>
                </h3>
                <input
                  type="text"
                  required
                  value={newTestiName}
                  onChange={(e) => setNewTestiName(e.target.value)}
                  placeholder="Tên học viên (vd: Nguyễn Minh Khang)"
                  className="w-full rounded-xl border border-[rgba(190,75,102,0.22)] bg-[#FCF9F7] px-3.5 py-2.5 text-[14px] font-medium text-[#3B232B]"
                />
                <input
                  type="text"
                  required
                  value={newTestiCohort}
                  onChange={(e) => setNewTestiCohort(e.target.value)}
                  placeholder="Khóa / Trường (vd: 2K9 · THPT Phan Châu Trinh)"
                  className="w-full rounded-xl border border-[rgba(190,75,102,0.22)] bg-[#FCF9F7] px-3.5 py-2.5 text-[13.5px] font-medium text-[#3B232B]"
                />
                <div className="grid grid-cols-2 gap-2.5">
                  <input
                    type="text"
                    value={newTestiScore}
                    onChange={(e) => setNewTestiScore(e.target.value)}
                    placeholder="Điểm (vd: 9.5 Hóa)"
                    className="rounded-xl border border-[rgba(190,75,102,0.22)] bg-[#FCF9F7] px-3 py-2 text-[13.5px] font-semibold text-[#3B232B]"
                  />
                  <input
                    type="text"
                    value={newTestiTag}
                    onChange={(e) => setNewTestiTag(e.target.value)}
                    placeholder="Từ khóa (vd: Dễ hiểu)"
                    className="rounded-xl border border-[rgba(190,75,102,0.22)] bg-[#FCF9F7] px-3 py-2 text-[13.5px] font-medium text-[#3B232B]"
                  />
                </div>
                <textarea
                  rows={3}
                  required
                  value={newTestiContent}
                  onChange={(e) => setNewTestiContent(e.target.value)}
                  placeholder="Lời nhận xét thật của học viên về lớp Hóa Cô Thảo..."
                  className="w-full rounded-xl border border-[rgba(190,75,102,0.22)] bg-[#FCF9F7] p-3 text-[13.5px] font-medium text-[#3B232B]"
                />
                <button
                  type="submit"
                  className="btn-shimmer inline-flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-xl bg-[#BE4B66] px-5 py-2.5 text-[14px] font-bold text-[#FFFDFB] hover:bg-[#A63A54]"
                >
                  <Plus className="h-4 w-4" aria-hidden="true" />
                  <span>Đăng lên Bảng cảm nhận</span>
                </button>
              </form>

              <div className="editorial-card rounded-2xl bg-[#FFFDFB] p-5 lg:col-span-7">
                <h3 className="font-sans text-[16.5px] font-bold text-[#3B232B]">
                  Cảm nhận học viên hiện có ({testimonials.length})
                </h3>
                {testimonials.length === 0 ? (
                  <p className="py-6 text-center text-[13.5px] font-medium text-[#593D46]">
                    Chưa có cảm nhận nào trong DB (Trang chủ đang hiển thị danh sách mặc định).
                  </p>
                ) : (
                  <ul className="mt-3 max-h-[420px] divide-y divide-[rgba(190,75,102,0.12)] overflow-y-auto pr-1">
                    {testimonials.map((t) => (
                      <li key={t.id} className="space-y-2 py-3.5">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="text-[14.5px] font-bold text-[#3B232B]">
                              {t.studentName}
                            </span>
                            <span className="text-[12.5px] font-medium text-[#593D46]">
                              · {t.cohortLabel}
                            </span>
                            {t.scoreBadge ? (
                              <span className="rounded-full bg-[#FAF3E3] px-2 py-0.5 text-[11px] font-bold text-[#7C5725]">
                                {t.scoreBadge}
                              </span>
                            ) : null}
                            <span
                              className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${
                                t.isPublished
                                  ? "bg-emerald-50 text-emerald-700"
                                  : "bg-slate-100 text-slate-600"
                              }`}
                            >
                              {t.isPublished ? "Đang hiện" : "Đã ẩn"}
                            </span>
                          </div>
                          <div className="flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() =>
                                void handleToggleTestimonialPublish(t)
                              }
                              className="cursor-pointer rounded-lg border border-[rgba(190,75,102,0.2)] bg-[#FCF9F7] px-2.5 py-1 text-[12px] font-bold text-[#3B232B] hover:bg-[#FCEEF2]"
                            >
                              {t.isPublished ? "Ẩn" : "Hiện"}
                            </button>
                            <button
                              type="button"
                              onClick={() => void handleDeleteTestimonial(t.id)}
                              className="cursor-pointer rounded-lg border border-rose-200 p-1.5 text-[#A63A54] hover:bg-rose-50"
                              aria-label="Xóa cảm nhận"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </div>
                        <p className="text-[13.5px] leading-relaxed font-medium text-[#593D46]">
                          &ldquo;{t.content}&rdquo;
                        </p>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          </section>
        ) : null}

        {/* ====================================================
            TAB 4: FREE EXAM PDF BANK
            ==================================================== */}
        {activeTab === "exams" ? (
          <section className="mt-6 grid grid-cols-1 items-start gap-7 lg:grid-cols-12">
            <form
              onSubmit={handleAddExam}
              className="editorial-card space-y-4 rounded-2xl bg-[#FFFDFB] p-5 lg:col-span-4"
            >
              <h2 className="font-sans text-[17px] font-bold text-[#3B232B]">
                + Đăng đề ôn tập PDF mới
              </h2>

              <div>
                <label
                  htmlFor="admin-exam-title"
                  className="block text-[13.5px] font-bold text-[#3B232B]"
                >
                  Tên đề thi <span className="text-[#BE4B66]">*</span>
                </label>
                <input
                  id="admin-exam-title"
                  type="text"
                  required
                  value={examTitle}
                  onChange={(e) => setExamTitle(e.target.value)}
                  placeholder="Ví dụ: Đề ôn tập CKI Hóa 11 – Số 1"
                  className="mt-1 w-full rounded-xl border border-[rgba(190,75,102,0.22)] bg-[#FCF9F7] px-3.5 py-2.5 text-[14.5px] font-medium text-[#3B232B]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label
                    htmlFor="admin-exam-grade"
                    className="block text-[13.5px] font-bold text-[#3B232B]"
                  >
                    Khối lớp
                  </label>
                  <select
                    id="admin-exam-grade"
                    value={examGrade}
                    onChange={(e) =>
                      setExamGrade(
                        e.target.value as Exclude<GradeFilter, "ALL">,
                      )
                    }
                    className="mt-1 w-full rounded-xl border border-[rgba(190,75,102,0.22)] bg-[#FCF9F7] px-3.5 py-2.5 text-[14px] font-medium text-[#3B232B]"
                  >
                    <option value="GRADE_12">Hóa 12</option>
                    <option value="GRADE_11">Hóa 11</option>
                    <option value="GRADE_10">Hóa 10</option>
                    <option value="KHTN">KHTN 9</option>
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="admin-exam-cat"
                    className="block text-[13.5px] font-bold text-[#3B232B]"
                  >
                    Phân loại
                  </label>
                  <select
                    id="admin-exam-cat"
                    value={examCategory}
                    onChange={(e) => setExamCategory(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-[rgba(190,75,102,0.22)] bg-[#FCF9F7] px-3.5 py-2.5 text-[14px] font-medium text-[#3B232B]"
                  >
                    <option value="Giữa kì I">Giữa kì I</option>
                    <option value="Cuối kì I">Cuối kì I</option>
                    <option value="Chuyên đề">Chuyên đề</option>
                    <option value="Thi thử THPT">Thi thử THPT</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="inline-flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-dashed border-[rgba(190,75,102,0.3)] bg-[#FCF9F7] px-3.5 py-2.5 text-[13.5px] font-bold text-[#A63A54] hover:bg-[#FCEEF2]">
                  <Upload className="h-4 w-4" aria-hidden="true" />
                  <span>
                    {uploadingField === "exam-pdf"
                      ? "Đang tải PDF lên máy chủ..."
                      : examPdfUrl
                        ? "Đổi file PDF khác"
                        : "Chọn & tải file PDF từ máy tính"}
                  </span>
                  <input
                    type="file"
                    accept="application/pdf,.pdf"
                    className="hidden"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      void handleFileUpload(
                        file,
                        "exam-pdf",
                        (url, originalName) => {
                          setExamPdfUrl(url);
                          setExamPdfName(originalName);
                          setExamTitle((prev) =>
                            prev.trim()
                              ? prev
                              : originalName.replace(/\.pdf$/i, ""),
                          );
                        },
                      );
                      e.target.value = "";
                    }}
                  />
                </label>

                {examPdfUrl ? (
                  <div className="mt-2 flex items-center justify-between gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2 text-[12.5px] font-semibold text-emerald-800">
                    <span className="truncate">
                      ✓ Đã tải lên: {examPdfName || examPdfUrl.split("/").pop()}
                    </span>
                    <a
                      href={examPdfUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="shrink-0 font-bold text-[#A63A54] hover:underline"
                    >
                      Mở xem
                    </a>
                  </div>
                ) : null}
              </div>

              <button
                type="submit"
                disabled={uploadingField === "exam-pdf"}
                className="btn-shimmer inline-flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-xl bg-[#BE4B66] px-5 py-2.5 text-[14.5px] font-bold text-[#FFFDFB] hover:bg-[#A63A54] disabled:opacity-60"
              >
                <Plus className="h-4 w-4" aria-hidden="true" />
                <span>Thêm vào kho đề</span>
              </button>
            </form>

            <div className="editorial-card overflow-hidden rounded-2xl bg-[#FFFDFB] lg:col-span-8">
              <ul className="divide-y divide-[rgba(190,75,102,0.12)]">
                {exams.map((exam) => {
                  const hasRealPdf =
                    Boolean(exam.pdfUrl) &&
                    exam.pdfUrl !== "#" &&
                    exam.pdfUrl !== "/tai-lieu";
                  return (
                    <li
                      key={exam.id}
                      className="flex flex-wrap items-center justify-between gap-3 px-5 py-4"
                    >
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="rounded-full bg-[#FCEEF2] px-2.5 py-0.5 text-[12px] font-bold text-[#A63A54]">
                            {exam.gradeLabel} · {exam.categoryLabel}
                          </span>
                          <span className="font-mono text-[12px] font-semibold text-[#593D46]">
                            {exam.code}
                          </span>
                          <span
                            className={`rounded-full px-2 py-0.5 text-[11.5px] font-bold ${
                              hasRealPdf
                                ? "bg-emerald-50 text-emerald-700"
                                : "bg-[#FAF3E3] text-[#7C5725]"
                            }`}
                          >
                            {hasRealPdf ? "✓ Có file PDF" : "Mẫu chưa gắn PDF"}
                          </span>
                          <span className="rounded-full bg-[#FCF9F7] px-2 py-0.5 text-[11.5px] font-semibold text-[#593D46]">
                            {exam.downloadCount ?? 0} lượt tải
                          </span>
                        </div>
                        <p className="mt-1 text-[15px] font-bold text-[#3B232B]">
                          {exam.title}
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        {hasRealPdf && exam.pdfUrl ? (
                          <a
                            href={exam.pdfUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 rounded-lg border border-[rgba(200,159,101,0.5)] bg-[#FAF3E3] px-3 py-1.5 text-[13px] font-bold text-[#3B232B] hover:bg-[#F3E5C8]"
                          >
                            <FileText className="h-3.5 w-3.5 text-[#8C6530]" aria-hidden="true" />
                            <span>Mở PDF</span>
                          </a>
                        ) : null}
                        <button
                          type="button"
                          onClick={() => void handleDeleteExam(exam)}
                          className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-rose-200 px-3 py-1.5 text-[13px] font-bold text-[#A63A54] hover:bg-rose-50"
                        >
                          <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Xóa</span>
                        </button>
                      </div>
                    </li>
                  );
                })}
              </ul>
            </div>
          </section>
        ) : null}
        {activeTab === "leads" ? (
          <AdminLeadsTab
            leads={leads}
            backendConnected={backendConnected}
            onChangeLeads={setLeads}
            onConvertLeadToStudent={(lead) => {
              setNewFullName(lead.studentName);
              setNewPhone(lead.phoneOrZalo);
              const suggested = lead.studentName
                .normalize("NFD")
                .replace(/[\u0300-\u036f]/g, "")
                .replace(/đ/gi, "d")
                .toLowerCase()
                .replace(/[^a-z0-9]/g, "")
                .slice(0, 14);
              setNewUsername(suggested || `hs${Date.now().toString().slice(-4)}`);
              setCreateStudentOpen(true);
            }}
            showToast={showToast}
          />
        ) : null}

        {activeTab === "questions" ? (
          <AdminQuestionsTab
            questions={questions}
            backendConnected={backendConnected}
            onChangeQuestions={setQuestions}
            showToast={showToast}
          />
        ) : null}

        {activeTab === "quizzes" ? (
          <AdminQuizzesTab
            quizzes={quizzes}
            backendConnected={backendConnected}
            onChangeQuizzes={setQuizzes}
            showToast={showToast}
          />
        ) : null}

        {activeTab === "finance" && isMainAdmin ? (
          <AdminFinanceVoucherTab
            courses={courses}
            orders={orders}
            vouchers={vouchers}
            webhookConfigured={webhookConfigured}
            backendConnected={backendConnected}
            onChangeOrders={setOrders}
            onChangeVouchers={setVouchers}
            showToast={showToast}
          />
        ) : null}

        {activeTab === "staff" && isMainAdmin ? (
          <AdminStaffTab
            staff={staffMembers}
            backendConnected={backendConnected}
            onChangeStaff={setStaffMembers}
            showToast={showToast}
          />
        ) : null}
        </main>
      </div>

      <AdminBulkImportStudentsModal
        open={bulkImportStudentsOpen}
        courses={courses}
        backendConnected={backendConnected}
        onClose={() => setBulkImportStudentsOpen(false)}
        onImported={() => void reloadStudents()}
        showToast={showToast}
      />

      <AdminBulkParentReportModal
        open={bulkReportOpen}
        courses={courses}
        backendConnected={backendConnected}
        onClose={() => setBulkReportOpen(false)}
        onCreated={() => void reloadStudents()}
        showToast={showToast}
      />

      <AdminParentReportModal
        student={
          students.find((s) => s.id === reportStudentId) ?? null
        }
        backendConnected={backendConnected}
        onClose={() => setReportStudentId(null)}
        onReportCreated={(studentId, report) => {
          setStudents((prev) =>
            prev.map((s) =>
              s.id === studentId
                ? {
                    ...s,
                    parentReports: [report, ...(s.parentReports || [])],
                  }
                : s,
            ),
          );
        }}
        showToast={showToast}
      />

      <AdminTuitionModal
        student={
          students.find((s) => s.id === tuitionStudentId) ?? null
        }
        backendConnected={backendConnected}
        onClose={() => setTuitionStudentId(null)}
        onExpiryUpdated={(studentId, courseSlug, expiresAt) => {
          setStudents((prev) =>
            prev.map((s) =>
              s.id === studentId
                ? {
                    ...s,
                    enrollments: (s.enrollments || []).map((en) =>
                      en.courseSlug === courseSlug
                        ? { ...en, expiresAt }
                        : en,
                    ),
                  }
                : s,
            ),
          );
        }}
        showToast={showToast}
      />

      {/* EDIT LESSON MODAL */}
      {editingLesson ? (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#3B232B]/45 p-4 backdrop-blur-xs"
          onClick={(e) => {
            if (e.target === e.currentTarget) setEditingLesson(null);
          }}
        >
          <div className="editorial-card max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-[24px] bg-[#FFFDFB]">
            <div className="flex items-center justify-between border-b border-[rgba(190,75,102,0.14)] bg-[#FCEEF2]/85 px-6 py-4">
              <h3 className="font-sans text-[17.5px] font-bold text-[#3B232B]">
                Chỉnh sửa bài giảng
              </h3>
              <button
                type="button"
                onClick={() => setEditingLesson(null)}
                aria-label="Đóng"
                className="cursor-pointer rounded-full p-1 text-[#593D46] hover:bg-white"
              >
                <X className="h-4.5 w-4.5" />
              </button>
            </div>
            <form onSubmit={handleSaveLessonEdit} className="space-y-3.5 p-6">
              <div>
                <label className="block text-[13px] font-bold text-[#3B232B]">
                  Tên bài giảng *
                </label>
                <input
                  type="text"
                  required
                  value={editingLesson.title}
                  onChange={(e) =>
                    setEditingLesson((prev) =>
                      prev ? { ...prev, title: e.target.value } : null,
                    )
                  }
                  className="mt-1 w-full rounded-xl border border-[rgba(190,75,102,0.22)] bg-[#FCF9F7] px-3.5 py-2 text-[14px] font-medium text-[#3B232B]"
                />
              </div>
              <div className="grid grid-cols-3 gap-2.5">
                <div className="col-span-2">
                  <label className="block text-[13px] font-bold text-[#3B232B]">
                    Bunny Video ID
                  </label>
                  <input
                    type="text"
                    value={editingLesson.bunnyVideoId}
                    onChange={(e) =>
                      setEditingLesson((prev) =>
                        prev ? { ...prev, bunnyVideoId: e.target.value } : null,
                      )
                    }
                    className="mt-1 w-full rounded-xl border border-[rgba(190,75,102,0.22)] bg-[#FCF9F7] px-3 py-2 font-mono text-[13px] text-[#3B232B]"
                  />
                </div>
                <div>
                  <label className="block text-[13px] font-bold text-[#3B232B]">
                    Thời lượng
                  </label>
                  <input
                    type="text"
                    value={editingLesson.durationLabel}
                    onChange={(e) =>
                      setEditingLesson((prev) =>
                        prev ? { ...prev, durationLabel: e.target.value } : null,
                      )
                    }
                    className="mt-1 w-full rounded-xl border border-[rgba(190,75,102,0.22)] bg-[#FCF9F7] px-3 py-2 text-[13.5px] text-[#3B232B]"
                  />
                </div>
              </div>
              <div>
                <label className="block text-[13px] font-bold text-[#3B232B]">
                  Tóm tắt bài giảng
                </label>
                <textarea
                  rows={2}
                  value={editingLesson.description}
                  onChange={(e) =>
                    setEditingLesson((prev) =>
                      prev ? { ...prev, description: e.target.value } : null,
                    )
                  }
                  className="mt-1 w-full rounded-xl border border-[rgba(190,75,102,0.22)] bg-[#FCF9F7] p-3 text-[13.5px] text-[#3B232B]"
                />
              </div>
              <div>
                <label className="block text-[13px] font-bold text-[#3B232B]">
                  Công thức trọng tâm (mỗi dòng 1 công thức)
                </label>
                <textarea
                  rows={3}
                  value={editingLesson.keyFormulasText}
                  onChange={(e) =>
                    setEditingLesson((prev) =>
                      prev ? { ...prev, keyFormulasText: e.target.value } : null,
                    )
                  }
                  className="mt-1 w-full rounded-xl border border-[rgba(190,75,102,0.22)] bg-[#FCF9F7] p-3 font-mono text-[12.5px] text-[#3B232B]"
                />
              </div>
              <label className="inline-flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-dashed border-[rgba(190,75,102,0.3)] bg-[#FCF9F7] px-3.5 py-2 text-[13px] font-bold text-[#A63A54] hover:bg-[#FCEEF2]">
                <Upload className="h-4 w-4" />
                <span>
                  {uploadingField === "edit-lesson-pdf"
                    ? "Đang tải PDF..."
                    : editingLesson.attachmentName
                      ? `✓ PDF: ${editingLesson.attachmentName} (Đổi file)`
                      : "Đính kèm / đổi file PDF bài học"}
                </span>
                <input
                  type="file"
                  accept="application/pdf,.pdf"
                  className="hidden"
                  onChange={(e) => {
                    void handleFileUpload(
                      e.target.files?.[0],
                      "edit-lesson-pdf",
                      (url, originalName) => {
                        setEditingLesson((prev) =>
                          prev
                            ? {
                                ...prev,
                                attachmentUrl: url,
                                attachmentName: originalName,
                              }
                            : null,
                        );
                      },
                    );
                    e.target.value = "";
                  }}
                />
              </label>
              <label className="flex cursor-pointer items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50/50 px-3.5 py-2 text-[13px] font-bold text-emerald-900">
                <input
                  type="checkbox"
                  checked={editingLesson.isFreePreview}
                  onChange={(e) =>
                    setEditingLesson((prev) =>
                      prev ? { ...prev, isFreePreview: e.target.checked } : null,
                    )
                  }
                  className="h-4 w-4 accent-emerald-600"
                />
                <span>Cho phép học thử miễn phí</span>
              </label>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setEditingLesson(null)}
                  className="cursor-pointer rounded-xl border border-[rgba(190,75,102,0.22)] px-4 py-2 text-[13.5px] font-bold text-[#593D46]"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  className="btn-shimmer inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-[#BE4B66] px-5 py-2 text-[13.5px] font-bold text-white hover:bg-[#A63A54]"
                >
                  <Save className="h-4 w-4" />
                  <span>Lưu bài giảng</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      ) : null}

      {/* CREATE STUDENT MODAL */}
      {createStudentOpen ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="create-student-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#3B232B]/40 p-4 backdrop-blur-xs"
          onClick={(e) => {
            if (e.target === e.currentTarget) setCreateStudentOpen(false);
          }}
        >
          <div className="editorial-card w-full max-w-md overflow-hidden rounded-[24px] bg-[#FFFDFB]">
            <div className="flex items-center justify-between border-b border-[rgba(190,75,102,0.14)] bg-[#FCEEF2]/85 px-6 py-4">
              <h3
                id="create-student-title"
                className="font-sans text-[18px] font-bold text-[#3B232B]"
              >
                Cấp tài khoản học sinh mới
              </h3>
              <button
                type="button"
                onClick={() => setCreateStudentOpen(false)}
                aria-label="Đóng hộp thoại"
                className="cursor-pointer rounded-full p-1 text-[#593D46] hover:bg-white"
              >
                <X className="h-4.5 w-4.5" />
              </button>
            </div>

            <form onSubmit={handleCreateStudent} className="space-y-4 p-6">
              <div>
                <label
                  htmlFor="new-stu-name"
                  className="block text-[13.5px] font-bold text-[#3B232B]"
                >
                  Họ tên học sinh <span className="text-[#BE4B66]">*</span>
                </label>
                <input
                  id="new-stu-name"
                  type="text"
                  required
                  value={newFullName}
                  onChange={(e) => setNewFullName(e.target.value)}
                  placeholder="Ví dụ: Lê Nguyễn Hoàng Ngân"
                  className="mt-1 w-full rounded-xl border border-[rgba(190,75,102,0.22)] bg-[#FCF9F7] px-3.5 py-2.5 text-[14.5px] font-medium text-[#3B232B]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label
                    htmlFor="new-stu-user"
                    className="block text-[13.5px] font-bold text-[#3B232B]"
                  >
                    Username <span className="text-[#BE4B66]">*</span>
                  </label>
                  <input
                    id="new-stu-user"
                    type="text"
                    required
                    value={newUsername}
                    onChange={(e) => setNewUsername(e.target.value)}
                    placeholder="hoangngan2k9"
                    className="mt-1 w-full rounded-xl border border-[rgba(190,75,102,0.22)] bg-[#FCF9F7] px-3.5 py-2.5 text-[14.5px] font-medium text-[#3B232B]"
                  />
                </div>
                <div>
                  <label
                    htmlFor="new-stu-phone"
                    className="block text-[13.5px] font-bold text-[#3B232B]"
                  >
                    SĐT (hiện Watermark)
                  </label>
                  <input
                    id="new-stu-phone"
                    type="tel"
                    value={newPhone}
                    onChange={(e) => setNewPhone(e.target.value)}
                    placeholder="0905 xxx xxx"
                    className="mt-1 w-full rounded-xl border border-[rgba(190,75,102,0.22)] bg-[#FCF9F7] px-3.5 py-2.5 text-[14.5px] font-medium text-[#3B232B]"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="new-stu-grade"
                  className="block text-[13.5px] font-bold text-[#3B232B]"
                >
                  Khối lớp
                </label>
                <input
                  id="new-stu-grade"
                  type="text"
                  value={newGrade}
                  onChange={(e) => setNewGrade(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-[rgba(190,75,102,0.22)] bg-[#FCF9F7] px-3.5 py-2.5 text-[14.5px] font-medium text-[#3B232B]"
                />
              </div>

              <div>
                <p className="text-[13.5px] font-bold text-[#3B232B]">
                  Mở quyền khóa học:
                </p>
                <div className="mt-2 flex flex-wrap gap-2">
                  {courses.map((course) => {
                    const checked = newSelectedSlugs.includes(course.slug);
                    return (
                      <button
                        key={course.id}
                        type="button"
                        onClick={() =>
                          setNewSelectedSlugs((prev) =>
                            checked
                              ? prev.filter((x) => x !== course.slug)
                              : [...prev, course.slug],
                          )
                        }
                        className={`cursor-pointer rounded-full px-3 py-1.5 text-[12.5px] font-bold ${
                          checked
                            ? "bg-[#BE4B66] text-[#FFFDFB]"
                            : "border border-[rgba(190,75,102,0.2)] bg-[#FCF9F7] text-[#593D46]"
                        }`}
                      >
                        {checked ? "✓ " : "+ "}
                        {course.cohortTag}
                      </button>
                    );
                  })}
                </div>
              </div>

              <button
                type="submit"
                className="btn-shimmer w-full cursor-pointer rounded-xl bg-[#BE4B66] px-5 py-3 text-[15px] font-bold text-[#FFFDFB] hover:bg-[#A63A54]"
              >
                Tạo tài khoản &amp; Sinh mật khẩu tự động
              </button>
            </form>
          </div>
        </div>
      ) : null}
    </div>
  );
}
