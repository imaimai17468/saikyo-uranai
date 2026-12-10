import { Option } from "effect";
import { describe, expect, it } from "vite-plus/test";
import { isBirthdateInRange, nameProblem } from "./input.ts";
import type { NameProblem } from "./input.ts";

const TODAY = { day: 8, month: 12, year: 2026 };

describe(nameProblem, () => {
  it.each<readonly [string, Option.Option<NameProblem>]>([
    ["", Option.some("missing")],
    ["山田", Option.none()],
    ["佐々木", Option.none()],
    ["々", Option.none()],
    ["𠮷", Option.none()],
    // 葛 followed by the variation selector U+E0100.
    ["葛\u{E0100}", Option.none()],
    ["一二三四五六七八九十", Option.none()],
    ["一二三四五六七八九十壱", Option.some("tooLong")],
    // Ten characters, two of them written with a variation selector.
    ["葛\u{E0100}葛\u{E0100}三四五六七八九十", Option.none()],
    ["やまだ", Option.none()],
    ["ヤマダ", Option.none()],
    ["山田まり", Option.none()],
    ["ゆゞ", Option.none()],
    ["ヴィクトリア", Option.none()],
    ["ヒカルーヶヽヾ", Option.none()],
    ["ぁゖ", Option.none()],
    ["ァヺ", Option.none()],
    // が written as か and the combining voiced sound mark.
    ["か\u{3099}", Option.none()],
    ["か\u{3099}".repeat(10), Option.none()],
    ["か\u{3099}".repeat(11), Option.some("tooLong")],
    ["さゝき", Option.none()],
    ["ゟ", Option.some("unsupportedChars")],
    ["ヿ", Option.some("unsupportedChars")],
    ["ｶﾀｶﾅ", Option.some("unsupportedChars")],
    ["Yamada", Option.some("unsupportedChars")],
    ["山田1", Option.some("unsupportedChars")],
    ["山・田", Option.some("unsupportedChars")],
    ["山田 ", Option.some("unsupportedChars")],
    ["山　田", Option.some("unsupportedChars")],
    [" ", Option.some("unsupportedChars")],
    ["山ヶ田", Option.none()],
    ["\u{E0100}", Option.some("unsupportedChars")],
  ])("should answer %j with %o when the name is read", (value, expected) => {
    expect(nameProblem(value)).toStrictEqual(expected);
  });
});

describe(isBirthdateInRange, () => {
  it.each([
    [{ day: 31, month: 12, year: 1899 }, false],
    [{ day: 1, month: 1, year: 1900 }, true],
    [TODAY, true],
    [{ day: 9, month: 12, year: 2026 }, false],
  ])("should answer %o with %s when today is 2026-12-08", (date, expected) => {
    expect(isBirthdateInRange(date, TODAY)).toBe(expected);
  });
});
