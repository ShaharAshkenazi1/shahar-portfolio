import type { MetadataRoute } from "next";
import { PROJECT_SLUGS } from "@/lib/projects";

const BASE_URL = "https://shahar-ashkenazi.com";

export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date();

  return [
    {
      url: BASE_URL,
      lastModified,
      changeFrequency: "monthly",
      priority: 1,
    },
    ...PROJECT_SLUGS.map((slug) => ({
      url: `${BASE_URL}/projects/${slug}`,
      lastModified,
      changeFrequency: "yearly" as const,
      priority: 0.8,
    })),
  ];
}
