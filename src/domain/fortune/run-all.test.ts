import { Array, Option, pipe } from "effect";
import { describe, expect, it } from "vite-plus/test";
import { NO_OVERRIDES } from "@/domain/fortune/methods/seimei/strokes.ts";
import { runAllFortunes } from "./run-all.ts";
import type { FortuneInput } from "./run-all.ts";
import { scoreThemes } from "./themes.ts";
import type { MethodResult, ThemeKey } from "./types.ts";

const methodWith = (themes: readonly ThemeKey[]): MethodResult => ({
  themes,
});

const METHODS: readonly MethodResult[] = [
  methodWith(["care"]),
  methodWith(["care", "lead"]),
  methodWith(["insight"]),
  methodWith(["lead"]),
];

const INPUT: FortuneInput = {
  birthdate: { day: 15, month: 7, year: 1990 },
  mei: "太郎",
  sei: "山田",
  strokeOverrides: NO_OVERRIDES,
  today: { day: 8, month: 12, year: 2026 },
};

describe(scoreThemes, () => {
  it("should rank every theme by score then theme order when some themes go unnamed", () => {
    expect(
      Array.map(scoreThemes(METHODS), (entry) => entry.theme)
    ).toStrictEqual(["lead", "care", "insight", "express", "steady", "free"]);
  });

  it("should score a theme once for each method naming it when the methods are added up", () => {
    expect(
      Array.map(scoreThemes(METHODS), (entry) => entry.score)
    ).toStrictEqual([2, 2, 1, 0, 0, 0]);
  });
});

describe(runAllFortunes, () => {
  it("should run all nine methods when the input is read", () => {
    expect(
      pipe(
        runAllFortunes(INPUT),
        Option.map((report) => Array.length(report.methods))
      )
    ).toStrictEqual(Option.some(9));
  });

  it("should build the nine sections in order when the reading is made", () => {
    expect(
      pipe(
        runAllFortunes(INPUT),
        Option.map((report) =>
          pipe(
            report.reading.sections,
            Array.map((section) => section.key)
          )
        )
      )
    ).toStrictEqual(
      Option.some([
        "portrait",
        "strength",
        "weakness",
        "work",
        "love",
        "relations",
        "money",
        "health",
        "flow",
      ])
    );
  });

  it("should carry the name and the birthdate when the input is read", () => {
    expect(
      pipe(
        runAllFortunes(INPUT),
        Option.map((report) => [report.sei, report.mei, report.birthdate])
      )
    ).toStrictEqual(Option.some(["山田", "太郎", INPUT.birthdate]));
  });

  it("should give the same reading when the same input is read twice", () => {
    expect(runAllFortunes(INPUT)).toStrictEqual(runAllFortunes(INPUT));
  });
});
