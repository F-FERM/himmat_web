"use client";

import { useEffect, useState } from "react";
import api from "@/lib/axios";
import PageBanner, { PageBannerSkeleton } from "@/components/services/Hero";
import ServiceDetail, { ServiceDetailSkeleton } from "@/components/services/ServiceDetail";
import GallerySlider from "@/components/services/GallerySlider";
import CallToAction from "@/components/home/CalltoAction";
import ServiceWhyChooseUs, { ApiWhyChooseUs } from "@/components/services/ServiceWhychooseUs";
import ServiceExpertise, { ApiExpertise } from "@/components/services/ServiceExpertise";
import { SERVICE_META_MAP } from "@/lib/serviceMetadata";

const IMAGE_BASE_URL = process.env.NEXT_PUBLIC_BASE_URL || "";

type ApiService = {
  slug?: string;
  hero?: {
    title?: string;
    image?: string;
    imageAlt?: string;
    breadcrumbHome?: string;
    breadcrumbHomeLink?: string;
    breadcrumbCurrent?: string;
  };
  content?: {
    title?: string;
    description?: string;
    images?: { url: string; alt?: string }[];
  };
  expertise?: ApiExpertise;
  whyChooseUs?: ApiWhyChooseUs;
};

type ServiceData = {
  slug: string;
  banner: {
    title: string;
    image: string;
    breadcrumbs: { label: string; href: string }[];
  };
  detail: { title: string; paragraphs: string[] };
  gallery: { src: string; alt: string }[];
  expertise: ApiExpertise | null;
  whyChooseUs: ApiWhyChooseUs | null;
};

function resolveImage(path?: string): string {
  if (!path) return "";
  if (path.startsWith("http") || path.startsWith("data:")) return path;
  return `${IMAGE_BASE_URL}${path.startsWith("/") ? path : `/${path}`}`;
}

function mapService(data: ApiService | ApiService[], fallbackSlug: string): ServiceData {
  const doc = Array.isArray(data) ? data[0] : data;
  const slug = doc?.slug || fallbackSlug;
  const meta = SERVICE_META_MAP[slug];
  const hero = doc?.hero;
  const content = doc?.content;

  return {
    slug,
    banner: {
      title: meta?.h1 || hero?.title || content?.title || "Services",
      image: resolveImage(hero?.image),
      breadcrumbs: [
        { label: hero?.breadcrumbHome || "Home", href: hero?.breadcrumbHomeLink || "/" },
        { label: hero?.breadcrumbCurrent || "Services", href: `/services/${slug}` },
      ],
    },
    detail: {
      title: meta?.detailTitle || content?.title || hero?.title || "Delivering The Support Every Project Needs",
      paragraphs: (content?.description || "")
        .split(/\n{2,}/)
        .map((p) => p.trim())
        .filter(Boolean),
    },
    gallery: (content?.images || [])
      .filter((img) => img?.url)
      .map((img) => ({ src: resolveImage(img.url), alt: img.alt || content?.title || "Service image" })),
    expertise: doc?.expertise ?? null,
    whyChooseUs: doc?.whyChooseUs ?? null,
  };
}

export default function ServicePageClient({ slug }: { slug: string }) {
  const meta = SERVICE_META_MAP[slug];

  const [data, setData] = useState<ServiceData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    if (!slug) return;
    let cancelled = false;

    (async () => {
      try {
        setLoading(true);
        setError(false);
        const res = await api.get<ApiService | ApiService[]>(`/services/${slug}`);
        if (cancelled) return;
        setData(mapService(res.data, slug));
      } catch {
        if (!cancelled) {
          // Fallback to local metadata if API fails or isn't populated
          setData({
            slug,
            banner: {
              title: meta?.h1 || "Services",
              image: "",
              breadcrumbs: [
                { label: "Home", href: "/" },
                { label: "Services", href: `/services/${slug}` },
              ],
            },
            detail: {
              title: meta?.detailTitle || "Delivering The Support Every Project Needs",
              paragraphs: [],
            },
            gallery: [],
            expertise: null,
            whyChooseUs: null,
          });
          setError(false);
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [slug, meta]);

  if (loading) {
    return (
      <main>
        <PageBannerSkeleton />
        <ServiceDetailSkeleton />
      </main>
    );
  }

  if (error || !data) {
    return (
      <main className="flex min-h-[60vh] flex-col items-center justify-center px-5 text-center">
        <h1 className="text-2xl font-semibold text-[#195992] sm:text-3xl">Service not found</h1>
        <p className="mt-2 text-sm text-[#666666]">We couldn&apos;t load this service. Please try again later.</p>
      </main>
    );
  }

  return (
    <main>
      <PageBanner
        title={data.banner.title}
        image={data.banner.image}
        breadcrumbs={data.banner.breadcrumbs}
      />
      <ServiceDetail title={data.detail.title} paragraphs={data.detail.paragraphs} />
      {data.gallery.length > 0 && <GallerySlider key={data.slug} images={data.gallery} />}
      <ServiceExpertise key={`expertise-${data.slug}`} data={data.expertise} />
      <CallToAction
        headingTag={meta?.ctaHeadingTag}
        overrideTitle={meta?.ctaTitle}
        overrideSubtitle={meta?.ctaSubtitle}
      />
      <ServiceWhyChooseUs
        key={`why-${data.slug}`}
        data={data.whyChooseUs}
        headingTag={meta?.whyHeadingTag}
        overrideTagline={meta?.whyTagline}
        overrideTitle={meta?.whyTitle}
        skillHeadingTags={meta?.skillHeadingTags}
      />
    </main>
  );
}
