import { describe, expect, it } from "vite-plus/test";
import {
  birthdateValue,
  dayChoices,
  formProblems,
  messageFor,
  nameFieldOf,
  shownProblems,
  strokeOverridesOf,
  strokesValue,
  UNCHECKED_NAMES,
  unknownCharsIn,
  yearChoices,
} from "./form-values.ts";
import type { FormField, FormValues, FormView } from "./form-values.ts";

const TODAY = { day: 8, month: 12, year: 2026 };

const EMPTY_VALUES: FormValues = {
  day: "",
  mei: "",
  month: "",
  sei: "",
  strokes: {},
  year: "",
};

const FILLED: FormValues = {
  ...EMPTY_VALUES,
  day: "15",
  mei: "太郎",
  month: "1",
  sei: "山田",
  year: "1990",
};

const UNKNOWN: FormValues = { ...FILLED, mei: "𠮷男" };

const fieldsOf = (values: FormValues): readonly FormField[] =>
  formProblems(values, TODAY).map((entry) => entry.field);

describe(unknownCharsIn, () => {
  it("should list a character the dictionary lacks when the name holds one", () => {
    expect(unknownCharsIn("山田𠮷男")).toStrictEqual(["𠮷"]);
  });
});

describe(birthdateValue, () => {
  it.each<readonly [Partial<FormValues>, string]>([
    [{ day: "15", month: "1", year: "1990" }, "1990-01-15"],
    [{ day: "", month: "1", year: "1990" }, ""],
    [{ day: "30", month: "2", year: "1990" }, ""],
  ])("should send %o as %j when the selects hold it", (patch, expected) => {
    expect(birthdateValue({ ...EMPTY_VALUES, ...patch })).toBe(expected);
  });
});

describe(yearChoices, () => {
  it("should offer the years from today's back to 1900 when the year select is drawn", () => {
    const years = yearChoices(TODAY);
    expect([years[0], years.at(-1), years.length]).toStrictEqual([
      2026, 1900, 127,
    ]);
  });
});

describe(dayChoices, () => {
  it.each([
    ["", "", 31],
    ["", "2", 29],
    ["2023", "2", 28],
    ["2024", "2", 29],
    ["2024", "4", 30],
  ])(
    "should offer as many days as the year %j and month %j hold when the day select is drawn",
    (year, month, count) => {
      expect(dayChoices(year, month)).toHaveLength(count);
    }
  );
});

describe(strokeOverridesOf, () => {
  it.each<
    readonly [Readonly<Record<string, string>>, ReadonlyMap<string, number>]
  >([
    [{ 𠮷: "6" }, new Map([["𠮷", 6]])],
    [{ 𠮷: "" }, new Map()],
    [{ 𠮷: "80" }, new Map()],
    [{ 森: "3", 𠮷: "6" }, new Map([["𠮷", 6]])],
  ])("should keep %o as %o when the name holds 𠮷", (strokes, expected) => {
    expect(strokeOverridesOf({ ...UNKNOWN, strokes })).toStrictEqual(expected);
  });
});

describe(strokesValue, () => {
  it("should carry the overrides as the URL does when one is typed", () => {
    expect(strokesValue({ ...UNKNOWN, strokes: { 𠮷: "6" } })).toBe("𠮷:6");
  });
});

describe(formProblems, () => {
  it.each<readonly [FormValues, readonly FormField[]]>([
    [FILLED, []],
    [EMPTY_VALUES, ["sei", "mei", "birthdate"]],
    [{ ...FILLED, year: "2027" }, ["birthdate"]],
    [UNKNOWN, ["strokes"]],
    [{ ...UNKNOWN, strokes: { 𠮷: "6" } }, []],
  ])(
    "should find problems in %o at %o when the form is sent",
    (values, fields) => {
      expect(fieldsOf(values)).toStrictEqual(fields);
    }
  );

  it("should name each character still missing a count when the form is sent", () => {
    expect(
      messageFor(formProblems({ ...UNKNOWN, mei: "𠮷髙" }, TODAY), "strokes")
    ).toBe("「𠮷・髙」の画数を入力してください");
  });

  it.each<readonly [FormValues, FormField, string]>([
    [EMPTY_VALUES, "sei", "入力してください"],
    [EMPTY_VALUES, "mei", "入力してください"],
    [
      { ...FILLED, sei: "Yamada" },
      "sei",
      "漢字・ひらがな・カタカナで入力してください",
    ],
    [
      { ...FILLED, mei: "一二三四五六七八九十壱" },
      "mei",
      "10字以内にしてください",
    ],
    [EMPTY_VALUES, "birthdate", "生年月日を選んでください"],
    [
      { ...FILLED, year: "2027" },
      "birthdate",
      "1900年1月1日から今日までの生年月日を選んでください",
    ],
  ])(
    "should tell %o at %s %s when the form is sent",
    (values, field, message) => {
      expect(messageFor(formProblems(values, TODAY), field)).toBe(message);
    }
  );
});

describe(shownProblems, () => {
  it.each<readonly [string, FormView, readonly FormField[]]>([
    [
      "nothing before anything is checked",
      {
        checked: UNCHECKED_NAMES,
        composing: "none",
        submitted: false,
        today: TODAY,
        values: EMPTY_VALUES,
      },
      [],
    ],
    [
      "nothing while an IME composes a name not yet checked",
      {
        checked: UNCHECKED_NAMES,
        composing: "none",
        submitted: false,
        today: TODAY,
        values: { ...EMPTY_VALUES, sei: "やまだ" },
      },
      [],
    ],
    [
      "the checked family name in half-width kana",
      {
        checked: { mei: "", sei: "ﾔﾏﾀﾞ" },
        composing: "none",
        submitted: false,
        today: TODAY,
        values: { ...EMPTY_VALUES, sei: "ﾔﾏﾀﾞ" },
      },
      ["sei"],
    ],
    [
      "the checked given name in latin letters",
      {
        checked: { mei: "Taro", sei: "山田" },
        composing: "none",
        submitted: false,
        today: TODAY,
        values: { ...EMPTY_VALUES, mei: "Taro", sei: "山田" },
      },
      ["mei"],
    ],
    [
      "nothing for the name an IME is composing in, though its last check found a space",
      {
        checked: { mei: "太郎", sei: "山田 " },
        composing: "sei",
        submitted: true,
        today: TODAY,
        values: { ...FILLED, sei: "山田 " },
      },
      [],
    ],
    [
      "the missing stroke count once the form is sent",
      {
        checked: { mei: "𠮷男", sei: "鈴木" },
        composing: "none",
        submitted: true,
        today: TODAY,
        values: { ...FILLED, mei: "𠮷男", sei: "鈴木" },
      },
      ["strokes"],
    ],
    [
      "every missing field once the form is sent",
      {
        checked: UNCHECKED_NAMES,
        composing: "none",
        submitted: true,
        today: TODAY,
        values: EMPTY_VALUES,
      },
      ["sei", "mei", "birthdate"],
    ],
    [
      "the missing birthdate alone once the names are fine and the form is sent",
      {
        checked: { mei: "太郎", sei: "山田" },
        composing: "none",
        submitted: true,
        today: TODAY,
        values: { ...EMPTY_VALUES, mei: "太郎", sei: "山田" },
      },
      ["birthdate"],
    ],
  ])(
    "should show %s when the form is in that state",
    (_label, view, fields) => {
      expect(shownProblems(view).map((entry) => entry.field)).toStrictEqual(
        fields
      );
    }
  );
});

describe(nameFieldOf, () => {
  it.each([
    ["sei", "sei"],
    ["mei", "mei"],
    ["day", "none"],
  ])("should name the input %s as %s when it composes", (name, field) => {
    const input = document.createElement("input");
    input.name = name;
    expect(nameFieldOf(input)).toBe(field);
  });

  it("should name nothing when the event comes from an element that is not an input", () => {
    const select = document.createElement("select");
    select.name = "sei";
    expect(nameFieldOf(select)).toBe("none");
  });
});

describe(messageFor, () => {
  it("should answer null when the field has no problem", () => {
    expect(messageFor([], "sei")).toBeNull();
  });
});
