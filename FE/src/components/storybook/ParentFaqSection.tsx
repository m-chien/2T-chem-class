"use client";

import { useState } from "react";
import { ChevronDown, HelpCircle, MessageCircle } from "lucide-react";
import { LANDING_FAQ_ITEMS } from "@/lib/seo";
import { RevealSection } from "@/components/motion/StorybookMotion";

interface ParentFaqSectionProps {
  onOpenLetterModal: () => void;
}

export function ParentFaqSection({
  onOpenLetterModal,
}: ParentFaqSectionProps) {
  const [openIndex, setOpenIndex] = useState<number>(0);

  return (
    <section
      id="cau-hoi-thuong-gap"
      aria-labelledby="faq-heading"
      className="relative scroll-mt-20 border-t border-[rgba(190,75,102,0.12)] bg-[#FFFDFB] py-11 sm:scroll-mt-24 sm:py-16 lg:py-20"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:gap-12">
          <RevealSection className="lg:col-span-4">
            <p className="inline-flex items-center gap-1.5 font-sans text-[13px] font-bold text-[#A63A54] sm:text-[14px]">
              <HelpCircle className="h-4 w-4" aria-hidden="true" />
              <span>Giải đáp cho Phụ huynh &amp; Học sinh</span>
            </p>
            <h2
              id="faq-heading"
              className="mt-1 text-balance font-serif text-[24px] leading-snug font-bold text-[#3B232B] sm:mt-1.5 sm:text-[32px]"
            >
              Câu hỏi thường gặp về 2T Chem Class
            </h2>
            <p className="mt-2 font-sans text-[14px] leading-relaxed font-medium text-[#593D46] sm:text-[15px]">
              Những điều phụ huynh và các bạn học sinh Lớp 9, 10, 11, 12 thường hỏi trước khi bắt đầu học cùng Cô Thảo.
            </p>

            <button
              type="button"
              onClick={onOpenLetterModal}
              className="btn-shimmer mt-4 inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl border border-[rgba(190,75,102,0.28)] bg-[#FCEEF2]/80 px-4 py-2.5 text-[14px] font-bold text-[#A63A54] transition-colors hover:bg-[#BE4B66] hover:text-[#FFFDFB] sm:mt-6 sm:w-auto"
            >
              <MessageCircle className="h-4 w-4" aria-hidden="true" />
              <span>Đặt câu hỏi riêng cho Cô Thảo</span>
            </button>
          </RevealSection>

          <RevealSection delay={0.08} className="lg:col-span-8">
            <div className="divide-y divide-[rgba(190,75,102,0.12)] overflow-hidden rounded-[20px] border border-[rgba(190,75,102,0.16)] bg-[#FCF9F7]/70">
              {LANDING_FAQ_ITEMS.map((item, idx) => {
                const isOpen = openIndex === idx;
                return (
                  <div key={item.question} className="bg-[#FFFDFB]/85">
                    <h3>
                      <button
                        type="button"
                        aria-expanded={isOpen}
                        onClick={() => setOpenIndex(isOpen ? -1 : idx)}
                        className="flex w-full cursor-pointer items-center justify-between gap-3 px-4 py-3.5 text-left transition-colors hover:bg-[#FDF6F8]/70 sm:px-6 sm:py-4.5"
                      >
                        <span className="font-sans text-[14.5px] leading-snug font-bold text-[#3B232B] sm:text-[16px]">
                          {item.question}
                        </span>
                        <ChevronDown
                          className={`h-4.5 w-4.5 shrink-0 text-[#BE4B66] transition-transform duration-200 ${
                            isOpen ? "rotate-180" : ""
                          }`}
                          aria-hidden="true"
                        />
                      </button>
                    </h3>
                    {isOpen ? (
                      <div className="px-4 pt-0 pb-4 font-sans text-[13.5px] leading-relaxed font-medium text-[#593D46] sm:px-6 sm:pb-5 sm:text-[15px]">
                        {item.answer}
                      </div>
                    ) : null}
                  </div>
                );
              })}
            </div>
          </RevealSection>
        </div>
      </div>
    </section>
  );
}
