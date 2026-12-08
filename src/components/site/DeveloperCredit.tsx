import { DEVELOPER_LABEL, DEVELOPER_NAME, DEVELOPER_URL } from "@/lib/credits";
import type { Locale } from "@/lib/i18n";

/**
 * "Geliştirici: By Mehmet KURU Dev" (TR) / "Developer: By Mehmet KURU Dev" (EN), placed right after
 * "Prompter.Monster © year" in each footer. No classes for size or colour: it inherits the footer's, like the
 * © line. The whole label is the link, so it never sits as a same-coloured link inside a text run.
 */
export function DeveloperCredit({ locale }: { locale: Locale }) {
  return (
    <a href={DEVELOPER_URL[locale]} target="_blank" rel="noopener" className="hover:text-zinc-300">
      {`${DEVELOPER_LABEL[locale]}: ${DEVELOPER_NAME}`}
    </a>
  );
}
