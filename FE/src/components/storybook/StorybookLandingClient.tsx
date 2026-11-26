"use client";

import { useEffect, useState } from "react";
import { MotionConfig } from "framer-motion";
import {
  BRAND_IMAGES,
  ENCHANTED_SCROLLS,
  MAGIC_ROOM_COURSES,
  POSTER_SHOWCASE,
  type EnchantedScrollExam,
  type MagicRoomCourse,
  type PosterShowcaseItem,
} from "@/data/storybook-data";
import { apiFetch } from "@/lib/api";
import { ScrollProgressBar } from "@/components/motion/StorybookMotion";
import { HeroStorybook } from "@/components/storybook/HeroStorybook";
import { WishJarMilestones } from "@/components/storybook/WishJarMilestones";
import { MagicRoomsSection } from "@/components/storybook/MagicRoomsSection";
import { EnchantedShelf } from "@/components/storybook/EnchantedShelf";
import { LoveLetterBoard } from "@/components/storybook/LoveLetterBoard";
import { ParentFaqSection } from "@/components/storybook/ParentFaqSection";
import { FloatingMagicMenu } from "@/components/storybook/FloatingMagicMenu";
import {
  EnchantedScrollModal,
  LoveLetterModal,
  PosterLightboxModal,
  RoomSyllabusModal,
} from "@/components/storybook/StorybookModals";

interface LandingApiResponse {
  siteConfig?: {
    academicYear: string;
    teacherAvatarUrl: string;
    mainBannerUrl: string;
  } | null;
  posters?: Array<{
    id: string;
    title: string;
    subtitle?: string | null;
    badge?: string | null;
    imageUrl: string;
    academicYear: string;
    kind: string;
  }>;
  courses?: Array<{
    id: string;
    slug: string;
    title: string;
    subtitle?: string | null;
    description?: string | null;
    grade: "GRADE_12" | "GRADE_11" | "GRADE_10" | "KHTN";
    cohortTag?: string | null;
    schedule?: string | null;
    thumbnailUrl?: string | null;
    academicYear?: string | null;
  }>;
  exams?: Array<{
    id: string;
    code: string;
    title: string;
    grade: "GRADE_12" | "GRADE_11" | "GRADE_10" | "KHTN";
    category: string;
    categoryLabel?: string | null;
    questionCount: number;
    durationMin: number;
    description?: string | null;
    pdfUrl?: string | null;
    isFeatured: boolean;
  }>;
}

const GRADE_META: Record<
  "GRADE_12" | "GRADE_11" | "GRADE_10" | "KHTN",
  { label: string; shortTab: string; badge: string; tone: EnchantedScrollExam["bookmarkTone"]; seal: string }
> = {
  GRADE_12: {
    label: "Hóa 12",
    shortTab: "Lớp 12",
    badge: "Hóa 12 · Luyện thi THPT",
    tone: "rose",
    seal: "R–COO–R'",
  },
  GRADE_11: {
    label: "Hóa 11",
    shortTab: "Lớp 11",
    badge: "Hóa 11 · Chương trình mới",
    tone: "champagne",
    seal: "pH",
  },
  GRADE_10: {
    label: "Hóa 10",
    shortTab: "Lớp 10",
    badge: "Hóa 10 · Xây gốc",
    tone: "lavender",
    seal: "e⁻",
  },
  KHTN: {
    label: "KHTN 8–9",
    shortTab: "Lớp 9 · KHTN",
    badge: "KHTN 8–9 · Nền tảng",
    tone: "plum",
    seal: "H₂O",
  },
};

export function StorybookLandingClient() {
  const [letterOpen, setLetterOpen] = useState(false);
  const [letterRoom, setLetterRoom] = useState<string | undefined>(undefined);
  const [activeRoom, setActiveRoom] = useState<MagicRoomCourse | null>(null);
  const [activeScroll, setActiveScroll] = useState<EnchantedScrollExam | null>(
    null,
  );
  const [zoomPoster, setZoomPoster] = useState<{
    src: string;
    alt: string;
    title: string;
  } | null>(null);

  // Dynamic yearly media & catalog hydrated from BE (/api/public/landing)
  const [academicYear, setAcademicYear] = useState("2026 – 2027");
  const [teacherAvatarUrl, setTeacherAvatarUrl] = useState(
    BRAND_IMAGES.teacherAvatar,
  );
  const [mainBannerUrl, setMainBannerUrl] = useState(BRAND_IMAGES.mainBanner);
  const [posters, setPosters] = useState<PosterShowcaseItem[]>(POSTER_SHOWCASE);
  const [courses, setCourses] =
    useState<MagicRoomCourse[]>(MAGIC_ROOM_COURSES);
  const [exams, setExams] = useState<EnchantedScrollExam[]>(ENCHANTED_SCROLLS);

  useEffect(() => {
    let active = true;
    apiFetch<LandingApiResponse>("/api/public/landing")
      .then((data) => {
        if (!active) return;

        if (data.siteConfig) {
          if (data.siteConfig.academicYear) {
            setAcademicYear(data.siteConfig.academicYear);
          }
          if (data.siteConfig.teacherAvatarUrl) {
            setTeacherAvatarUrl(data.siteConfig.teacherAvatarUrl);
          }
          if (data.siteConfig.mainBannerUrl) {
            setMainBannerUrl(data.siteConfig.mainBannerUrl);
          }
        }

        if (data.posters && data.posters.length > 0) {
          const mappedPosters: PosterShowcaseItem[] = data.posters.map(
            (p, idx) => ({
              id: p.id,
              title: p.title,
              subtitle: p.subtitle || `Thông báo năm học ${p.academicYear}`,
              badge: p.badge || p.academicYear,
              imageSrc: p.imageUrl,
              imageAlt: p.title,
              aspectClass: idx === 0 ? "aspect-[3/2]" : "aspect-[4/5]",
            }),
          );
          setPosters(mappedPosters);
        }

        if (data.courses && data.courses.length > 0) {
          const mergedCourses: MagicRoomCourse[] = data.courses.map((c) => {
            const base =
              MAGIC_ROOM_COURSES.find((m) => m.slug === c.slug) ??
              MAGIC_ROOM_COURSES.find((m) => m.grade === c.grade);
            const meta = GRADE_META[c.grade] ?? GRADE_META.GRADE_12;
            const cohortText = c.cohortTag ? ` · ${c.cohortTag}` : "";
            return {
              id: c.id,
              slug: c.slug,
              shortTabLabel: `${meta.shortTab}${cohortText}`,
              alchemyBadge: base?.alchemyBadge ?? meta.badge,
              roomTitle: c.title,
              enchantedSubtitle:
                c.subtitle ||
                base?.enchantedSubtitle ||
                "Hiểu bản chất môn Hóa và bứt phá điểm số cùng Cô Thảo",
              grade: c.grade,
              giftTagLabel: c.cohortTag
                ? `Khóa ${c.cohortTag}`
                : base?.giftTagLabel ?? "Khai giảng mới",
              giftTagSub:
                c.academicYear || base?.giftTagSub || "Tặng sổ tay viết tay",
              schedule:
                c.schedule ||
                base?.schedule ||
                "Liên hệ Zalo Cô Thảo để xem ca học phù hợp",
              description:
                c.description ||
                base?.description ||
                "Lộ trình học Hóa bài bản cùng Cô Huỳnh Thị Thu Thảo.",
              posterImage:
                c.thumbnailUrl ||
                base?.posterImage ||
                BRAND_IMAGES.schedulePoster,
              posterCaption: `Lịch học ${c.title} – Năm học ${c.academicYear || data.siteConfig?.academicYear || "2026–2027"}`,
              cardHighlights: base?.cardHighlights ?? [
                "Giảng chậm, hiểu sâu bản chất – hết sợ mất gốc môn Hóa",
                "Tài liệu & sơ đồ phản ứng viết tay riêng do Cô Thảo biên soạn",
                "Kèm sát sĩ số nhỏ, hỗ trợ hỏi bài 1–1 mỗi ngày qua Zalo",
              ],
              magicPerks: base?.magicPerks ?? [
                "Hệ thống bài giảng HD lưu trữ trọn năm để ôn lại trước kì thi",
                "Tặng kèm bộ tài liệu và đề ôn tập sát cấu trúc đề thi mới",
              ],
              syllabusChapters: base?.syllabusChapters ?? [
                "Học kỳ I: Nắm chắc nền tảng kiến thức trọng tâm & dạng bài cơ bản",
                "Học kỳ II: Nâng cao tư duy vận dụng và tổng ôn luyện đề 8+, 9+",
              ],
              doorLink: base?.doorLink ?? "https://m.me/2tchemclass",
            };
          });
          setCourses(mergedCourses);
        }

        if (data.exams && data.exams.length > 0) {
          const mappedExams: EnchantedScrollExam[] = data.exams.map((ex) => {
            const base = ENCHANTED_SCROLLS.find((e) => e.code === ex.code);
            const meta = GRADE_META[ex.grade] ?? GRADE_META.GRADE_12;
            return {
              id: ex.id,
              code: ex.code,
              title: ex.title,
              shortSpineLabel: base?.shortSpineLabel ?? ex.code,
              grade: ex.grade,
              gradeLabel: meta.label,
              categoryLabel:
                ex.categoryLabel || base?.categoryLabel || "Ôn tập",
              questionCount: ex.questionCount || 28,
              durationMin: ex.durationMin || 50,
              bookmarkTone: base?.bookmarkTone ?? meta.tone,
              sealSymbol: base?.sealSymbol ?? meta.seal,
              updatedLabel:
                base?.updatedLabel ||
                `Năm học ${data.siteConfig?.academicYear || "2026–2027"}`,
              description:
                ex.description ||
                base?.description ||
                "Đề ôn tập chuẩn cấu trúc mới kèm hướng dẫn giải chi tiết của Cô Thảo.",
              isFeatured: ex.isFeatured,
              pdfUrl: ex.pdfUrl,
            };
          });
          setExams(mappedExams);
        }
      })
      .catch(() => {
        // BE đang offline -> giữ nguyên dữ liệu tĩnh đẹp sẵn có
      });

    return () => {
      active = false;
    };
  }, []);

  function openLetterModal(defaultRoom?: string) {
    setLetterRoom(defaultRoom);
    setLetterOpen(true);
  }

  return (
    <MotionConfig reducedMotion="user">
      <ScrollProgressBar />

      <main>
        <HeroStorybook
          onOpenLetterModal={openLetterModal}
          photoSrc={teacherAvatarUrl}
        />
        <WishJarMilestones />
        <MagicRoomsSection
          academicYear={academicYear}
          mainBannerUrl={mainBannerUrl}
          courses={courses}
          posters={posters}
          onInspectRoom={setActiveRoom}
          onOpenLetterModal={openLetterModal}
          onZoomPoster={setZoomPoster}
        />
        <EnchantedShelf exams={exams} onOpenScroll={setActiveScroll} />
        <LoveLetterBoard
          onOpenLetterModal={() =>
            openLetterModal("Lớp học trực tiếp tại Đà Nẵng (Hóa & KHTN 9)")
          }
        />
        <ParentFaqSection onOpenLetterModal={() => openLetterModal()} />
      </main>

      <FloatingMagicMenu />

      <LoveLetterModal
        open={letterOpen}
        defaultRoom={letterRoom}
        courses={courses}
        teacherAvatarUrl={teacherAvatarUrl}
        onClose={() => setLetterOpen(false)}
      />
      <RoomSyllabusModal
        course={activeRoom}
        onClose={() => setActiveRoom(null)}
        onOpenLetter={openLetterModal}
        onZoomPoster={setZoomPoster}
      />
      <EnchantedScrollModal
        scroll={activeScroll}
        onClose={() => setActiveScroll(null)}
      />
      <PosterLightboxModal
        poster={zoomPoster}
        onClose={() => setZoomPoster(null)}
      />
    </MotionConfig>
  );
}
