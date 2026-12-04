import type { Metadata } from "next";
import About from "@/components/home/About";
import Brands from "@/components/home/Brands";
import CallToAction from "@/components/home/CalltoAction";
import Expertise from "@/components/home/Expertise";
import Hero from "@/components/home/Hero";
import CoreValues from "@/components/home/OurCoreValues";
import Services from "@/components/home/Services";
import WhyChooseUs from "@/components/home/WhyChooseUs";

export const metadata: Metadata = {
  title: "Best Equipment Rental Company in Saudi Arabia | Reliable",
  description:
    "Looking for the best equipment rental company in Saudi Arabia? Get reliable equipment rental solutions with quality machinery and flexible rental options.",
  alternates: {
    canonical: "https://www.himmat.com.sa/",
  },
  openGraph: {
    type: "website",
    title: "Best Equipment Rental Company in Saudi Arabia | Himmat",
    description:
      "Looking for reliable equipment rental in Saudi Arabia? Himmat provides quality machinery and flexible rental solutions for construction and industrial projects.",
    url: "https://www.himmat.com.sa/",
    siteName: "Himmat Contracting Company",
    locale: "en_US",
    images: [
      {
        url: "https://www.himmat.com.sa/assets/images/og-image.jpg",
        alt: "Himmat Equipment Rental Services in Saudi Arabia",
      },
    ],
  },
};

const homeSchema = {
  "@context": "https://schema.org",
  "@type": "Organization",
  "name": "Himmat Contracting Company",
  "url": "https://www.himmat.com.sa/",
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

export default function HomePage() {
  return (
    <main>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(homeSchema) }}
      />
      <Hero />
      <About />
      <Services />
      <Expertise />
      <WhyChooseUs />
      <CoreValues />
      <CallToAction />
      <Brands />
    </main>
  );
}
