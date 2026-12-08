/**
 * Name reading by the 人格 of the Kumazaki school's five frames: the strokes
 * of the family name's last character and the given name's first. Strokes are
 * counted as `strokes.ts` says, and a name holding a character no source gives
 * a count for has no 人格.
 */
import { Array, Option, pipe } from "effect";
import { mod } from "@/domain/fortune/core/date.ts";
import { pick } from "@/domain/fortune/core/pick.ts";
import type { MethodResult, ThemeKey } from "@/domain/fortune/types.ts";
import { findUnknownChars, lookupStrokes, splitChars } from "./strokes.ts";
import type { StrokeOverrides } from "./strokes.ts";

const strokesOf =
  (overrides: StrokeOverrides) =>
  (char: string): Option.Option<number> =>
    lookupStrokes(char, overrides);

/** The 人格, or none where a character of the name has no stroke count. */
export const personalityStrokes = (
  sei: string,
  mei: string,
  overrides: StrokeOverrides
): Option.Option<number> =>
  pipe(
    Option.liftPredicate(
      findUnknownChars(sei + mei, overrides),
      Array.isReadonlyArrayEmpty
    ),
    Option.flatMap(() =>
      Option.all([
        pipe(Array.last(splitChars(sei)), Option.flatMap(strokesOf(overrides))),
        pipe(Array.head(splitChars(mei)), Option.flatMap(strokesOf(overrides))),
      ])
    ),
    Option.map(([last, first]) => last + first)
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
