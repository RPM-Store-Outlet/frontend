// Only allow redirects to pages on this site (blocks "//evil.com" or "https://...").
export function safeNext(value, fallback = "/") {
  if (typeof value === "string" && value.startsWith("/") && !value.startsWith("//")) return value;
  return fallback;
}
