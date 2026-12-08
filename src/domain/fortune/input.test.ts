import { Option } from "effect";
import { describe, expect, it } from "vite-plus/test";
import { isBirthdateInRange, nameProblem } from "./input.ts";
import type { NameField } from "./input.ts";

const TODAY = { day: 8, month: 12, year: 2026 };

describe(nameProblem, () => {
  it.each<readonly [NameField, string, Option.Option<string>]>([
    ["sei", "", Option.some("姓を入力してください")],
    ["mei", "  ", Option.some("名を入力してください")],
    [
      "sei",
      "一二三四五六七八九十壱",
      Option.some("姓は10文字以内で入力してください"),
    ],
    ["mei", "一二三四五六七八九十", Option.none()],
    ["sei", " 山田 ", Option.none()],
  ])(
    "should answer %s %j with %o when the name is read",
    (field, value, expected) => {
      expect(nameProblem(field, value)).toStrictEqual(expected);
    }
  );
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
