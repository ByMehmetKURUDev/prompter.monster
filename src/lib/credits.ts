import type { Locale } from "./i18n";

/**
 * Developer credit: the "Geliştirici / Developer" line next to "Prompter.Monster © year" in the site footers,
 * and `creator` in the JSON-LD: SoftwareApplication (home page and /extensions) and the home page's Organization.
 * Plain link: no nofollow, no UTM.
 */
export const DEVELOPER_NAME = "By Mehmet KURU Dev";
export const DEVELOPER_URL: Record<Locale, string> = { tr: "https://mehmetkuru.dev/", en: "https://mehmetkuru.dev/en/" };
export const DEVELOPER_LABEL: Record<Locale, string> = { tr: "Geliştirici", en: "Developer" };

/**
 * schema.org `creator`. Its expected types are CreativeWork ones (SoftwareApplication is one); Organization is not
 * among them, so validators may warn about it on the Organization node. It is there at the site owner's request.
 */
export const CREATOR_LD = { "@type": "Organization", name: DEVELOPER_NAME, url: "https://mehmetkuru.dev/" } as const;
