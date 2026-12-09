import { Array, Option, pipe } from "effect";
import { assert, constantFrom, integer, property } from "fast-check";
import { describe, expect, it } from "vite-plus/test";
import { NO_OVERRIDES } from "@/domain/fortune/methods/seimei/strokes.ts";
import type { Reading } from "@/domain/fortune/reading.ts";
import { runAllFortunes } from "@/domain/fortune/run-all.ts";
import { japaneseDate } from "./japanese-date.ts";
import { exportFileName, readingMarkdown } from "./reading-export.ts";
import type { ReadingExport } from "./reading-export.ts";

const READING: Reading = {
  birthColor: { hex: "#5fb4e0", message: "始める人の色。", name: "澄空シアン" },
  catchphrase: "一歩前に出る人",
  essence: "決めて動く力があります。",
  keywords: ["決断", "継続"],
  lucky: {
    colorHex: "#6cbf6a",
    colorName: "若葉グリーン",
    item: "観葉植物",
    number: 8,
  },
  sections: [
    {
      body: "最初に口を開く人です。",
      key: "portrait",
      outlook: "責任ある立場に近づきます。",
      points: [
        { label: "人に見せる顔", text: "現実的な人です。" },
        { label: "役割", text: "導く役割です。" },
      ],
      title: "人物像",
    },
    {
      body: "いちばんの武器は決断です。",
      key: "strength",
      outlook: "",
      points: [],
      title: "強み",
    },
  ],
  title: "先頭に立つ力 × 積み上げる力",
};

const DOC: ReadingExport = {
  basis: [
    { key: "kyusei", method: "九星気学", result: "二黒土星" },
    { key: "sukuyo", method: "宿曜占星術", result: "角宿" },
  ],
  birthdate: { day: 15, month: 1, year: 1990 },
  mei: "太郎",
  readOn: { day: 9, month: 12, year: 2026 },
  reading: READING,
  sei: "山田",
  siteUrl: "https://uranai.imaim.ai/",
};

const BODY = `## あなたの本質

**先頭に立つ力 × 積み上げる力**

一歩前に出る人

キーワード: 決断・継続

決めて動く力があります。

誕生日カラーは澄空シアンで、始める人の色。

## 一 人物像

最初に口を開く人です。

- **人に見せる顔**: 現実的な人です。
- **役割**: 導く役割です。

**これから**: 責任ある立場に近づきます。

## 二 強み

いちばんの武器は決断です。

## 三 ラッキー

- 色: 若葉グリーン
- 数: 8
- もの: 観葉植物

## 鑑定の根拠

各占術の結果です。鑑定の本文はこれらに共通する傾向から作っています。

- **九星気学**: 二黒土星
- **宿曜占星術**: 角宿

---

鑑定は楽しみのための占いで、当たることや効果を保証するものではありません。健康やお金、進路のような大事なことは、この結果だけで決めないでください。

いまいまい占い https://uranai.imaim.ai/
`;

describe(readingMarkdown, () => {
  it("should write the name, the birthdate and every part of the reading when the identity is included", () => {
    expect(readingMarkdown(DOC, "include")).toBe(`# いまいまい占いの鑑定結果

- 鑑定日: 2026年12月9日
- 対象年: 2026年
- お名前: 山田 太郎
- 生年月日: 1990年1月15日

${BODY}`);
  });

  it("should say the name and the birthdate are left out when the identity is masked", () => {
    expect(readingMarkdown(DOC, "mask")).toBe(`# いまいまい占いの鑑定結果

- 鑑定日: 2026年12月9日
- 対象年: 2026年
> お名前と生年月日は載せていません。各占術の結果から生年月日を推測できる場合があります。

${BODY}`);
  });

  it("should leave out every form of the name and the birthdate when a real reading is masked", () => {
    const today = { day: 9, month: 12, year: 2026 };
    const leaks = (
      [sei, mei]: readonly [string, string],
      birthdate: {
        readonly year: number;
        readonly month: number;
        readonly day: number;
      }
    ): readonly string[] =>
      pipe(
        runAllFortunes({
          birthdate,
          mei,
          sei,
          strokeOverrides: NO_OVERRIDES,
          today,
        }),
        // The day of the reading is not the birthdate, and 「2026年12月9日」
        // holds 「2月9日」, so it is left out of what is searched.
        Option.map((report) =>
          readingMarkdown(
            { ...report, readOn: today, siteUrl: "https://uranai.imaim.ai/" },
            "mask"
          ).replaceAll(japaneseDate(today), "")
        ),
        Option.match({
          onNone: (): readonly string[] => [],
          onSome: (markdown) => {
            const { year, month, day } = birthdate;
            const iso = `${year}-${`${month}`.padStart(2, "0")}-${`${day}`.padStart(2, "0")}`;
            return pipe(
              [
                sei,
                mei,
                iso,
                `${year}年${month}月${day}日`,
                `${month}月${day}日`,
              ],
              Array.filter((form) => markdown.includes(form))
            );
          },
        })
      );
    expect(() => {
      assert(
        property(
          constantFrom<readonly [string, string]>(
            ["山田", "太郎"],
            ["佐藤", "花子"],
            ["小鳥遊", "さくら"],
            ["齋藤", "々子"]
          ),
          integer({ max: 2026, min: 1900 }),
          integer({ max: 12, min: 1 }),
          integer({ max: 28, min: 1 }),
          (name, year, month, day) =>
            Array.isReadonlyArrayEmpty(leaks(name, { day, month, year }))
        ),
        { numRuns: 40 }
      );
    }).not.toThrow();
  });
});

describe(exportFileName, () => {
  it.each([
    [{ day: 9, month: 3, year: 2026 }, "md", "imaimai-uranai-2026-03-09.md"],
    [
      { day: 25, month: 12, year: 2027 },
      "png",
      "imaimai-uranai-2027-12-25.png",
    ],
  ])(
    "should name the file for the day %o when it is saved as %s",
    (readOn, extension, expected) => {
      expect(exportFileName(readOn, extension)).toBe(expected);
    }
  );
});
