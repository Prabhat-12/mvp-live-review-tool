function readEnv(key: string): string {
  const raw = import.meta.env[key];
  return typeof raw === "string" ? raw.trim() : "";
}

/** Portfolio demo URL — defaults to current origin when deployed (e.g. Netlify). */
export function getDemoProjectUrl(): string {
  const fromEnv = readEnv("VITE_DEMO_PROJECT_URL");
  if (fromEnv && fromEnv.startsWith("http")) return fromEnv;
  if (typeof window !== "undefined" && window.location?.origin) {
    return window.location.origin;
  }
  return "https://example.com";
}

export const DEMO_PROJECT_URL = getDemoProjectUrl();
