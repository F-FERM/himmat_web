import type { Metadata } from "next";
import AboutExpertise from "@/components/about/AboutExpertise";
import AboutWhyChooseUs from "@/components/about/AboutWhyChooseUs";
import AboutIntro from "@/components/about/BuiltProgress";
import AboutBanner from "@/components/about/Hero";
import CallToAction from "@/components/home/CalltoAction";

export const metadata: Metadata = {
  title: "Best Construction Company in Saudi Arabia | Himmat",
  description:
    "Looking for the best construction company in Saudi Arabia? Himmat offers reliable construction services with quality workmanship and professional project management",
  alternates: {
    canonical: "https://himmat.com.sa/about",
  },
  openGraph: {
    type: "website",
    title: "Best Construction Company in Saudi Arabia | Himmat",
    description:
      "Looking for the best construction company in Saudi Arabia? Himmat offers reliable construction services with quality workmanship and professional project management",
    url: "https://himmat.com.sa/about",
    siteName: "Himmat Contracting Company",
    locale: "en_US",
  },
};

const aboutSchema = {
  "@context": "https://schema.org",
  "@type": "Organization",
  "name": "Himmat Contracting Company",
  "url": "https://www.himmat.com.sa/about",
  "logo": "https://www.himmat.com.sa/_next/static/media/logo.37qyp2ceczd-4.svg",
  "alternateName": "Himmat",
  "sameAs": [
    "https://www.instagram.com/himmatcontracting?igsh=aWk0bmE3NHdtOThy",
    "https://www.facebook.com/people/Himmat-Contracting/pfbid02FKmBRyAZpav91vzEWJon7WKdKrBWHYh5hFxJ7FTpyvfoUkcHeHYdZx6CxBKw3aRUl/"
  ],
  "contactPoint": [
    {
      "@type": "ContactPoint",
      "telephone": "+966 54 926 2880",
      "contactType": "customer service",
      "email": "info@himmat.com.sa",
      "areaServed": "SA"
    }
  ]
};

export default function AboutPage() {
  return (
    <main>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(aboutSchema) }}
      />
      <AboutBanner />
      <AboutIntro />
      <AboutExpertise />
      <CallToAction />
      <AboutWhyChooseUs />
    </main>
  );
}
