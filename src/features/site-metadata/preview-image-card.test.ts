import { describe, expect, it } from "@effect/vitest";
import { Effect } from "effect";
import { cacheVersionOf } from "./cache-version.ts";
import {
  PREVIEW_IMAGE_CACHE_VERSION,
  PREVIEW_IMAGE_RENDER_OPTIONS,
  previewImageCard,
} from "./preview-image-card.ts";
import { PREVIEW_SERIF_GLYPHS } from "./preview-serif-glyphs.values.ts";
import { settledMarkup } from "./settled-markup.ts";
import { SITE_METADATA } from "./site-metadata.content.ts";

const drawnCard = settledMarkup(previewImageCard()).pipe(
  Effect.map((markup) => new DOMParser().parseFromString(markup, "text/html"))
);

const textsOf = (card: Document, selector: string) =>
  Array.from(card.querySelectorAll(selector), (element) =>
    element.textContent.trim()
  );

describe(previewImageCard, () => {
  it.effect(
    "should show the site's name as the heading over its tagline when the image is drawn",
    () =>
      Effect.gen(function* () {
        const card = yield* drawnCard;

        expect({
          heading: card.querySelector("main h1")?.textContent.trim(),
          tagline: textsOf(card, "main h1 + p > span"),
        }).toStrictEqual({
          heading: SITE_METADATA.name,
          tagline: SITE_METADATA.tagline,
        });
      })
  );

  it.effect(
    "should list every method the reading runs and the site's host when the image is drawn",
    () =>
      Effect.gen(function* () {
        const card = yield* drawnCard;

        expect({
          host: card.querySelector("footer > p")?.textContent.trim(),
          methods: textsOf(card, "footer li"),
        }).toStrictEqual({
          host: "uranai.imaim.ai",
          methods: SITE_METADATA.methods,
        });
      })
  );

  it.effect(
    "should embed the serif subset as a font when the image is drawn",
    () =>
      Effect.gen(function* () {
        const card = yield* drawnCard;

        expect(card.querySelector("style")?.textContent).toContain(
          'src: url("data:font/woff2;base64,'
        );
      })
  );
});

describe("the serif subset", () => {
  it.effect(
    "should hold every character the card sets in the serif when the copy changes",
    () =>
      Effect.gen(function* () {
        const serifText = textsOf(yield* drawnCard, ".preview-serif").join("");

        expect({
          missing: Array.from(
            new Intl.Segmenter("ja").segment(serifText),
            ({ segment }) => segment
          ).filter(
            (character) =>
              !/\s/u.test(character) &&
              !PREVIEW_SERIF_GLYPHS.includes(character)
          ),
          seal: serifText.includes(SITE_METADATA.seal),
        }).toStrictEqual({ missing: [], seal: true });
      })
  );
});

describe("the preview image's render options", () => {
  it("should draw at the size the head advertises in a family Browser Run holds Japanese glyphs in when the card renders", () => {
    expect(PREVIEW_IMAGE_RENDER_OPTIONS).toStrictEqual({
      font: ["Noto Sans CJK JP", "sans-serif"],
      height: 630,
      lang: "ja",
      width: 1200,
    });
  });
});

describe("the preview image's cache version", () => {
  it.effect(
    "should name the card by its markup and its render options when an edge cache keys the image",
    () =>
      Effect.gen(function* () {
        const markup = yield* settledMarkup(previewImageCard());

        expect(yield* PREVIEW_IMAGE_CACHE_VERSION).toBe(
          cacheVersionOf([markup, PREVIEW_IMAGE_RENDER_OPTIONS])
        );
      })
  );
});
