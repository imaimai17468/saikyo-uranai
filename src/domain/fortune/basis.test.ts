import { Array, Option, pipe } from "effect";
import { describe, expect, it } from "vite-plus/test";
import { NO_FRAMES } from "./basis.content.ts";
import { readingBasis } from "./basis.ts";
import type { BasisEntry } from "./basis.ts";
import { NO_OVERRIDES } from "./methods/seimei/strokes.ts";
import { runAllFortunes } from "./run-all.ts";
import type { FortuneInput } from "./run-all.ts";

const INPUT: FortuneInput = {
  birthdate: { day: 15, month: 1, year: 1990 },
  mei: "太郎",
  sei: "山田",
  strokeOverrides: NO_OVERRIDES,
  today: { day: 9, month: 12, year: 2026 },
};

const basisOf = (input: FortuneInput): readonly BasisEntry[] =>
  pipe(
    runAllFortunes(input),
    Option.map((report) => report.basis),
    Option.getOrElse((): readonly BasisEntry[] => [])
  );

describe(readingBasis, () => {
  it("should write out what each method gave when the reading is made", () => {
    expect(
      pipe(
        basisOf(INPUT),
        Array.map((entry) => `${entry.key} ${entry.method}: ${entry.result}`)
      )
    ).toStrictEqual([
      "seimei 姓名判断: 人格 凶、外格 凶、総格 大吉",
      "numerology 数秘術: ライフパスナンバー 8、バースデーナンバー 6",
      "western 西洋占星術: 太陽星座 山羊座、月星座 乙女座",
      "sukuyo 宿曜占星術: 角宿",
      "kyusei 九星気学: 二黒土星",
      "maya マヤ暦: 太陽の紋章 赤い地球、銀河の音 1",
      "shichu 四柱推命: 日干 庚、中心星 印綬、五行 木0 火2 土3 金1 水0",
      "quiet 運気の周期: 静かな充電期 2027〜2029年",
      "birthColor 誕生日カラー: 澄空シアン",
      "themes テーマの集計: 先頭に立つ力 2、積み上げる力 2、変化を楽しむ力 2、寄りそう力 1、見抜く力 1、表現する力 1",
    ]);
  });

  it("should say the name has no frames when a character of it has no stroke count", () => {
    expect(
      pipe(
        basisOf({ ...INPUT, mei: "𠮷男" }),
        Array.findFirst((entry) => entry.key === "seimei"),
        Option.map((entry) => entry.result)
      )
    ).toStrictEqual(Option.some(NO_FRAMES));
  });
});
