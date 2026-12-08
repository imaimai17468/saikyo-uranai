import { Array, Option, pipe } from "effect";
import { describe, expect, it } from "vite-plus/test";
import { addDays } from "@/domain/fortune/core/date.ts";
import { NO_OVERRIDES } from "@/domain/fortune/methods/seimei/strokes.ts";
import {
  buildReading,
  elementExtremes,
  personalYearNumber,
} from "./reading.ts";
import type { Reading, ReadingFacts, ReadingSectionKey } from "./reading.ts";
import { runAllFortunes } from "./run-all.ts";
import type { ThemeScore } from "./themes.ts";

const THEMES: readonly [ThemeScore, ...ThemeScore[]] = [
  { score: 6, theme: "lead" },
  { score: 4, theme: "care" },
  { score: 2, theme: "insight" },
  { score: 2, theme: "express" },
  { score: 1, theme: "steady" },
  { score: 0, theme: "free" },
];

const factsWith = (caution: ReadingFacts["caution"]): ReadingFacts => ({
  birthColor: {
    hex: "#f6c933",
    message: "笑顔でみんなを照らすムードメーカーの色。",
    name: "ひまわりイエロー",
  },
  birthdate: { day: 15, month: 7, year: 1990 },
  caution,
  elementCounts: [1, 3, 1, 1, 0],
  lifePath: 5,
  themes: THEMES,
  today: { day: 8, month: 12, year: 2026 },
});

const LATER_CAUTION = { from: 2030, to: 2032 };

const bodyOf = (reading: Reading, key: ReadingSectionKey): string =>
  pipe(
    Array.findFirst(reading.sections, (section) => section.key === key),
    Option.match({ onNone: () => "", onSome: (section) => section.body })
  );

const flowFor = (caution: ReadingFacts["caution"]): string =>
  bodyOf(buildReading(factsWith(caution)), "flow");

const METHOD_NAMES: readonly string[] = [
  "姓名判断",
  "数秘術",
  "西洋占星術",
  "宿曜",
  "九星",
  "マヤ暦",
  "四柱推命",
  "六つ星",
  "誕生日カラー",
];

const readingTextOf = (reading: Reading): string =>
  Array.join(
    [
      reading.title,
      reading.catchphrase,
      reading.essence,
      ...pipe(
        reading.sections,
        Array.flatMap((section) => [
          section.body,
          section.outlook,
          ...pipe(
            section.points,
            Array.flatMap((point) => [point.label, point.text])
          ),
        ])
      ),
    ],
    ""
  );

describe(personalYearNumber, () => {
  it.each([
    // 7 + 1+5 + 2+0+2+6 = 23, then 5.
    [{ day: 15, month: 7, year: 1990 }, 2026, 5],
    // 7 + 1+5 + 2+0+2+7 = 24, then 6.
    [{ day: 15, month: 7, year: 1990 }, 2027, 6],
    // 1+2 + 3+1 + 2+0+2+6 = 17, then 8; a master number is not kept.
    [{ day: 31, month: 12, year: 2000 }, 2026, 8],
  ])(
    "should give %o in %i the personal year %i when the digits are added down",
    (birthdate, year, expected) => {
      expect(personalYearNumber(birthdate, year)).toBe(expected);
    }
  );
});

describe(elementExtremes, () => {
  it.each([
    [[1, 3, 1, 1, 0], { strong: 1, weak: 4 }],
    [[2, 2, 1, 1, 0], { strong: 0, weak: 4 }],
    [[1, 1, 1, 1, 2], { strong: 4, weak: 0 }],
  ])(
    "should give %o the extremes %o when ties go to the earlier element",
    (counts, expected) => {
      expect(elementExtremes(counts)).toStrictEqual(expected);
    }
  );
});

describe(buildReading, () => {
  it("should title the reading with the two leading themes when they are lead and care", () => {
    expect(buildReading(factsWith(LATER_CAUTION)).title).toBe(
      "先頭に立つ力 × 寄りそう力"
    );
  });

  it("should open the essence with the leading theme when lead scores highest", () => {
    expect(buildReading(factsWith(LATER_CAUTION)).essence).toContain(
      "自分で決めて動き出す力"
    );
  });

  it("should name the strongest element in the essence when 火 is most", () => {
    expect(buildReading(factsWith(LATER_CAUTION)).essence).toContain(
      "情熱と華やかさの気"
    );
  });

  it("should list a keyword from each theme and the strong element when the reading is built", () => {
    expect(buildReading(factsWith(LATER_CAUTION)).keywords).toStrictEqual([
      "決断",
      "やさしさ",
      "情熱",
    ]);
  });

  it("should advise on the last theme when free scores lowest", () => {
    expect(
      bodyOf(buildReading(factsWith(LATER_CAUTION)), "weakness")
    ).toContain("いつもと違う道やお店");
  });

  it("should advise on the weakest element when 水 is least", () => {
    expect(
      bodyOf(buildReading(factsWith(LATER_CAUTION)), "weakness")
    ).toContain("休む・ゆだねる気");
  });

  it("should give the lucky colour and number from the weak element and life path when the reading is built", () => {
    const { lucky } = buildReading(factsWith(LATER_CAUTION));
    expect([lucky.colorName, lucky.number]).toStrictEqual(["ネイビー", 5]);
  });

  it("should keep the birth colour as handed when the reading is built", () => {
    expect(buildReading(factsWith(LATER_CAUTION)).birthColor.name).toBe(
      "ひまわりイエロー"
    );
  });

  it("should end the relations section with the listening note when neither leading theme is care", () => {
    const reading = buildReading({
      ...factsWith(LATER_CAUTION),
      themes: [
        { score: 6, theme: "lead" },
        { score: 4, theme: "insight" },
      ],
    });
    expect(bodyOf(reading, "relations")).toContain("相手の話を最後まで聞く");
  });

  it("should leave out the listening note when a leading theme is care", () => {
    expect(
      bodyOf(buildReading(factsWith(LATER_CAUTION)), "relations")
    ).not.toContain("相手の話を最後まで聞く");
  });

  it.each([
    [
      { from: 2026, to: 2028 },
      "ただしこの2年は、運気の流れとしては静かな充電期",
    ],
    [{ from: 2024, to: 2026 }, "ただし今年は、運気の流れとしては静かな充電期"],
    [{ from: 2027, to: 2029 }, "来年は運気の流れとして静かな充電期に入る"],
    [{ from: 2030, to: 2032 }, "次に訪れる静かな充電期は2030〜2032年ごろ"],
  ])(
    "should note the quiet period %o as %s when the flow is read in 2026",
    (caution, sentence) => {
      expect(flowFor(caution)).toContain(sentence);
    }
  );

  it("should mention the quiet period once when it covers both years", () => {
    expect(
      Array.length(flowFor({ from: 2026, to: 2028 }).split("充電期"))
    ).toBe(2);
  });

  it("should name this year's and next year's personal years when the flow is read", () => {
    expect(flowFor(LATER_CAUTION)).toContain("今年（2026年）は「変化の年」。");
  });
});

describe(runAllFortunes, () => {
  it.each(Array.range(0, 39))(
    "should name no method in the text when the birthdate is %i steps from 1960",
    (step) => {
      const text = pipe(
        runAllFortunes({
          birthdate: addDays({ day: 1, month: 1, year: 1960 }, step * 563),
          mei: "花子",
          sei: "佐藤",
          strokeOverrides: NO_OVERRIDES,
          today: { day: 8, month: 12, year: 2026 },
        }),
        Option.map((report) => readingTextOf(report.reading)),
        Option.getOrElse(() => "")
      );
      expect(
        pipe(
          METHOD_NAMES,
          Array.filter((name) => text.includes(name))
        )
      ).toStrictEqual([]);
    }
  );
});
