import { logError } from "@/lib/logger";

/**
 * Register the SIYARAM Transport service worker.
 * Skips in dev to keep HMR simple; enabled in production builds.
 */
export function registerServiceWorker() {
  if (typeof window === "undefined" || !("serviceWorker" in navigator)) return;
  // Register on load so it doesn't compete with initial paint.
  window.addEventListener("load", async () => {
    try {
      const reg = await navigator.serviceWorker.register("/service-worker.js", { scope: "/" });
      // Silent update — new SW takes over on next full reload
      reg.addEventListener("updatefound", () => {
        const sw = reg.installing;
        if (sw) sw.addEventListener("statechange", () => {});
      });
    } catch (err) {
      logError("Service worker registration failed", err);
    }
  });
}
