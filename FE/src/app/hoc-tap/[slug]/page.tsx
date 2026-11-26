import { Suspense } from "react";
import { LMS_COURSES } from "@/data/lms-mock-data";
import { CourseClassroomClient } from "@/components/lms/CourseClassroomClient";

export default async function CourseClassroomPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const fallbackCourse = LMS_COURSES.find((c) => c.slug === slug) ?? null;

  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-[#FCF9F7] font-sans text-[15px] font-semibold text-[#593D46]">
          Đang mở phòng học...
        </div>
      }
    >
      <CourseClassroomClient slug={slug} fallbackCourse={fallbackCourse} />
    </Suspense>
  );
}
