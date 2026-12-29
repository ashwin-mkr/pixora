import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Resizeora — Free Image, PDF & QR Tools",
    short_name: "Resizeora",
    description:
      "Fast, private browser-based tools to compress, resize, convert images, merge PDFs, remove backgrounds, and create QR codes.",
    start_url: "/",
    display: "standalone",
    background_color: "#070b14",
    theme_color: "#070b14",
    icons: [
      {
        src: "/icon-192.png",
        sizes: "192x192",
        type: "image/png",
      },
      {
        src: "/icon-512.png",
        sizes: "512x512",
        type: "image/png",
      },
    ],
  };
}
