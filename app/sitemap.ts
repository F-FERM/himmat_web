import type { MetadataRoute } from "next";

const BASE_URL = "https://www.himmat.com.sa";

const SERVICE_SLUGS = [
  "equipment-rental",
  "gypsum-works",
  "engineering-construction",
  "mep-works",
  "manpower-supply",
  "painting-putty-works",
  "materials-trading-manufacturing",
  "interior-exterior-work",
  "transportation-logistics",
  "flooring-works",
];

export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date();

  const staticPages: MetadataRoute.Sitemap = [
    {
      url: `${BASE_URL}/`,
      lastModified,
      changeFrequency: "daily",
      priority: 1.0,
    },
    {
      url: `${BASE_URL}/about`,
      lastModified,
      changeFrequency: "monthly",
      priority: 0.8,
    },
    {
      url: `${BASE_URL}/clients`,
      lastModified,
      changeFrequency: "monthly",
      priority: 0.7,
    },
    {
      url: `${BASE_URL}/contact`,
      lastModified,
      changeFrequency: "monthly",
      priority: 0.8,
    },
  ];

  const servicePages: MetadataRoute.Sitemap = SERVICE_SLUGS.map((slug) => ({
    url: `${BASE_URL}/services/${slug}`,
    lastModified,
    changeFrequency: "weekly",
    priority: 0.9,
  }));

  return [...staticPages, ...servicePages];
}
