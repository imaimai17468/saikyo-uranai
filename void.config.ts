import { defineConfig } from "void/config";

export default defineConfig({
  cloudflare: {
    name: "saikyo-uranai",
    // Workers Logs would keep each request's URL, and the result page's query
    // carries the name and birthdate the reading was asked for.
    observability: { enabled: false },
    routes: [{ custom_domain: true, pattern: "uranai.imaim.ai" }],
  },
  // A read must see every write committed before it, which a lagging
  // replica does not, and omitting the option keeps replication as it was.
  database: { readReplication: false },
  head: {
    // The app is in Japanese alone, and a browser translation rewriting the
    // DOM under React breaks its updates.
    htmlAttrs: { lang: "ja", translate: "no" },
    link: [
      { href: "/favicon.ico", rel: "icon", sizes: "32x32" },
      { href: "/favicon.svg", rel: "icon", type: "image/svg+xml" },
      { href: "/apple-touch-icon.png", rel: "apple-touch-icon" },
      { href: "/manifest.webmanifest", rel: "manifest" },
    ],
    meta: [
      { charset: "utf-8" },
      { content: "width=device-width, initial-scale=1", name: "viewport" },
      { content: "notranslate", name: "google" },
    ],
  },
  routing: { typedRoutes: true },
  sourceDir: "src",
  worker: {
    compatibility_date: "2026-07-15",
    compatibility_flags: ["nodejs_compat"],
  },
});
