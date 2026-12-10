import type { Metadata } from "next";
import { TypePageView, typePageMeta } from "@/components/site/PromptPagesView";
import { loadCatalog } from "@/lib/catalog-server";
import { syncPromptEngine } from "@/lib/prompt-engine-server";
import { alternatesFor, ogImages, twitterImages } from "@/lib/i18n";
import { pageTitle } from "@/lib/page-meta";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const m = typePageMeta(slug, "en");
  if (!m) return { title: "Page not found", robots: { index: false } };
  const { page, url } = m;
  return {
    title: pageTitle(page.metaTitle ?? page.title),
    description: page.description,
    keywords: page.keywords,
    alternates: alternatesFor(`/prompt/${page.slug}`, "en"),
    openGraph: { type: "article", title: `${page.title} · Prompter.Monster`, description: page.description, url, siteName: "Prompter.Monster", locale: "en_US", images: ogImages("en") },
    twitter: { card: "summary_large_image", title: page.title, description: page.description, images: twitterImages("en") },
    robots: { index: true, follow: true },
  };
}

export default async function TypePromptPageEn({ params }: Props) {
  const { slug } = await params;
  await Promise.all([loadCatalog(), syncPromptEngine()]);
  return <TypePageView slug={slug} locale="en" />;
}
