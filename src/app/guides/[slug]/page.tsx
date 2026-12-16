import type { Metadata } from "next";
import { GuidePageView, guideMeta } from "@/components/site/GuidesView";
import { socialFor } from "@/lib/i18n";
import { pageTitle } from "@/lib/page-meta";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const m = guideMeta(slug, "tr");
  if (!m) return { title: "Sayfa bulunamadı", robots: { index: false } };
  return { title: pageTitle(m.title), description: m.description, ...socialFor(`/guides/${slug}`, "tr", m.title, m.description) };
}

export default async function GuidePage({ params }: Props) {
  const { slug } = await params;
  return <GuidePageView slug={slug} locale="tr" />;
}
