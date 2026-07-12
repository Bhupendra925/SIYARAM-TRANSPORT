// Helpers for opening external services in a top-level tab so they aren't
// blocked by iframe X-Frame-Options (Zomato, Swiggy, WhatsApp, Google Maps).
import { openWa } from "@/lib/wa";

export function slugify(s = "") {
  return s
    .toString()
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function mechanicMapsUrl(location) {
  const q = encodeURIComponent(`mechanic near ${location || "me"}`);
  return `https://www.google.com/maps/search/${q}`;
}

export function truckRepairMapsUrl(location) {
  const q = encodeURIComponent(`truck repair shop near ${location || "me"}`);
  return `https://www.google.com/maps/search/${q}`;
}

export function zomatoUrl(location) {
  const city = slugify(location);
  return city ? `https://www.zomato.com/${city}` : `https://www.zomato.com/`;
}

export function swiggyUrl(location) {
  const city = slugify(location);
  return city ? `https://www.swiggy.com/city/${city}` : `https://www.swiggy.com/`;
}

export function openExternal(url) {
  // Reuse openWa's window.open with top-level fallback logic
  return openWa(url);
}
