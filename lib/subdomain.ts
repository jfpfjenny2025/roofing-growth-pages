// Pure helpers shared by middleware (edge) and server code — no imports.

const ROOT = process.env.NEXT_PUBLIC_ROOT_DOMAIN ?? "lvh.me:3000";
const ROOT_HOST = ROOT.split(":")[0];

/**
 * Extracts the tenant subdomain from a request host.
 * "acme.lvh.me:3000" -> "acme" | "acme.miapp.com" -> "acme" | apex/www -> null
 */
export function subdomainFromHost(host: string | null): string | null {
  if (!host) return null;
  const hostname = host.split(":")[0];
  // Bare localhost / apex / www are the app itself, not a tenant.
  if (hostname === "localhost" || hostname === ROOT_HOST || hostname === `www.${ROOT_HOST}`) {
    return null;
  }
  if (!hostname.endsWith(`.${ROOT_HOST}`)) return null;
  const sub = hostname.slice(0, hostname.length - `.${ROOT_HOST}`.length);
  if (!sub || sub === "www") return null;
  return sub;
}
