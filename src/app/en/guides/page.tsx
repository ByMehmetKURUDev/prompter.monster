import type { Metadata } from "next";
import { GuidesHubView, guidesHubMeta } from "@/components/site/GuidesView";
import { socialFor } from "@/lib/i18n";
import { pageTitle } from "@/lib/page-meta";

const META = guidesHubMeta("en");

export const metadata: Metadata = {
  title: pageTitle(META.title),
  description: META.description,
  ...socialFor("/guides", "en", META.title, META.description),
};

export default function GuidesPage() {
  return <GuidesHubView locale="en" />;
}
