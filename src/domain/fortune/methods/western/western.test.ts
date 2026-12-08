import { Option, pipe } from "effect";
import { describe, expect, it } from "vite-plus/test";
import { calcWestern, westernMethod } from "./western.ts";

describe(westernMethod, () => {
  it.each([
    [{ day: 15, month: 8, year: 1990 }, "獅子座"],
    [{ day: 1, month: 1, year: 2000 }, "山羊座"],
    [{ day: 25, month: 12, year: 1964 }, "山羊座"],
    [{ day: 29, month: 2, year: 2008 }, "魚座"],
    [{ day: 30, month: 4, year: 1975 }, "牡牛座"],
    // The Sun enters 獅子座 at 16:44 JST on 2024-07-22, after noon.
    [{ day: 22, month: 7, year: 2024 }, "蟹座"],
  ])("should give %o the Sun sign %s when read at noon JST", (date, sign) => {
    expect(westernMethod(date).headline).toBe(sign);
  });
});

describe(calcWestern, () => {
  it("should name the sign the Sun moves into when the day is a cusp", () => {
    expect(
      pipe(
        calcWestern({ day: 22, month: 7, year: 2024 }).sunCusp,
        Option.map((c) => c.to)
      )
    ).toStrictEqual(Option.some(4));
  });

  it("should give the time the Sun moves when the day is a cusp", () => {
    expect(
      pipe(
        calcWestern({ day: 22, month: 7, year: 2024 }).sunCusp,
        Option.map((c) => c.time)
      )
    ).toStrictEqual(Option.some("16時44分"));
  });

  it("should find no cusp when the Sun stays in one sign all day", () => {
    expect(
      Option.isNone(calcWestern({ day: 10, month: 7, year: 2024 }).sunCusp)
    ).toBeTruthy();
  });

  it.each([
    [{ day: 1, month: 5, year: 2001 }, 1],
    [{ day: 2, month: 5, year: 2001 }, 2],
  ])(
    "should give %o %i Moon signs when the Moon is read through the day",
    (date, count) => {
      expect(calcWestern(date).moon).toHaveLength(count);
    }
  );
});
