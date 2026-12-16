import { useLocation } from "@tanstack/react-router";
import { useEffect, useSyncExternalStore } from "react";
import type { Locale } from "@thefakeadam/i18n";
import { consentSnapshot, parseSnapshot, readCookie, subscribeConsent } from "../lib/consent";

/**
 * First-party audience measurement, only once the visitor accepted it. One page view per route,
 * with the time the page was actually visible, sent to this site's own API (no third party).
 */
export function Analytics({ locale }: { locale: Locale }) {
  const snapshot = useSyncExternalStore(subscribeConsent, consentSnapshot, () => "");
  const allowed = parseSnapshot(snapshot)?.analytics ?? false;
  const path = useLocation({ select: (l) => l.pathname });

  useEffect(() => {
    const visitorId = readCookie("vid");
    if (!allowed || !visitorId) return;
    let sessionId = sessionStorage.getItem("sid");
    const firstView = !sessionId;
    if (!sessionId) {
      sessionId = crypto.randomUUID();
      sessionStorage.setItem("sid", sessionId);
    }

    let id: string | null = null;
    let total = 0;
    let since: number | null = document.visibilityState === "visible" ? performance.now() : null;
    let closed = false;

    void fetch("/api/analytics/view", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        visitorId,
        sessionId,
        path,
        locale,
        referrer: firstView && document.referrer ? document.referrer.slice(0, 300) : undefined,
      }),
    })
      .then((r) => (r.ok ? r.json() : null))
      .then((d: { id: string | null } | null) => {
        id = d?.id ?? null;
        if (closed) flush();
      })
      .catch(() => {});

    const flush = () => {
      if (since !== null) total += performance.now() - since;
      since = null;
      if (!id) return;
      const durationMs = Math.round(Math.min(total, 30 * 60 * 1000));
      navigator.sendBeacon(
        "/api/analytics/leave",
        new Blob([JSON.stringify({ id, durationMs })], { type: "application/json" }),
      );
    };
    const onVisibility = () => {
      if (document.visibilityState === "hidden") flush();
      else since = performance.now();
    };
    document.addEventListener("visibilitychange", onVisibility);
    window.addEventListener("pagehide", flush);
    return () => {
      closed = true;
      flush();
      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener("pagehide", flush);
    };
  }, [allowed, path, locale]);

  return null;
}
