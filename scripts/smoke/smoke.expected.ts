/** The routes the smoke run requests, and what each answer must hold. */

import type { Route } from "./smoke.ts";

/**
 * What the document-headers middleware has to put on a rendered document.
 *
 * Written out here rather than imported from `src/`, so a change to the
 * application's record has to be made on this side too and cannot drop a
 * header silently.
 */
// fallow-ignore-next-line code-duplication
export const EXPECTED_DOCUMENT_HEADERS = {
  "Cache-Control": "private, no-store",
  "Content-Security-Policy": "frame-ancestors 'none'",
  "Cross-Origin-Opener-Policy": "same-origin",
  "Referrer-Policy": "strict-origin-when-cross-origin",
  "X-Content-Type-Options": "nosniff",
  "X-Frame-Options": "DENY",
} satisfies Record<string, string>;

export const ROUTES: readonly Route[] = [
  {
    headers: EXPECTED_DOCUMENT_HEADERS,
    location: null,
    // The canonical link and the structured data come from the home page's
    // own head, which no other route renders.
    markers: ["生年月日", 'rel="canonical"', "application/ld+json"],
    method: "GET",
    path: "/",
    status: 200,
  },
  // The result page computes the reading in its loader, so a Worker that
  // cannot run the calculation answers its error page here.
  {
    headers: EXPECTED_DOCUMENT_HEADERS,
    location: null,
    markers: ["あなたの本質", 'content="noindex"'],
    method: "GET",
    path: "/result?sei=%E4%BB%8A%E4%BA%95&mei=%E4%BF%8A%E6%A8%B9&birthdate=1990-01-15",
    status: 200,
  },
  // A build that stops copying `public/` answers 404 here while every
  // rendered route still passes.
  {
    headers: {},
    location: null,
    markers: [],
    method: "GET",
    path: "/favicon.svg",
    status: 200,
  },
  // What a crawler and a home screen read beside the pages, served from
  // `public/` as the favicon is.
  ...[
    "/robots.txt",
    "/sitemap.xml",
    "/manifest.webmanifest",
    "/favicon.ico",
    "/apple-touch-icon.png",
    "/icon-192.png",
    "/icon-512.png",
    "/icon-maskable-512.png",
  ].map((path): Route => ({
    headers: {},
    location: null,
    markers: [],
    method: "GET",
    path,
    status: 200,
  })),
  // The social preview image. A HEAD answers the route's status and headers
  // without drawing the image, because drawing it needs the Chromium the dev
  // server downloads on the first render, which a CI runner lacks.
  {
    headers: { "Content-Type": "image/png" },
    location: null,
    markers: [],
    method: "HEAD",
    path: "/og",
    status: 200,
  },
];
