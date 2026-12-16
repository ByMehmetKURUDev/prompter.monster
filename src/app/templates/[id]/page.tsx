import type { Metadata } from "next";
import { TemplatePageView, templateMeta } from "@/components/site/TemplatesView";
import { loadCatalog } from "@/lib/catalog-server";
import { socialFor } from "@/lib/i18n";
import { pageTitle } from "@/lib/page-meta";

// Rendered on demand like /prompt/[slug]: the Workers deployment has no incremental cache.
export const dynamic = "force-dynamic";

type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  await loadCatalog();
  const m = templateMeta(id, "tr");
  if (!m) return { title: "Sayfa bulunamadı", robots: { index: false } };
  return { title: pageTitle(m.title), description: m.description, ...socialFor(`/templates/${id}`, "tr", m.title, m.description) };
}

export default async function TemplatePage({ params }: Props) {
  const { id } = await params;
  await loadCatalog();
  return <TemplatePageView id={id} locale="tr" />;
}
