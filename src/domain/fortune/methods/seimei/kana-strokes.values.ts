/**
 * The kana stroke counts, this app's own table, as each kana is written. A
 * dakuten adds 2, a handakuten 1, and a small kana counts as its full size.
 */
import { Array } from "effect";

const kanaRow = (
  chars: string,
  strokes: readonly number[]
): readonly (readonly [string, number])[] =>
  Array.zip(Array.fromIterable(chars), strokes);

/** The plain kana and the marks a name may hold, with their stroke counts. */
export const KANA_STROKES: ReadonlyMap<string, number> = new Map([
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
  // The iteration marks are counted as written: 々 in 3 strokes, ゝ and ヽ
  // in 1. ゞ and ヾ add the dakuten's 2 like any voiced kana.
  ...kanaRow("ー々ヶゝヽ", [1, 3, 3, 1, 1]),
]);

/** Each small kana and the full-size kana it counts as. */
export const SMALL_KANA: ReadonlyMap<string, string> = new Map(
  Array.zip(
    Array.fromIterable("ぁぃぅぇぉっゃゅょゎゕゖァィゥェォッャュョヮヵ"),
    Array.fromIterable("あいうえおつやゆよわかけアイウエオツヤユヨワカ")
  )
);

const DAKUTEN = "゙";
const HANDAKUTEN = "゚";

/** What a voicing mark adds to the kana it follows. */
export const MARK_STROKES: ReadonlyMap<string, number> = new Map([
  [DAKUTEN, 2],
  [HANDAKUTEN, 1],
]);
