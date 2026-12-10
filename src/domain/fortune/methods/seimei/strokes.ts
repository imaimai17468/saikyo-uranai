/**
 * Characters to stroke counts.
 *
 * Counts follow the shinjitai as written today (氵 3, 艹 3, 阝 3), not the
 * kyūjitai that the Kumazaki school originally counted.
 *
 * Kanji counts come from KANJIDIC2 (The Electronic Dictionary Research and
 * Development Group, EDRDG, https://www.edrdg.org/wiki/index.php/KANJIDIC_Project),
 * licensed under Creative Commons Attribution-ShareAlike 4.0.
 * `src/domain/fortune/data/kanji-strokes.json` regroups its first
 * `stroke_count` by count, under the same licence; `scripts/build-kanji-strokes.py`
 * builds it.
 *
 * The kana counts are this app's own table, in `kana-strokes.values.ts`.
 */
import { Array, Option, pipe, Record, String } from "effect";
import kanjiData from "@/domain/fortune/data/kanji-strokes.json";
import {
  KANA_STROKES,
  MARK_STROKES,
  SMALL_KANA,
} from "./kana-strokes.values.ts";

const KANJI_STROKES: ReadonlyMap<string, number> = new Map(
  Array.flatMap(Record.toEntries(kanjiData.byStrokes), ([strokes, chars]) =>
    Array.map(Array.fromIterable(chars), (char) => [char, Number(strokes)])
  )
);

const plainKanaStrokes = (char: string): Option.Option<number> =>
  Option.fromNullishOr(KANA_STROKES.get(char));

/** A kana with a voicing mark, split by NFD into the kana and the mark. */
const markedKanaStrokes = (char: string): Option.Option<number> => {
  const [head, mark, ...rest] = Array.fromIterable(char.normalize("NFD"));
  return pipe(
    Option.all({
      base: pipe(Option.fromNullishOr(head), Option.flatMap(plainKanaStrokes)),
      extra: pipe(
        Option.fromNullishOr(mark),
        Option.flatMap((value) => Option.fromNullishOr(MARK_STROKES.get(value)))
      ),
    }),
    Option.filter(() => Array.isReadonlyArrayEmpty(rest)),
    Option.map(({ base, extra }) => base + extra)
  );
};

const kanaStrokes = (char: string): Option.Option<number> => {
  const full = pipe(
    Option.fromNullishOr(SMALL_KANA.get(char)),
    Option.getOrElse(() => char)
  );
  return pipe(
    plainKanaStrokes(full),
    Option.orElse(() => markedKanaStrokes(full))
  );
};

/** Stroke counts the user typed in for characters the dictionary lacks. */
export type StrokeOverrides = ReadonlyMap<string, number>;

export const NO_OVERRIDES: StrokeOverrides = new Map();

const VARIATION_AND_SPACE = /[︀-️\u{E0100}-\u{E01EF}\s]/gu;

/** The characters of a name, without variation selectors or spaces. */
export const splitChars = (text: string): readonly string[] =>
  Array.fromIterable(
    String.replaceAll(VARIATION_AND_SPACE, "")(text.normalize("NFC"))
  );

/** The stroke count of one character, or none where nothing gives one. */
export const lookupStrokes = (
  char: string,
  overrides: StrokeOverrides
): Option.Option<number> =>
  pipe(
    Option.fromNullishOr(overrides.get(char)),
    Option.orElse(() => Option.fromNullishOr(KANJI_STROKES.get(char))),
    Option.orElse(() => kanaStrokes(char))
  );

/** The characters of `text` no source gives a stroke count for, each once. */
export const findUnknownChars = (
  text: string,
  overrides: StrokeOverrides
): readonly string[] =>
  Array.dedupe(
    Array.filter(splitChars(text), (char) =>
      Option.isNone(lookupStrokes(char, overrides))
    )
  );

/** The largest stroke count the form takes for one character. */
export const MAX_STROKES = 79;

/** A stroke count as typed, where it is a whole number from 1 to `MAX_STROKES`. */
export const parseStrokeCount = (value: string): Option.Option<number> =>
  pipe(
    Option.some(Number(value)),
    Option.filter(
      (strokes) =>
        Number.isInteger(strokes) && strokes > 0 && strokes <= MAX_STROKES
    )
  );

type Override = readonly [string, number];

const parseOverridePair = (pair: string): Option.Option<Override> => {
  const [char, count] = String.split(":")(pair);
  return pipe(
    Option.all({
      char: pipe(
        Option.fromNullishOr(char),
        Option.map(splitChars),
        Option.filter((chars) => Array.length(chars) < 2),
        Option.flatMap(Array.head)
      ),
      strokes: pipe(
        Option.fromNullishOr(count),
        Option.flatMap(parseStrokeCount)
      ),
    }),
    Option.map(({ char: value, strokes }): Override => [value, strokes])
  );
};

/** Overrides written for the URL as `字:画,字:画`, skipping a malformed pair. */
export const parseStrokeOverrides = (value: string): StrokeOverrides =>
  new Map(
    Array.getSomes(
      Array.map(String.split(",")(value), (pair) => parseOverridePair(pair))
    )
  );

/** Overrides as the URL carries them. */
export const serializeStrokeOverrides = (overrides: StrokeOverrides): string =>
  Array.join(
    Array.map(
      Array.fromIterable(overrides),
      ([char, strokes]) => `${char}:${strokes}`
    ),
    ","
  );
