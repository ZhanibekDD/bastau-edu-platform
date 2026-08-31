import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "OQY BALAM — начальная школа без пробелов",
    short_name: "OQY BALAM",
    description: "Диагностика и помощь детям 1–4 классов в Алматы",
    start_url: "/ru",
    display: "standalone",
    background_color: "#f7f2e8",
    theme_color: "#17352f",
    lang: "ru-KZ",
    icons: [{ src: "/icon.svg", sizes: "any", type: "image/svg+xml" }]
  };
}
