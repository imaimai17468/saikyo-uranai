/**
 * Name reading by the five frames (五格) of the Kumazaki school, with the
 * spirit stroke (霊数):
 * - 天格: the strokes of the family name, plus 1 where it is one character
 * - 人格: the family name's last character plus the given name's first
 * - 地格: the strokes of the given name, plus 1 where it is one character
 * - 外格: 天格 + 地格 − 人格, spirit strokes included (総格 − 人格 where both
 *   names have two or more characters)
 * - 総格: every stroke of both names, without the spirit strokes
 * Strokes are counted as `strokes.ts` says.
 */
import { Array, Data, Match, Option, pipe } from "effect";
import { pick } from "@/domain/fortune/core/pick.ts";
import type { MethodResult, ThemeKey } from "@/domain/fortune/types.ts";
import { luckOf } from "./number-meanings.ts";
import type { Luck } from "./number-meanings.ts";
import { findUnknownChars, lookupStrokes, splitChars } from "./strokes.ts";
import type { CharStroke, StrokeOverrides } from "./strokes.ts";

export interface Frames {
  readonly ten: number;
  readonly jin: number;
  readonly chi: number;
  readonly gai: number;
  readonly sou: number;
}

export type SeimeiRaw = Data.TaggedEnum<{
  Counted: { readonly frames: Frames };
  Uncounted: { readonly unknownChars: readonly string[] };
}>;

const { Counted, Uncounted } = Data.taggedEnum<SeimeiRaw>();

const sumOf = (chars: readonly CharStroke[]): number =>
  Array.reduce(chars, 0, (total, char) => total + char.strokes);

/** The spirit stroke a one-character name receives. */
const spiritStroke = (chars: readonly CharStroke[]): number =>
  Number(Array.length(chars) === 1);

const framesOf = (
  sei: readonly [CharStroke, ...CharStroke[]],
  mei: readonly [CharStroke, ...CharStroke[]]
): Frames => {
  const ten = sumOf(sei) + spiritStroke(sei);
  const chi = sumOf(mei) + spiritStroke(mei);
  const jin = Array.lastNonEmpty(sei).strokes + Array.headNonEmpty(mei).strokes;
  return { chi, gai: ten + chi - jin, jin, sou: sumOf(sei) + sumOf(mei), ten };
};

const countedChars = (
  name: string,
  overrides: StrokeOverrides
): Option.Option<readonly [CharStroke, ...CharStroke[]]> =>
  Array.match(
    Array.getSomes(
      Array.map(splitChars(name), (char) => lookupStrokes(char, overrides))
    ),
    {
      onEmpty: () => Option.none(),
      onNonEmpty: (chars) => Option.some(chars),
    }
  );

/** The five frames, or the characters no source gives a stroke count for. */
export const calcSeimei = (
  sei: string,
  mei: string,
  overrides: StrokeOverrides
): SeimeiRaw => {
  const unknownChars = findUnknownChars(sei + mei, overrides);
  return pipe(
    Option.liftPredicate(unknownChars, Array.isReadonlyArrayEmpty),
    Option.flatMap(() =>
      Option.all([countedChars(sei, overrides), countedChars(mei, overrides)])
    ),
    Option.match({
      onNone: () => Uncounted({ unknownChars }),
      onSome: ([seiChars, meiChars]) =>
        Counted({ frames: framesOf(seiChars, meiChars) }),
    })
  );
};

/**
 * The theme of the 人格's element, read from its last digit as name reading
 * commonly does: 1 and 2 wood, 3 and 4 fire, 5 and 6 earth, 7 and 8 metal, 9
 * and 0 water.
 */
const THEME_BY_LAST_DIGIT: readonly [ThemeKey, ...ThemeKey[]] = [
  "insight",
  "care",
  "care",
  "express",
  "express",
  "steady",
  "steady",
  "lead",
  "lead",
  "insight",
];

const headlineOf = (total: number, luck: Luck): string =>
  `総格 ${total}画（${luck}）`;

/** The method's result for the name `calcSeimei` takes. */
export const seimeiMethod = (
  ...name: Parameters<typeof calcSeimei>
): MethodResult =>
  pipe(
    calcSeimei(...name),
    Match.valueTags({
      Counted: ({ frames }): MethodResult => ({
        headline: headlineOf(frames.sou, luckOf(frames.sou)),
        id: "seimei",
        themes: [pick(THEME_BY_LAST_DIGIT, frames.jin % 10)],
      }),
      Uncounted: (): MethodResult => ({
        headline: "画数を確認できない字があります",
        id: "seimei",
        themes: [],
      }),
    })
  );
