import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "2T Chem Class – Cô Huỳnh Thị Thu Thảo",
    short_name: "2T Chem Class",
    description:
      "Lớp Hóa Cô Thu Thảo – Chuyên trị mất gốc & Luyện thi 9+ Hóa 9, 10, 11, 12 tại Đà Nẵng và Online toàn quốc.",
    start_url: "/",
    display: "standalone",
    background_color: "#FCF9F7",
    theme_color: "#BE4B66",
    lang: "vi",
    icons: [
      {
        src: "/icon.svg",
        sizes: "any",
        type: "image/svg+xml",
      },
    ],
  };
}
