import { Schema } from "effect";
import type { HeadConfig } from "void";
import { SITE_METADATA } from "./site-metadata.content.ts";
import { SITE_HOME_URL } from "./site-origin.ts";

type JsonValue =
  | boolean
  | number
  | string
  | readonly JsonValue[]
  | { readonly [field: string]: JsonValue };

const encodeJson = Schema.encodeSync(Schema.fromJsonString(Schema.Unknown));

/**
 * The site described for search engines: the site itself, and the reading it
 * runs as a free web application. Each node names the other by `@id`.
 */
const SITE_STRUCTURED_DATA = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@id": `${SITE_HOME_URL}#website`,
      "@type": "WebSite",
      description: SITE_METADATA.description,
      inLanguage: "ja",
      name: SITE_METADATA.name,
      url: SITE_HOME_URL,
    },
    {
      "@id": `${SITE_HOME_URL}#app`,
      "@type": "WebApplication",
      applicationCategory: "LifestyleApplication",
      description: SITE_METADATA.description,
      inLanguage: "ja",
      isAccessibleForFree: true,
      isPartOf: { "@id": `${SITE_HOME_URL}#website` },
      name: SITE_METADATA.name,
      offers: { "@type": "Offer", price: "0", priceCurrency: "JPY" },
      operatingSystem: "Any",
      url: SITE_HOME_URL,
    },
  ],
} satisfies JsonValue;

/**
 * `data` as the body of a `<script type="application/ld+json">`. Void writes
 * the body as given, so a `<` is written as its JSON escape, which leaves no
 * `</script>` that could close the element early.
 */
export const jsonLdBody = (data: JsonValue): string =>
  encodeJson(data).replaceAll("<", String.raw`\u003c`);

/**
 * What the home page adds to the site's head: the canonical address search
 * engines index it under, and the structured data.
 */
export const homeHead = (): HeadConfig => ({
  link: [{ href: SITE_HOME_URL, rel: "canonical" }],
  script: [
    {
      innerHTML: jsonLdBody(SITE_STRUCTURED_DATA),
      type: "application/ld+json",
    },
  ],
});
