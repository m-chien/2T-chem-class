import { Suspense } from "react";
import { StorybookHeader } from "@/components/storybook/StorybookHeader";
import { StorybookFooter } from "@/components/storybook/StorybookFooter";
import { QuizRunnerClient } from "@/components/quiz/QuizRunnerClient";

export default async function QuizRunnerPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  return (
    <div className="flex min-h-screen flex-col bg-[#FCF9F7]">
      <StorybookHeader />
      <div className="flex-1">
        <Suspense
          fallback={
            <div className="flex min-h-[60vh] items-center justify-center font-sans text-[15px] font-semibold text-[#593D46]">
              Đang mở đề luyện thi 3 phần...
            </div>
          }
        >
          <QuizRunnerClient slug={slug} />
        </Suspense>
      </div>
      <StorybookFooter />
    </div>
  );
}
