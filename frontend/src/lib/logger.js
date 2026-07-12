// Small env-guarded logger so we don't ship console noise in production builds.
// Keep the API tiny and pure so it's safe to import anywhere.
const isProd = process.env.NODE_ENV === "production";

export function logError(...args) {
  if (isProd) return;
  // eslint-disable-next-line no-console
  console.error(...args);
}

export function logWarn(...args) {
  if (isProd) return;
  // eslint-disable-next-line no-console
  console.warn(...args);
}
