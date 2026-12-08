/**
 * Name reading by the five frames (五格) of the Kumazaki school. Strokes are
 * counted as `strokes.ts` says, and a name holding a character no source gives
 * a count for has no frames.
 */
import { Array, Option, pipe } from "effect";
import { mod } from "@/domain/fortune/core/date.ts";
import { pick } from "@/domain/fortune/core/pick.ts";
import type { MethodResult, ThemeKey } from "@/domain/fortune/types.ts";
import { luckOf } from "./number-meanings.ts";
import type { Luck } from "./number-meanings.values.ts";
import { findUnknownChars, lookupStrokes, splitChars } from "./strokes.ts";
import type { StrokeOverrides } from "./strokes.ts";

/** The five frames of a name. */
export interface Frames {
  readonly ten: number;
  readonly jin: number;
  readonly chi: number;
  readonly gai: number;
  readonly sou: number;
}

const sumOf = (strokes: readonly number[]): number =>
  Array.reduce(strokes, 0, (total, value) => total + value);

/** The spirit stroke a one-character name receives. */
const spiritStroke = (strokes: readonly number[]): number =>
  Number(Array.length(strokes) < 2);

const framesOf = (
  sei: readonly [number, ...number[]],
  mei: readonly [number, ...number[]]
): Frames => {
  const ten = sumOf(sei) + spiritStroke(sei);
  const chi = sumOf(mei) + spiritStroke(mei);
  const jin = Array.lastNonEmpty(sei) + Array.headNonEmpty(mei);
  return { chi, gai: ten + chi - jin, jin, sou: sumOf(sei) + sumOf(mei), ten };
};

const countedStrokes = (
  name: string,
  overrides: StrokeOverrides
): Option.Option<readonly [number, ...number[]]> =>
  pipe(
    splitChars(name),
    Array.map((char) => lookupStrokes(char, overrides)),
    Array.getSomes,
    Array.match({
      onEmpty: () => Option.none(),
      onNonEmpty: (strokes) => Option.some(strokes),
    })
  );

/**
 * The five frames of the name, or none where a character of it has no stroke
 * count or either name is empty:
 * - 天格: the family name's strokes, plus 1 where it is one character
 * - 人格: the family name's last character plus the given name's first
 * - 地格: the given name's strokes, plus 1 where it is one character
 * - 外格: 天格 + 地格 − 人格
 * - 総格: every stroke of both names, without the spirit strokes
 */
export const nameFrames = (
  sei: string,
  mei: string,
  overrides: StrokeOverrides
): Option.Option<Frames> =>
  pipe(
    Option.liftPredicate(
      findUnknownChars(sei + mei, overrides),
      Array.isReadonlyArrayEmpty
    ),
    Option.flatMap(() =>
      Option.all([
        countedStrokes(sei, overrides),
        countedStrokes(mei, overrides),
      ])
    ),
    Option.map(([seiStrokes, meiStrokes]) => framesOf(seiStrokes, meiStrokes))
  );

/** The fortunes of the name's 人格, 外格 and 総格. */
export interface FrameLucks {
  readonly jin: Luck;
  readonly gai: Luck;
  readonly sou: Luck;
}

/** The fortunes of the frames that speak of the person, or none where the name has no frames. */
export const nameFrameLucks = (
  ...name: Parameters<typeof nameFrames>
): Option.Option<FrameLucks> =>
  Option.map(nameFrames(...name), ({ jin, gai, sou }) => ({
    gai: luckOf(gai),
    jin: luckOf(jin),
    sou: luckOf(sou),
  }));

/** The 人格, or none where the name has no frames. */
export const personalityStrokes = (
  ...name: Parameters<typeof nameFrames>
): Option.Option<number> =>
  pipe(
    nameFrames(...name),
    Option.map((frames) => frames.jin)
  );

/**
 * The theme of the 人格's element, read from its last digit as name reading
 * commonly does: 1 and 2 wood, 3 and 4 fire, 5 and 6 earth, 7 and 8 metal, 9
 * and 0 water.
 */
const THEME_BY_ELEMENT: readonly [ThemeKey, ...ThemeKey[]] = [
  "care",
  "express",
  "steady",
  "lead",
  "insight",
];

const elementOfLastDigit = (strokes: number): number =>
  Math.floor(mod(strokes - 1, 10) / 2);

/** The method's result for the name `personalityStrokes` takes. */
export const seimeiMethod = (
  ...name: Parameters<typeof personalityStrokes>
): MethodResult => ({
  themes: pipe(
    personalityStrokes(...name),
    Option.match({
      onNone: (): readonly ThemeKey[] => [],
      onSome: (jin) => [pick(THEME_BY_ELEMENT, elementOfLastDigit(jin))],
    })
  ),
});
