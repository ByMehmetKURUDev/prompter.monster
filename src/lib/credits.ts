import type { Locale } from "./i18n";

/**
 * Developer credit: the "Geliştirici / Developer" line next to "Prompter.Monster © year" in the site footers,
 * and `creator` on the SoftwareApplication JSON-LD (home page and /extensions). Plain link: no nofollow, no UTM.
 */
export const DEVELOPER_NAME = "By Mehmet KURU Dev";
export const DEVELOPER_URL: Record<Locale, string> = { tr: "https://mehmetkuru.dev/", en: "https://mehmetkuru.dev/en/" };
export const DEVELOPER_LABEL: Record<Locale, string> = { tr: "Geliştirici", en: "Developer" };

/** schema.org `creator` (valid on SoftwareApplication, a CreativeWork; Organization has no `creator` property). */
export const CREATOR_LD = { "@type": "Organization", name: DEVELOPER_NAME, url: "https://mehmetkuru.dev/" } as const;
