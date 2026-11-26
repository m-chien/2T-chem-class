"use client";

import { WISH_MILESTONES } from "@/data/storybook-data";
import { StaggerGroup, StaggerItem } from "@/components/motion/StorybookMotion";

/**
 * Open Editorial Typographic Ledger (No 4 Repetitive Cards)
 */
export function WishJarMilestones() {
  return (
    <section
      aria-label="Con số nổi bật của 2T Chem Class"
      className="border-y border-[rgba(190,75,102,0.14)] bg-[#FDF2F5]/65"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <StaggerGroup
          staggerDelay={0.08}
          className="grid grid-cols-2 lg:grid-cols-4"
        >
          {WISH_MILESTONES.map((item, idx) => (
            <StaggerItem
              key={item.id}
              className={`px-3.5 py-5 sm:px-7 sm:py-8 lg:py-9 ${
                idx % 2 === 1 ? "border-l border-[rgba(190,75,102,0.14)]" : ""
              } ${
                idx >= 2
                  ? "border-t border-[rgba(190,75,102,0.14)] lg:border-t-0"
                  : ""
              } ${
                idx === 2 ? "lg:border-l lg:border-[rgba(190,75,102,0.14)]" : ""
              }`}
            >
              {/* LORA SERIF BIG NUMERAL */}
              <p className="font-serif text-[25px] leading-none font-bold tracking-normal text-[#BE4B66] sm:text-[36px]">
                {item.highlight}
              </p>
              <h3 className="mt-1.5 font-sans text-[14px] leading-snug font-bold tracking-normal text-[#3B232B] sm:mt-2.5 sm:text-[16px]">
                {item.title}
              </h3>
              <p className="mt-0.5 font-sans text-[12.5px] leading-snug font-medium text-[#593D46] sm:mt-1 sm:text-[14.5px] sm:leading-relaxed">
                {item.caption}
              </p>
            </StaggerItem>
          ))}
        </StaggerGroup>
      </div>
    </section>
  );
}
