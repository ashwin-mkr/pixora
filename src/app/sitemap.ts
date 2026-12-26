import type { MetadataRoute } from "next";

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = "https://pixora.in";
  const routes = [
    "",
    "/image-compressor",
    "/image-resizer",
    "/image-converter",
    "/pdf-merge",
    "/jpg-to-pdf",
    "/bg-remover",
    "/qr-generator",
    "/about",
    "/privacy",
    "/terms",
    "/contact",
  ];

  return routes.map((route) => ({
    url: `${baseUrl}${route}`,
    lastModified: new Date(),
    changeFrequency: route === "" ? "weekly" : "monthly",
    priority: route === "" ? 1.0 : 0.8,
  }));
}
