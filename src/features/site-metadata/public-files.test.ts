import { describe, expect, it } from "@effect/vitest";
import { Effect, Schema } from "effect";
import manifest from "../../../public/manifest.webmanifest?raw";
import robots from "../../../public/robots.txt?raw";
import sitemap from "../../../public/sitemap.xml?raw";
import { SITE_METADATA } from "./site-metadata.content.ts";
import { SITE_HOME_URL } from "./site-origin.ts";

const decodeManifest = Schema.decodeEffect(
  Schema.fromJsonString(
    Schema.Struct({
      description: Schema.String,
      name: Schema.String,
      short_name: Schema.String,
    })
  )
);

describe("the files `public/` serves beside the pages", () => {
  it.effect(
    "should name the site and summarize it as the head does when a home screen reads the manifest",
    () =>
      Effect.gen(function* () {
        expect(yield* decodeManifest(manifest)).toStrictEqual({
          description: SITE_METADATA.description,
          name: SITE_METADATA.name,
          short_name: SITE_METADATA.name,
        });
      })
  );

  it.each([
    ["robots.txt", robots, `Sitemap: ${SITE_HOME_URL}sitemap.xml`],
    ["sitemap.xml", sitemap, `<loc>${SITE_HOME_URL}</loc>`],
  ])(
    "should point %s at the production home page when a crawler reads it",
    (_name, body, line) => {
      expect(body).toContain(line);
    }
  );
});
