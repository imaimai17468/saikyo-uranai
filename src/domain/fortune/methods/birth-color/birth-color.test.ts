import { describe, expect, it } from "vite-plus/test";
import { birthColorMethod, birthColorOf } from "./birth-color.ts";

describe(birthColorOf, () => {
  it.each([
    [{ day: 10, month: 1, year: 2000 }, "朝霜ブルー"],
    [{ day: 11, month: 1, year: 2000 }, "澄空シアン"],
    [{ day: 31, month: 1, year: 2000 }, "夜明け前の藍"],
    [{ day: 25, month: 12, year: 2000 }, "星夜のネイビー"],
  ])(
    "should give %o the colour %s when its month and day are read",
    (date, name) => {
      expect(birthColorOf(date).name).toBe(name);
    }
  );

  it("should give a six-digit hex when the colour is read", () => {
    expect(birthColorOf({ day: 10, month: 1, year: 2024 }).hex).toMatch(
      /^#[0-9a-f]{6}$/u
    );
  });
});

describe(birthColorMethod, () => {
  it("should give the family's theme when the colour is read", () => {
    expect(
      birthColorMethod({ day: 15, month: 7, year: 1990 }).themes
    ).toStrictEqual(["express"]);
  });
});
