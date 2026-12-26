import type { MetadataRoute } from "next";

/** Makes formlq installable: an icon on the home screen that opens full screen, without the browser bar. */
export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/",
    name: "formlq — математика до НМТ",
    short_name: "formlq",
    description: "Тести НМТ, підготовка по темах, домашні від викладача й дошка для уроків математики.",
    lang: "uk",
    dir: "ltr",
    // Signed-out visitors land on the login page from here and come back after.
    start_url: "/dashboard",
    scope: "/",
    display: "standalone",
    orientation: "any",
    background_color: "#eef0f0",
    theme_color: "#eef0f0",
    categories: ["education"],
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/icons/maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
    shortcuts: [
      { name: "Підготовка НМТ", url: "/dashboard/topics", icons: [{ src: "/icons/icon-192.png", sizes: "192x192" }] },
      { name: "Тести", url: "/dashboard/tests", icons: [{ src: "/icons/icon-192.png", sizes: "192x192" }] },
    ],
  };
}
