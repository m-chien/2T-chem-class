import { StorybookHeader } from "@/components/storybook/StorybookHeader";
import { StorybookLandingClient } from "@/components/storybook/StorybookLandingClient";
import { StorybookFooter } from "@/components/storybook/StorybookFooter";

export default function HomePage() {
  return (
    <div className="flex min-h-screen flex-col bg-[#FCF9F7]">
      <StorybookHeader />
      <div className="flex-1">
        <StorybookLandingClient />
      </div>
      <StorybookFooter />
    </div>
  );
}
