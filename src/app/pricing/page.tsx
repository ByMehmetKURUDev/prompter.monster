import type { Metadata } from "next";
import { PricingView } from "@/components/site/PricingView";
import { alternatesFor, ogImages } from "@/lib/i18n";

// Plan limits, credit costs and the launch coupon come from the admin settings at request time.
export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Fiyatlandırma",
  description:
    "Ücretsiz başla: sınırsız prompt üretimi, 3 uzman, proje kütüphanesi; AI düğmeleri kendi anahtarınla ücretsiz. Monster Pro $29/ay: 18 uzman, Mega Chain, 5 format, Export to Builders. Monster Max $59/ay: Pro + 3 kişilik takım.",
  alternates: alternatesFor("/pricing", "tr"),
  openGraph: { title: "Prompter.Monster fiyatlandırma", description: "Ücretsiz başla, ciddiye alınca Pro'ya geç, ekibinle Max. Pro $29/ay, Max $59/ay.", url: "https://prompter.monster/pricing", siteName: "Prompter.Monster", locale: "tr_TR", type: "website", images: ogImages("tr") },
};

export default function PricingPage() {
  return <PricingView locale="tr" />;
}
