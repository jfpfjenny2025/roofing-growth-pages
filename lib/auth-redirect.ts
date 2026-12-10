// Only return to authenticated application sections, never external sites.
const AUTH_PATHS = ["/dashboard", "/onboarding", "/leads", "/admin", "/settings"];
const VALIDATION_ORIGIN = "https://app.invalid";

export function safeAuthPath(value: string | null | undefined, fallback: string): string {
  if (!value || !value.startsWith("/") || value.startsWith("//") ||
      /[\\\u0000-\u0020\u007f]/.test(value)) {
    return fallback;
  }
  try {
    const url = new URL(value, VALIDATION_ORIGIN);
    if (url.origin !== VALIDATION_ORIGIN ||
        !AUTH_PATHS.some((path) => url.pathname === path || url.pathname.startsWith(path + "/"))) {
      return fallback;
    }
    return url.pathname + url.search + url.hash;
  } catch {
    return fallback;
  }
}
