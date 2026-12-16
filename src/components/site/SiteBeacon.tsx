"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";

/**
 * Cookieless page-view counter (Admin → Trafik). Sends the path, the referring site (first page only) and the
 * language to /api/m; writes nothing to the device. Honours Do Not Track and Global Privacy Control.
 */
export function SiteBeacon() {
  const path = usePathname();
  const first = useRef(true);
  useEffect(() => {
    if (!path) return;
    try {
      const nav = navigator as Navigator & { globalPrivacyControl?: boolean };
      if (nav.doNotTrack === "1" || nav.globalPrivacyControl) return;
      const body = JSON.stringify({ p: path, r: first.current ? document.referrer || "" : location.origin, l: path === "/en" || path.startsWith("/en/") ? "en" : "tr" });
      first.current = false;
      if (!navigator.sendBeacon?.("/api/m", new Blob([body], { type: "application/json" }))) void fetch("/api/m", { method: "POST", body, keepalive: true });
    } catch {
      /* never break the page */
    }
  }, [path]);
  return null;
}
