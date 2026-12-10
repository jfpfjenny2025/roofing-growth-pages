import { readFileSync, appendFileSync } from "node:fs";

// Only run inside a disposable CI runner. Never load cloud credentials.
const status = JSON.parse(readFileSync(process.argv[2], "utf8"));
const url = new URL(status.API_URL);
if (url.protocol !== "http:" ||
    !["localhost", "127.0.0.1", "[::1]"].includes(url.hostname) ||
    url.username || url.password) {
  throw new Error("Refusing non-local database URL");
}
const entries = {
  NEXT_PUBLIC_SUPABASE_URL: status.API_URL,
  NEXT_PUBLIC_SUPABASE_ANON_KEY: status.ANON_KEY,
  SUPABASE_SERVICE_ROLE_KEY: status.SERVICE_ROLE_KEY,
};
for (const [name, value] of Object.entries(entries)) {
  if (typeof value !== "string" || !value || /[\r\n]/.test(value)) {
    throw new Error("Missing or invalid local status field: " + name);
  }
  if (name.endsWith("_KEY")) console.log("::add-mask::" + value);
}
appendFileSync(process.env.GITHUB_ENV, Object.entries(entries).map(([k,v]) => k + "=" + v + "\n").join(""));
console.log("Local-only test environment configured");
