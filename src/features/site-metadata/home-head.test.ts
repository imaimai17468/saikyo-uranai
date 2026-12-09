import { describe, expect, it } from "@effect/vitest";
import { Effect, Schema } from "effect";
import { homeHead, jsonLdBody } from "./home-head.ts";
import { SITE_METADATA } from "./site-metadata.content.ts";

const parseJson = Schema.decodeEffect(Schema.fromJsonString(Schema.Unknown));

describe(homeHead, () => {
  it("should name the production home page as canonical when a search engine indexes it", () => {
    expect(homeHead().link).toStrictEqual([
      { href: "https://uranai.imaim.ai/", rel: "canonical" },
    ]);
  });

  it.effect(
    "should describe the site as a free Japanese web application when a search engine reads the structured data",
    () =>
      Effect.gen(function* () {
        const [script] = homeHead().script ?? [];

        expect({
          data: yield* parseJson(script?.innerHTML ?? "null"),
          type: script?.type,
        }).toStrictEqual({
          data: {
            "@context": "https://schema.org",
            "@graph": [
              {
                "@id": "https://uranai.imaim.ai/#website",
                "@type": "WebSite",
                description: SITE_METADATA.description,
                inLanguage: "ja",
                name: SITE_METADATA.name,
                url: "https://uranai.imaim.ai/",
              },
              {
                "@id": "https://uranai.imaim.ai/#app",
                "@type": "WebApplication",
                applicationCategory: "LifestyleApplication",
                description: SITE_METADATA.description,
                inLanguage: "ja",
                isAccessibleForFree: true,
                isPartOf: { "@id": "https://uranai.imaim.ai/#website" },
                name: SITE_METADATA.name,
                offers: { "@type": "Offer", price: "0", priceCurrency: "JPY" },
                operatingSystem: "Any",
                url: "https://uranai.imaim.ai/",
              },
            ],
          },
          type: "application/ld+json",
        });
      })
  );
});

describe(jsonLdBody, () => {
  it.effect(
    "should leave no tag that could close the script element when a value holds markup",
    () =>
      Effect.gen(function* () {
        const body = jsonLdBody({ name: "</script><script>" });

        expect([body.includes("<"), yield* parseJson(body)]).toStrictEqual([
          false,
          { name: "</script><script>" },
        ]);
      })
  );
});
