import { StorybookHeader } from "@/components/storybook/StorybookHeader";
import { StorybookLandingClient } from "@/components/storybook/StorybookLandingClient";
import { StorybookFooter } from "@/components/storybook/StorybookFooter";
import { MAGIC_ROOM_COURSES, MAGIC_STATIONS } from "@/data/storybook-data";
import { LANDING_FAQ_ITEMS, SITE_NAME, SITE_URL } from "@/lib/seo";

const STRUCTURED_DATA = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "EducationalOrganization",
      "@id": `${SITE_URL}/#organization`,
      name: SITE_NAME,
      alternateName: "2T Chem Class",
      url: SITE_URL,
      logo: `${SITE_URL}/icon.svg`,
      image: `${SITE_URL}/images/banner-2t-chem.png`,
      telephone: "+84-778-666-762",
      email: MAGIC_STATIONS.direct.email,
      description:
        "Lớp học Hóa học 9, 10, 11, 12 cùng GV. Huỳnh Thị Thu Thảo – Chuyên trị mất gốc Hóa & Luyện thi 9+ tại Đà Nẵng và Online toàn quốc.",
      address: {
        "@type": "PostalAddress",
        streetAddress: "391/40 Trần Cao Vân, Thanh Khê",
        addressLocality: "Đà Nẵng",
        addressCountry: "VN",
      },
      sameAs: [
        MAGIC_STATIONS.facebook.href,
        MAGIC_STATIONS.tiktok.href,
        MAGIC_STATIONS.youtube.href,
      ],
      founder: {
        "@type": "Person",
        name: "Huỳnh Thị Thu Thảo",
        jobTitle: "Giáo viên Hóa học",
        image: `${SITE_URL}/images/co-thao-avatar.jpg`,
      },
    },
    {
      "@type": "WebSite",
      "@id": `${SITE_URL}/#website`,
      url: SITE_URL,
      name: SITE_NAME,
      inLanguage: "vi-VN",
      publisher: { "@id": `${SITE_URL}/#organization` },
    },
    {
      "@type": "ItemList",
      name: "Các lớp học Hóa học & KHTN tại 2T Chem Class",
      itemListElement: MAGIC_ROOM_COURSES.map((course, idx) => ({
        "@type": "ListItem",
        position: idx + 1,
        item: {
          "@type": "Course",
          name: course.roomTitle,
          description: course.description,
          provider: { "@id": `${SITE_URL}/#organization` },
        },
      })),
    },
    {
      "@type": "FAQPage",
      mainEntity: LANDING_FAQ_ITEMS.map((faq) => ({
        "@type": "Question",
        name: faq.question,
        acceptedAnswer: {
          "@type": "Answer",
          text: faq.answer,
        },
      })),
    },
  ],
};

export default function HomePage() {
  return (
    <div className="flex min-h-screen flex-col bg-[#FCF9F7]">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(STRUCTURED_DATA) }}
      />
      <StorybookHeader />
      <div className="flex-1">
        <StorybookLandingClient />
      </div>
      <StorybookFooter />
    </div>
  );
}
