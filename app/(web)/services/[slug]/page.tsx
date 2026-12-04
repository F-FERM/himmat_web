import type { Metadata } from "next";
import ServicePageClient from "@/components/services/ServicePageClient";
import { SERVICE_META_MAP } from "@/lib/serviceMetadata";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const meta = SERVICE_META_MAP[slug];

  if (!meta) {
    return {
      title: "Services | Himmat Contracting Company",
      description: "Explore our range of services offered across Saudi Arabia.",
    };
  }

  return {
    title: meta.title,
    description: meta.description,
    alternates: {
      canonical: meta.canonical,
    },
    openGraph: {
      type: "website",
      title: meta.title,
      description: meta.description,
      url: meta.canonical,
      siteName: "Himmat Contracting Company",
      locale: "en_US",
    },
  };
}

export default async function ServicePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  return <ServicePageClient slug={slug} />;
}
