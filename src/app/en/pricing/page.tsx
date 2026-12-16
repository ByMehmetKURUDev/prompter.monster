import type { Metadata } from "next";
import { PricingView } from "@/components/site/PricingView";
import { alternatesFor, ogImages } from "@/lib/i18n";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Pricing",
  description:
    "Start free: unlimited prompt generation, 3 experts, project library; AI buttons free with your own key. Monster Pro $29/mo: 18 experts, Mega Chain, 5 formats, Export to Builders. Monster Max $59/mo: Pro + a team of 3.",
  alternates: alternatesFor("/pricing", "en"),
  openGraph: { title: "Prompter.Monster pricing", description: "Start free, go Pro when you get serious, Max for your team. Pro $29/mo, Max $59/mo.", url: "https://prompter.monster/en/pricing", locale: "en_US", siteName: "Prompter.Monster", type: "website", images: ogImages("en") },
};

export default function PricingPageEn() {
  return <PricingView locale="en" />;
}
