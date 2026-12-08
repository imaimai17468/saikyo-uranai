import { Option } from "effect";
import { describe, expect, it } from "vite-plus/test";
import { normalizeNumber, luckOf } from "./number-meanings.ts";
import { calcSeimei, seimeiMethod } from "./seimei.ts";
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
  ])(
    "should count %s as %i strokes when the sources are looked up",
    (char, strokes) => {
      expect(
        Option.map(lookupStrokes(char, NO_OVERRIDES), (c) => c.strokes)
      ).toStrictEqual(Option.some(strokes));
    }
  );

  it("should take the typed-in count when the character has an override", () => {
    expect(lookupStrokes("髙", new Map([["髙", 11]]))).toStrictEqual(
      Option.some({ char: "髙", source: "manual", strokes: 11 })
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
});

describe(parseStrokeOverrides, () => {
  it.each(["髙:0", "あい:3", "x:abc", "髙:80", ":5", ""])(
    "should skip the pair when it is %j",
    (value) => {
      expect(parseStrokeOverrides(value).size).toBe(0);
    }
  );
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

describe(calcSeimei, () => {
  // 山3 田5 太4 郎9: 総格 21, the example name-reading guides use.
  it("should give 天8 人9 地13 外12 総21 when the name is 山田太郎", () => {
    expect(calcSeimei("山田", "太郎", NO_OVERRIDES)).toMatchObject({
      frames: { chi: 13, gai: 12, jin: 9, sou: 21, ten: 8 },
    });
  });

  // 林8 修10
  it("should add a spirit stroke to each one-character name when the name is 林修", () => {
    expect(calcSeimei("林", "修", NO_OVERRIDES)).toMatchObject({
      frames: { chi: 11, gai: 2, jin: 18, sou: 18, ten: 9 },
    });
  });

  // 佐7 々3 木4 / 光6
  it("should add the spirit stroke to the given name alone when the name is 佐々木光", () => {
    expect(calcSeimei("佐々木", "光", NO_OVERRIDES)).toMatchObject({
      frames: { chi: 7, gai: 11, jin: 10, sou: 20, ten: 14 },
    });
  });

  it("should name the uncounted character when the dictionary lacks it", () => {
    expect(calcSeimei("髙橋", "一", NO_OVERRIDES)).toMatchObject({
      unknownChars: ["髙"],
    });
  });

  it("should count nothing when a name is empty", () => {
    expect(calcSeimei("", "一", NO_OVERRIDES)).toMatchObject({
      unknownChars: [],
    });
  });
});

describe(seimeiMethod, () => {
  it("should head the result with 総格 when the name is counted", () => {
    expect(seimeiMethod("山田", "太郎", NO_OVERRIDES).headline).toBe(
      "総格 21画（大吉）"
    );
  });

  it("should give no theme when a character is uncounted", () => {
    expect(seimeiMethod("髙橋", "一", NO_OVERRIDES).themes).toStrictEqual([]);
  });
});

describe(normalizeNumber, () => {
  it.each([
    [81, 81],
    [82, 2],
    [161, 81],
    [165, 5],
  ])("should bring %i to %i when it is above 81", (n, normalized) => {
    expect(normalizeNumber(n)).toBe(normalized);
  });
});

describe(luckOf, () => {
  it.each([
    [1, "大吉"],
    [4, "凶"],
    [21, "大吉"],
    [30, "半吉"],
    [82, "凶"],
  ])("should give %i strokes %s when looked up", (n, luck) => {
    expect(luckOf(n)).toBe(luck);
  });
});
