/**
 * Numerology in the Pythagorean way.
 *
 * - Life path: add every digit of the birth date (eight digits) and keep
 *   adding the digits of the total until one digit is left, stopping at 11, 22
 *   or 33, the master numbers. 1990-07-15 gives 1+9+9+0+0+7+1+5 = 32, then 5.
 * - Birthday: the day reduced the same way.
 * The name numbers (destiny, soul, personality) need the name's reading, which
 * kanji alone do not settle, so they are not computed.
 */
import { Array, Match, String } from "effect";
import type { SimpleDate } from "@/domain/fortune/core/date.ts";
import type { MethodResult, ThemeKey } from "@/domain/fortune/types.ts";

const MASTER_NUMBERS: ReadonlySet<number> = new Set([11, 22, 33]);

const digitSum = (n: number): number =>
  Array.reduce(
    String.split("")(`${n}`),
    0,
    (total, digit) => total + Number(digit)
  );

const isReduced = (n: number, keepMaster: boolean): boolean =>
  n <= 9 || (keepMaster && MASTER_NUMBERS.has(n));

/** The digits added until one is left, keeping 11, 22 and 33 where asked. */
export const reduceNumber = (n: number, keepMaster: boolean): number => {
  if (isReduced(n, keepMaster)) {
    return n;
  }
  return reduceNumber(digitSum(n), keepMaster);
};

export const lifePathNumber = ({ year, month, day }: SimpleDate): number =>
  reduceNumber(digitSum(year) + digitSum(month) + digitSum(day), true);

/** The day reduced; a day is at most 31, so it never reaches 33. */
export const birthdayNumber = ({ day }: SimpleDate): number =>
  reduceNumber(day, true);

const themeOf = (n: number): ThemeKey =>
  Match.value(n).pipe(
    Match.whenOr(1, 8, (): ThemeKey => "lead"),
    Match.whenOr(2, 6, 9, 33, (): ThemeKey => "care"),
    Match.when(3, (): ThemeKey => "express"),
    Match.whenOr(4, 22, (): ThemeKey => "steady"),
    Match.whenOr(7, 11, (): ThemeKey => "insight"),
    Match.orElse((): ThemeKey => "free")
  );

export const numerologyMethod = (date: SimpleDate): MethodResult => {
  const lifePath = lifePathNumber(date);
  return {
    headline: `ライフパス ${lifePath}`,
    id: "numerology",
    themes: [themeOf(lifePath)],
  };
};
