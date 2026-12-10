import { NextResponse, type NextRequest } from "next/server";
import { updateSession } from "@/lib/supabase/middleware";
import { subdomainFromHost } from "@/lib/subdomain";

// Route prefixes that require an authenticated user.
const PRIVATE_PREFIXES = ["/dashboard", "/onboarding", "/leads", "/admin", "/settings"];

export async function middleware(request: NextRequest) {
  const host = request.headers.get("host");
  const sub = subdomainFromHost(host);
  const url = request.nextUrl;

  // 1) Tenant subdomain → serve the public site under /s/[subdomain].
  //    API and Next internals must pass through untouched.
  if (sub) {
    if (url.pathname.startsWith("/api") || url.pathname.startsWith("/_next")) {
      return NextResponse.next();
    }
    const rewriteUrl = new URL(url);
    const suffix = url.pathname === "/" ? "" : url.pathname;
    rewriteUrl.pathname = `/s/${sub}${suffix}`;
    return NextResponse.rewrite(rewriteUrl);
  }

  // A self-contained, synthetic sales demo. No session or database is needed.
  // Exact public route only; private routes still go through auth below.
  if (url.pathname === "/pilot") return NextResponse.next();

  // 2) App host → refresh the Supabase session and gate private routes.
  const { response, user } = await updateSession(request);

  const isPrivate = PRIVATE_PREFIXES.some((p) => url.pathname.startsWith(p));
  if (isPrivate && !user) {
    const redirect = new URL("/login", url);
    redirect.searchParams.set("next", url.pathname);
    return NextResponse.redirect(redirect);
  }

  return response;
}

export const config = {
  // Run on everything except Next internals and static assets.
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico|css|js)$).*)",
  ],
};
