import { Effect } from "effect";
import { html, raw } from "void/html";
import type { OgImageResponseOptions } from "void/image";
import { cacheVersionOf } from "./cache-version.ts";
import { PREVIEW_IMAGE } from "./preview-image.ts";
import previewSerif from "./preview-serif.woff2?inline";
import { settledMarkup } from "./settled-markup.ts";
import { SITE_METADATA } from "./site-metadata.content.ts";
import { SITE_HOST } from "./site-origin.ts";
import appStyles from "@/styles.css?inline";

/**
 * The social preview image's markup, drawn with the app's own stylesheet so
 * it takes the light theme's washi and ink tokens. The name and the tagline
 * are set in an embedded Noto Serif JP, because which Mincho Browser Run
 * carries is not documented, and a seal stamped beside the name closes the
 * line the way a signature seal closes a written sheet. The methods the
 * reading runs sit under a rule at the foot, beside the site's address.
 */
export const previewImageCard = () =>
  html`<style>
      ${raw(appStyles)}
      @font-face {
        font-family: "Preview Serif";
        font-weight: 100 900;
        src: url("${raw(previewSerif)}") format("woff2");
      }
      .preview-serif {
        font-family: "Preview Serif", "Noto Serif CJK JP", serif;
      }
    </style>
    <main
      class="flex h-full flex-col bg-background text-foreground"
      style="padding: 84px 96px 60px"
    >
      <div class="flex flex-1 items-start justify-between">
        <div class="flex flex-col" style="gap: 40px">
          <h1
            class="preview-serif"
            style="font-size: 112px; font-weight: 600; letter-spacing: 0.08em; line-height: 1.1"
          >
            ${SITE_METADATA.name}
          </h1>
          <p
            class="preview-serif text-foreground/80"
            style="font-size: 36px; font-weight: 500; letter-spacing: 0.04em; line-height: 1.7"
          >
            ${SITE_METADATA.tagline.map((line) => html`<span class="block">${line}</span>`)}
          </p>
        </div>
        <div
          aria-hidden="true"
          class="rounded-sm bg-seal text-primary-foreground"
          style="margin-top: 4px; padding: 7px"
        >
          <div
            class="preview-serif flex items-center justify-center rounded-xs"
            style="width: 110px; height: 110px; border: 3px solid var(--primary-foreground); font-size: 44px; font-weight: 600; line-height: 1; writing-mode: vertical-rl"
          >
            ${SITE_METADATA.seal}
          </div>
        </div>
      </div>
      <footer
        class="flex items-baseline justify-between gap-8 border-t border-border whitespace-nowrap text-muted-foreground"
        style="padding-top: 28px; font-size: 19px; letter-spacing: 0.06em"
      >
        <ul class="flex" style="gap: 0.9em">
          ${SITE_METADATA.methods.map((method) => html`<li>${method}</li>`)}
        </ul>
        <p style="letter-spacing: 0.02em">${SITE_HOST}</p>
      </footer>
    </main>`;

/**
 * How the card is drawn. Browser Run's default Roboto has no Japanese glyphs,
 * and Noto Sans CJK JP is the Japanese family Browser Run preinstalls.
 */
export const PREVIEW_IMAGE_RENDER_OPTIONS = {
  font: ["Noto Sans CJK JP", "sans-serif"],
  height: PREVIEW_IMAGE.height,
  lang: "ja",
  width: PREVIEW_IMAGE.width,
} satisfies OgImageResponseOptions;

/**
 * Names the card as it is drawn, from its markup (the stylesheet it embeds
 * included) and its render options, so a change to either misses an image an
 * edge cache stored for the card before.
 */
export const PREVIEW_IMAGE_CACHE_VERSION: Effect.Effect<string> = settledMarkup(
  previewImageCard()
).pipe(
  Effect.map((markup) => cacheVersionOf([markup, PREVIEW_IMAGE_RENDER_OPTIONS]))
);
