import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/** Build the public URL, using a path on local development hosts. */
export function tenantUrl(slug: string): string {
  const root = process.env.NEXT_PUBLIC_ROOT_DOMAIN ?? "lvh.me:3000";
  const host = root.split(":")[0];
  if (host === "localhost" || host === "127.0.0.1") {
    return `http://${root}/s/${encodeURIComponent(slug)}`;
  }
  const protocol = host === "lvh.me" ? "http" : "https";
  return `${protocol}://${slug}.${root}`;
}

export function formatDate(value: string | Date): string {
  const d = typeof value === "string" ? new Date(value) : value;
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
}
