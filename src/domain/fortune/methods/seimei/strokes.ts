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
 * The kana counts are this app's own table, as each kana is written. A
 * dakuten adds 2, a handakuten 1, and a small kana counts as its full size.
 */
import { Array, Option, pipe, Record, String } from "effect";
import kanjiData from "@/domain/fortune/data/kanji-strokes.json";

const KANJI_STROKES: ReadonlyMap<string, number> = new Map(
  Array.flatMap(Record.toEntries(kanjiData.byStrokes), ([strokes, chars]) =>
    Array.map(Array.fromIterable(chars), (char) => [char, Number(strokes)])
  )
);

const kanaRow = (
  chars: string,
  strokes: readonly number[]
): readonly (readonly [string, number])[] =>
  Array.zip(Array.fromIterable(chars), strokes);

/** The plain kana and the marks a name may hold, with their stroke counts. */
const KANA_STROKES: ReadonlyMap<string, number> = new Map([
  ...kanaRow("あいうえお", [3, 2, 2, 2, 3]),
  ...kanaRow("かきくけこ", [3, 4, 1, 3, 2]),
  ...kanaRow("さしすせそ", [3, 1, 2, 3, 2]),
  ...kanaRow("たちつてと", [4, 2, 1, 1, 2]),
  ...kanaRow("なにぬねの", [5, 3, 2, 2, 1]),
  ...kanaRow("はひふへほ", [3, 1, 4, 1, 4]),
  ...kanaRow("まみむめも", [3, 2, 3, 2, 3]),
  ...kanaRow("やゆよ", [3, 2, 2]),
  ...kanaRow("らりるれろ", [2, 2, 1, 2, 1]),
  ...kanaRow("わゐゑをん", [2, 2, 3, 3, 1]),
  ...kanaRow("アイウエオ", [2, 2, 3, 3, 3]),
  ...kanaRow("カキクケコ", [2, 3, 2, 3, 2]),
  ...kanaRow("サシスセソ", [3, 3, 2, 2, 2]),
  ...kanaRow("タチツテト", [3, 3, 3, 3, 2]),
  ...kanaRow("ナニヌネノ", [2, 2, 2, 4, 1]),
  ...kanaRow("ハヒフヘホ", [2, 2, 1, 1, 4]),
  ...kanaRow("マミムメモ", [2, 3, 2, 2, 3]),
  ...kanaRow("ヤユヨ", [2, 2, 3]),
  ...kanaRow("ラリルレロ", [2, 2, 2, 1, 3]),
  ...kanaRow("ワヰヱヲン", [2, 4, 3, 3, 2]),
  // The iteration mark is counted as written, in 3 strokes.
  ...kanaRow("ー々ヶ", [1, 3, 3]),
]);

/** Each small kana and the full-size kana it counts as. */
const SMALL_KANA: ReadonlyMap<string, string> = new Map(
  Array.zip(
    Array.fromIterable("ぁぃぅぇぉっゃゅょゎァィゥェォッャュョヮ"),
    Array.fromIterable("あいうえおつやゆよわアイウエオツヤユヨワ")
  )
);

const DAKUTEN = "゙";
const HANDAKUTEN = "゚";

/** What a voicing mark adds to the kana it follows. */
const MARK_STROKES: ReadonlyMap<string, number> = new Map([
  [DAKUTEN, 2],
  [HANDAKUTEN, 1],
]);

const plainKanaStrokes = (char: string): Option.Option<number> =>
  Option.fromNullishOr(KANA_STROKES.get(char));

/** A kana with a voicing mark, split by NFD into the kana and the mark. */
const markedKanaStrokes = (char: string): Option.Option<number> => {
  const [head, mark, ...rest] = Array.fromIterable(char.normalize("NFD"));
  return pipe(
    Option.all({
      base: pipe(Option.fromNullishOr(head), Option.flatMap(plainKanaStrokes)),
      extra: Option.fromNullishOr(MARK_STROKES.get(mark ?? "")),
    }),
    Option.filter(() => Array.isReadonlyArrayEmpty(rest)),
    Option.map(({ base, extra }) => base + extra)
  );
};

const kanaStrokes = (char: string): Option.Option<number> => {
  const full = SMALL_KANA.get(char) ?? char;
  return pipe(
    plainKanaStrokes(full),
    Option.orElse(() => markedKanaStrokes(full))
  );
};

export type StrokeSource = "kanjidic" | "kana" | "manual";

export interface CharStroke {
  readonly char: string;
  readonly strokes: number;
  readonly source: StrokeSource;
}

/** Stroke counts the user typed in for characters the dictionary lacks. */
export type StrokeOverrides = ReadonlyMap<string, number>;

export const NO_OVERRIDES: StrokeOverrides = new Map();

const VARIATION_AND_SPACE = /[︀-️\u{E0100}-\u{E01EF}\s]/gu;

/** The characters of a name, without variation selectors or spaces. */
export const splitChars = (text: string): readonly string[] =>
  Array.fromIterable(
    String.replaceAll(VARIATION_AND_SPACE, "")(text.normalize("NFC"))
  );

const strokeOf =
  (char: string, source: StrokeSource) =>
  (strokes: number): CharStroke => ({ char, source, strokes });

/** The stroke count of one character, or none where nothing gives one. */
export const lookupStrokes = (
  char: string,
  overrides: StrokeOverrides
): Option.Option<CharStroke> =>
  pipe(
    Option.fromNullishOr(overrides.get(char)),
    Option.map(strokeOf(char, "manual")),
    Option.orElse(() =>
      pipe(
        Option.fromNullishOr(KANJI_STROKES.get(char)),
        Option.map(strokeOf(char, "kanjidic"))
      )
    ),
    Option.orElse(() =>
      pipe(kanaStrokes(char), Option.map(strokeOf(char, "kana")))
    )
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
        !String.isEmpty(value.trim()) &&
        Number.isInteger(strokes) &&
        strokes > 0 &&
        strokes <= MAX_STROKES
    )
  );

type Override = readonly [string, number];

const parseOverridePair = (pair: string): Option.Option<Override> => {
  const [char, count] = String.split(":")(pair);
  return pipe(
    Option.all({
      char: pipe(
        Option.fromNullishOr(char),
        Option.filter((value) => Array.length(splitChars(value)) === 1)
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
