import { Option } from "effect";
import { describe, expect, it } from "vite-plus/test";
import { NO_OVERRIDES } from "@/domain/fortune/methods/seimei/strokes.ts";
import { runAllFortunes } from "@/domain/fortune/run-all.ts";
import { SITE_METADATA } from "./site-metadata.content.ts";

const date = { day: 15, month: 1, year: 1990 };

describe("the site's metadata", () => {
  it("should count and list as many methods as the reading runs when the title and the preview name them", () => {
    const methodCount = Option.map(
      runAllFortunes({
        birthdate: date,
        mei: "俊樹",
        sei: "今井",
        strokeOverrides: NO_OVERRIDES,
        today: date,
      }),
      (report) => report.methods.length
    ).pipe(Option.getOrThrow);

    expect([
      SITE_METADATA.methods.length,
      SITE_METADATA.title.includes(`${methodCount}つの占い`),
      SITE_METADATA.description.includes(`${methodCount}つの占い`),
    ]).toStrictEqual([methodCount, true, true]);
  });
});
