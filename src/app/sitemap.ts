import type { MetadataRoute } from "next";
import { editorialArticles } from "@/data/articles";
import { calculators } from "@/data/calculators";
import { categories } from "@/data/categories";

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://kacyazar.com.tr";
  const staticPages = [
    "",
    "/hesaplamalar",
    "/yazilar",
    "/hakkimizda",
    "/iletisim",
    "/gizlilik",
    "/cerezler",
    "/kullanim-kosullari",
    "/hesaplama-yontemleri",
    "/sss",
  ];

  return [
    ...staticPages.map((path) => ({
      url: `${baseUrl}${path}`,
      changeFrequency: path === "" ? "daily" as const : "weekly" as const,
      priority: path === "" ? 1 : 0.7,
    })),
    ...categories.map((category) => ({
      url: `${baseUrl}/kategori/${category.slug}`,
      changeFrequency: "weekly" as const,
      priority: 0.7,
    })),
    ...calculators.map((calculator) => ({
      url: `${baseUrl}/hesapla/${calculator.slug}`,
      changeFrequency: "weekly" as const,
      priority: calculator.live ? 0.9 : 0.3,
    })),
    ...editorialArticles.map((article) => ({
      url: `${baseUrl}/yazilar/${article.slug}`,
      lastModified: new Date(article.publishedAt),
      changeFrequency: "monthly" as const,
      priority: 0.8,
    })),
  ];
}
