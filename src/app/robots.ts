import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://kacyazar.com.tr";
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: ["/yonetim/", "/giris", "/kayit", "/auth/", "/kaydedilenler"],
      },
    ],
    sitemap: `${baseUrl}/sitemap.xml`,
  };
}
