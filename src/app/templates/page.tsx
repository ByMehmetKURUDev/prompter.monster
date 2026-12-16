import type { Metadata } from "next";
import { TemplatesHubView, templatesHubMeta } from "@/components/site/TemplatesView";
import { loadCatalog } from "@/lib/catalog-server";
import { socialFor } from "@/lib/i18n";
import { pageTitle } from "@/lib/page-meta";

export const dynamic = "force-dynamic";

const META = templatesHubMeta("tr");

export const metadata: Metadata = {
  title: pageTitle(META.title),
  description: META.description,
  ...socialFor("/templates", "tr", META.title, META.description),
};

export default async function TemplatesPage() {
  await loadCatalog();
  return <TemplatesHubView locale="tr" />;
}
