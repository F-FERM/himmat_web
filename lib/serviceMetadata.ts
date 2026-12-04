export type ServiceMeta = {
  title: string;
  description: string;
  canonical: string;
  h1: string;
  detailTitle?: string;
  ctaTitle?: string;
  ctaSubtitle?: string;
  ctaHeadingTag?: "h2" | "h3" | "h4" | "h5";
  whyHeadingTag?: "h2" | "h3" | "h4" | "h5" | "h6";
  whyTagline?: string;
  whyTitle?: string;
  skillHeadingTags?: ("h2" | "h3" | "h4" | "h5" | "h6")[];
};

export const SERVICE_META_MAP: Record<string, ServiceMeta> = {
  "equipment-rental": {
    title: "Construction Equipment Rental in Saudi Arabia | Himmat",
    description:
      "Looking for construction equipment rental in Saudi Arabia? Himmat provides reliable machinery rental solutions with quality equipment for construction projects.",
    canonical: "https://himmat.com.sa/services/equipment-rental",
    h1: "Construction Equipment Rental In Saudi",
    detailTitle: "Delivering The Support Every Project Needs",
    ctaTitle: "Delivering Excellence Beyond Every Expectation",
    ctaHeadingTag: "h4",
    whyHeadingTag: "h5",
    whyTitle: "Built To Support Every Project With Confidence",
  },
  "gypsum-works": {
    title: "Gypsum Company in Saudi Arabia | Quality Solutions",
    description:
      "Looking for a reliable gypsum company in Saudi Arabia? Discover quality gypsum products and professional solutions for construction and interior finishing projects.",
    canonical: "https://himmat.com.sa/services/gypsum-works",
    h1: "Gypsum Company In Saudi Arabia",
    detailTitle: "Delivering The Support Every Project Needs",
    whyHeadingTag: "h4",
    whyTitle: "Built To Support Every Project With Confidence",
  },
  "engineering-construction": {
    title: "Top Construction Engineering Solutions in Jubail | Himmat",
    description:
      "Looking for top construction engineering solutions in Jubail? Himmat delivers reliable engineering and construction services with quality workmanship and expertise",
    canonical: "https://himmat.com.sa/services/engineering-construction",
    h1: "Top Construction Engineering Solutions In Jubail",
    detailTitle: "Delivering The Support Every Project Needs",
    ctaTitle: "Delivering Excellence Beyond Every Expectation",
    ctaHeadingTag: "h4",
    whyHeadingTag: "h5",
    whyTitle: "Built To Support Every Project With Confidence",
  },
  "mep-works": {
    title: "Best Ship Safety Management in Dubai | CLIO Maritime",
    description:
      "Best Ship Safety Management in Dubai, offering reliable safety systems, vessel compliance, risk management, and professional maritime solutions for shipowners.",
    canonical: "https://himmat.com.sa/services/mep-works",
    h1: "MEP Contracting Work In Saudi Arabia",
    detailTitle: "Delivering The Support Every Project Needs",
    ctaTitle: "Delivering Excellence Beyond Every Expectation",
    ctaHeadingTag: "h4",
    whyHeadingTag: "h6",
    whyTagline: "Why Choose Us",
    whyTitle: "Built To Support Every Project With Confidence",
  },
  "manpower-supply": {
    title: "Best Manpower Supply Company in Saudi Arabia | Himmat",
    description:
      "Looking for the best manpower supply company in Saudi Arabia? Himmat provides skilled and reliable workforce solutions to support construction and industrial projects.",
    canonical: "https://himmat.com.sa/services/manpower-supply",
    h1: "Best Manpower Supply Company In Saudi",
    detailTitle: "Delivering The Support Every Project Needs",
    ctaTitle: "Delivering Excellence Beyond Every Expectation",
    ctaHeadingTag: "h4",
    whyHeadingTag: "h5",
    whyTitle: "Built To Support Every Project With Confidence",
    skillHeadingTags: ["h5", "h6", "h6"],
  },
  "painting-putty-works": {
    title: "Professional Painting Company in Saudi Arabia | Himmat",
    description:
      "Looking for a professional painting company in Saudi Arabia? Himmat offers quality painting services with skilled painters for residential and commercial projects.",
    canonical: "https://himmat.com.sa/services/painting-putty-works",
    h1: "Professional Painting Company In Saudi Arabia",
    detailTitle: "Delivering The Support Every Project Needs",
    ctaTitle: "Delivering Excellence Beyond Every Expectation",
    ctaHeadingTag: "h4",
    whyHeadingTag: "h5",
    whyTitle: "Built To Support Every Project With Confidence",
  },
  "materials-trading-manufacturing": {
    title: "Industrial Material Trading & Manufacturing in Saudi",
    description:
      "Looking for industrial material trading and manufacturing in Saudi Arabia? Himmat supplies quality industrial materials and reliable solutions for businesses",
    canonical: "https://himmat.com.sa/services/materials-trading-manufacturing",
    h1: "Industrial Material Trading & Manufacturing In Saudi Arabia",
    detailTitle: "Materials Trading & Manufacturing",
    ctaTitle: "Delivering Excellence Beyond Every Expectation",
    ctaHeadingTag: "h4",
    whyHeadingTag: "h5",
    whyTitle: "Built To Support Every Project With Confidence",
  },
  "interior-exterior-work": {
    title: "Interior Design Company in Jubail, Saudi Arabia | Himmat",
    description:
      "Looking for a reliable interior design company in Jubail? Himmat offers creative interior design solutions with quality finishes for residential and commercial spaces.",
    canonical: "https://himmat.com.sa/services/interior-exterior-work",
    h1: "Interior Design Company In Jubail",
    detailTitle: "Interior & Exterior Works",
    ctaSubtitle: "Himmat Contracting Company",
    ctaTitle: "Delivering Excellence Beyond Every Expectation",
    ctaHeadingTag: "h4",
    whyHeadingTag: "h5",
    whyTitle: "Built To Support Every Project With Confidence",
  },
  "transportation-logistics": {
    title: "Top Transport and Logistics Company in Saudi Arabia",
    description:
      "Choose the top transport and logistics company in Saudi Arabia for reliable transportation, efficient logistics, and professional supply chain solutions.",
    canonical: "https://himmat.com.sa/services/transportation-logistics",
    h1: "Top Transport And Logistics Company In Saudi Arabia",
    detailTitle: "Transportation & Logistics",
    ctaSubtitle: "Himmat Contracting Company",
    ctaTitle: "Delivering Excellence Beyond Every Expectation",
    ctaHeadingTag: "h5",
    whyHeadingTag: "h6",
    whyTitle: "Built To Support Every Project With Confidence",
  },
  "flooring-works": {
    title: "Best Flooring Solutions in Saudi Arabia | Himmat",
    description:
      "Looking for the best flooring solutions in Saudi Arabia? Himmat offers durable, high-quality flooring services for residential, commercial and industrial spaces.",
    canonical: "https://himmat.com.sa/services/flooring-works",
    h1: "Flooring Solutions In Saudi Arabia",
    detailTitle: "Flooring Works",
    ctaTitle: "Delivering Excellence Beyond Every Expectation",
    ctaHeadingTag: "h4",
    whyHeadingTag: "h5",
    whyTitle: "Built To Support Every Project With Confidence",
  },
};
