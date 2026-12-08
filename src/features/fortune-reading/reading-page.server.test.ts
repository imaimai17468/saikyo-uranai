// @vitest-environment node

import { describe, expect, it } from "@effect/vitest";
import { Effect } from "effect";
import { TestClock } from "effect/testing";
import {
  loadReadingPage,
  readingPageProps,
  readingPagePropsToday,
} from "./reading-page.server.ts";
import type { ReadingPageProps, ReadingQuery } from "./reading-page.server.ts";

const TODAY = { day: 8, month: 12, year: 2026 };

const VALID: ReadingQuery = {
  birthdate: "1990-01-15",
  mei: "太郎",
  sei: "山田",
};

const kindOf = (props: ReadingPageProps): string => {
  if (props.kind === "refused") {
    return props.message;
  }
  return props.kind;
};

describe(readingPageProps, () => {
  it.each<readonly [ReadingQuery, string]>([
    [{}, "姓・名・生年月日を入力してください"],
    [{ ...VALID, sei: "  " }, "姓・名は漢字で入力してください"],
    [{ ...VALID, sei: "やまだ" }, "姓・名は漢字で入力してください"],
    [{ ...VALID, mei: "Taro" }, "姓・名は漢字で入力してください"],
    [
      { ...VALID, mei: "", sei: "やまだ" },
      "姓・名・生年月日を入力してください",
    ],
    [
      { ...VALID, mei: "一二三四五六七八九十壱", sei: "やまだ" },
      "姓・名は漢字で入力してください",
    ],
    [{ ...VALID, mei: "" }, "姓・名・生年月日を入力してください"],
    [
      { birthdate: "1990-01-15", mei: "太郎" },
      "姓・名・生年月日を入力してください",
    ],
    [
      { ...VALID, mei: "一二三四五六七八九十", sei: "一二三四五六七八九十" },
      "reading",
    ],
    [
      { ...VALID, birthdate: "1990-02-30" },
      "姓・名・生年月日を入力してください",
    ],
    [
      { ...VALID, sei: "一二三四五六七八九十壱" },
      "姓・名はそれぞれ10文字以内で入力してください",
    ],
    [
      { ...VALID, mei: "一二三四五六七八九十壱" },
      "姓・名はそれぞれ10文字以内で入力してください",
    ],
    [
      { ...VALID, birthdate: "1899-12-31" },
      "1900年1月1日から今日までの生年月日を入力してください",
    ],
    [
      { ...VALID, birthdate: "2026-12-09" },
      "1900年1月1日から今日までの生年月日を入力してください",
    ],
    [VALID, "reading"],
  ])(
    "should answer %o with %s when it is read on 2026-12-08",
    (query, expected) => {
      expect(kindOf(readingPageProps(query, TODAY))).toBe(expected);
    }
  );

  it("should hand the page the name and the birthdate when the reading is shown", () => {
    const props = readingPageProps(VALID, TODAY);
    expect(
      props.kind === "reading" && [props.sei, props.mei, props.birthdate]
    ).toStrictEqual(["山田", "太郎", { day: 15, month: 1, year: 1990 }]);
  });

  it("should read the stroke overrides when the name holds an unknown character", () => {
    const withOverride = readingPageProps(
      { ...VALID, mei: "𠮷男", strokes: "𠮷:6" },
      TODAY
    );
    const without = readingPageProps({ ...VALID, mei: "𠮷男" }, TODAY);
    expect(withOverride).not.toStrictEqual(without);
  });
});

describe(readingPagePropsToday, () => {
  it.effect(
    "should judge the birthdate against today in JST when the clock runs",
    () =>
      Effect.gen(function* () {
        // 2026-12-07T15:00:00Z is midnight JST on 2026-12-08.
        yield* TestClock.setTime(1_796_655_600_000);
        const props = yield* readingPagePropsToday({
          ...VALID,
          birthdate: "2026-12-08",
        });

        expect(props.kind).toBe("reading");
      })
  );
});

describe(loadReadingPage, () => {
  it.effect(
    "should show the reading when the query names a past birthdate",
    () =>
      Effect.gen(function* () {
        const props = yield* Effect.promise(() => loadReadingPage(VALID));

        expect(props.kind).toBe("reading");
      })
  );
});
