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
        <QuizRunnerClient slug={slug} />
      </div>
      <StorybookFooter />
    </div>
  );
}
