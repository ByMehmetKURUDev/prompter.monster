import type { Metadata } from "next";
import { GuidesHubView, guidesHubMeta } from "@/components/site/GuidesView";
import { socialFor } from "@/lib/i18n";
import { pageTitle } from "@/lib/page-meta";

const META = guidesHubMeta("tr");

export const metadata: Metadata = {
  title: pageTitle(META.title),
  description: META.description,
  ...socialFor("/guides", "tr", META.title, META.description),
};

export default function GuidesPage() {
  return <GuidesHubView locale="tr" />;
}
