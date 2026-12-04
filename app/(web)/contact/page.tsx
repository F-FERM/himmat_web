import type { Metadata } from "next";
import ContactBanner from "@/components/contact/ContactBanner";
import ContactSection from "@/components/contact/ContactSection";

export const metadata: Metadata = {
  title: "Contact Us | Himmat Contracting Company",
  description:
    "Get in touch with Himmat Contracting Company for equipment rental, construction engineering, manpower supply, and industrial solutions in Saudi Arabia.",
  alternates: {
    canonical: "https://www.himmat.com.sa/contact",
  },
  openGraph: {
    type: "website",
    title: "Contact Us | Himmat Contracting Company",
    description:
      "Get in touch with Himmat Contracting Company for equipment rental, construction engineering, manpower supply, and industrial solutions in Saudi Arabia.",
    url: "https://www.himmat.com.sa/contact",
    siteName: "Himmat Contracting Company",
    locale: "en_US",
  },
};

const contactSchema = {
  "@context": "https://schema.org",
  "@type": "Organization",
  "name": "Himmat Contracting Company",
  "url": "https://www.himmat.com.sa/contact",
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

export default function ContactPage() {
  return (
    <main>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(contactSchema) }}
      />
      <ContactBanner />
      <ContactSection />
    </main>
  );
}
