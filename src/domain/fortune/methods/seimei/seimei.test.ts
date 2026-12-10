import { Option } from "effect";
import { describe, expect, it } from "vite-plus/test";
import { luckOf } from "./number-meanings.ts";
import { personalityStrokes, seimeiMethod } from "./seimei.ts";
import {
  findUnknownChars,
  lookupStrokes,
  NO_OVERRIDES,
  parseStrokeOverrides,
  serializeStrokeOverrides,
  splitChars,
} from "./strokes.ts";

describe(lookupStrokes, () => {
  it.each([
    ["山", 3],
    ["藤", 18],
    ["沢", 7],
    ["澤", 16],
    ["か", 3],
    ["が", 5],
    ["ぱ", 4],
    ["ゃ", 3],
    ["々", 3],
    ["ヴ", 5],
    ["ゝ", 1],
    ["ゞ", 3],
    ["ヽ", 1],
    ["ヾ", 3],
  ])(
    "should count %s as %i strokes when the sources are looked up",
    (char, strokes) => {
      expect(lookupStrokes(char, NO_OVERRIDES)).toStrictEqual(
        Option.some(strokes)
      );
    }
  );

  it("should take the typed-in count when the character has an override", () => {
    expect(lookupStrokes("髙", new Map([["髙", 11]]))).toStrictEqual(
      Option.some(11)
    );
  });

  it.each(["A", "ゔ゙", "゙"])(
    "should find no count when the character is %j",
    (char) => {
      expect(Option.isNone(lookupStrokes(char, NO_OVERRIDES))).toBeTruthy();
    }
  );
});

describe(splitChars, () => {
  it("should drop the variation selector and the spaces when the name holds them", () => {
    expect(splitChars("葛︀ 城")).toStrictEqual(["葛", "城"]);
  });
});

describe(findUnknownChars, () => {
  it("should list the character the dictionary lacks when the name holds one", () => {
    expect(findUnknownChars("髙橋髙", NO_OVERRIDES)).toStrictEqual(["髙"]);
  });

  it("should list nothing when an override counts the character", () => {
    expect(
      findUnknownChars("髙橋", parseStrokeOverrides("髙:11"))
    ).toStrictEqual([]);
  });

  it("should list nothing when the name holds a small kana that counts as its full size", () => {
    expect(findUnknownChars("ゕゖヵ", NO_OVERRIDES)).toStrictEqual([]);
  });

  it("should list nothing when the URL writes the counted character decomposed", () => {
    expect(
      findUnknownChars("ゞ", parseStrokeOverrides("ゝ\u{3099}:3"))
    ).toStrictEqual([]);
  });
});

describe(parseStrokeOverrides, () => {
  it.each(["髙:1", "髙:79"])("should keep the pair when it is %j", (value) => {
    expect(parseStrokeOverrides(value).size).toBe(1);
  });

  it.each([
    "髙:0",
    "髙:-1",
    "髙:1.5",
    "あい:3",
    "あいう:3",
    "x:abc",
    "髙:80",
    ":5",
    "髙:",
    "",
  ])("should skip the pair when it is %j", (value) => {
    expect(parseStrokeOverrides(value).size).toBe(0);
  });
});

describe(serializeStrokeOverrides, () => {
  it("should write each override as 字:画 when the overrides are serialized", () => {
    expect(
      serializeStrokeOverrides(
        new Map([
          ["髙", 11],
          ["﨑", 12],
        ])
      )
    ).toBe("髙:11,﨑:12");
  });
});

describe(personalityStrokes, () => {
  it.each<readonly [string, string, Option.Option<number>]>([
    // 田5 + 太4
    ["山田", "太郎", Option.some(9)],
    // 林8 + 修10
    ["林", "修", Option.some(18)],
    // 木4 + 光6
    ["佐々木", "光", Option.some(10)],
    ["髙橋", "一", Option.none()],
    ["", "一", Option.none()],
    ["山", "", Option.none()],
    // 𠮷 stands after the given name's first character, which alone the 人格 reads.
    ["山田", "太𠮷", Option.none()],
  ])(
    "should give %s %s the 人格 %o when the strokes are counted",
    (sei, mei, expected) => {
      expect(personalityStrokes(sei, mei, NO_OVERRIDES)).toStrictEqual(
        expected
      );
    }
  );
});

describe(seimeiMethod, () => {
  it("should read the theme from the 人格's last digit when the name is counted", () => {
    expect(seimeiMethod("山田", "太郎", NO_OVERRIDES).themes).toStrictEqual([
      "insight",
    ]);
  });

  it.each([
    // 人格 10: 林8 + 二2
    ["林", "二", "insight"],
    // 人格 11: 林8 + 三3
    ["林", "三", "care"],
    // 人格 9: 林8 + 一1
    ["林", "一", "insight"],
    // 人格 13: 林8 + 田5
    ["林", "田", "express"],
    // 人格 14: 林8 + 光6
    ["林", "光", "express"],
    // 人格 15: 林8 + 花7
    ["林", "花", "steady"],
    // 人格 16: 林8 + 林8
    ["林", "林", "steady"],
    // 人格 17: 林8 + 郎9
    ["林", "郎", "lead"],
    // 人格 18: 林8 + 修10
    ["林", "修", "lead"],
    // 人格 12: 林8 + 太4
    ["林", "太", "care"],
  ])(
    "should give %s %s the theme %s when its 人格 is read by the last digit",
    (sei, mei, theme) => {
      expect(seimeiMethod(sei, mei, NO_OVERRIDES).themes).toStrictEqual([
        theme,
      ]);
    }
  );

  it("should give no theme when a character is uncounted", () => {
    expect(seimeiMethod("髙橋", "一", NO_OVERRIDES).themes).toStrictEqual([]);
  });
});

describe(luckOf, () => {
  it.each([
    [81, 82, 2],
    [81, 161, 81],
    [81, 165, 5],
    [81, 81, 81],
  ])(
    "should read %i-and-over totals as their place in the eighty-one when the total is %i, like %i",
    (_limit, total, same) => {
      expect([total, luckOf(total)]).toStrictEqual([total, luckOf(same)]);
    }
  );

  it.each([
    [1, "大吉"],
    [2, "凶"],
    [5, "大吉"],
    [82, "凶"],
    [161, "大吉"],
    [165, "大吉"],
    [162, "凶"],
  ])("should give %i strokes %s when looked up", (total, luck) => {
    expect(luckOf(total)).toBe(luck);
  });
});
