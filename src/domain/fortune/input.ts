/**
 * What the form takes and the result page reads back from the URL: a family
 * name and a given name, each in kanji, hiragana or katakana, and a
 * birthdate. The form checks them before it sends, and the result page
 * checks them again, because a URL can be typed by hand.
 */
import { Array, Option, pipe, String } from "effect";
import type { SimpleDate } from "@/domain/fortune/core/date.ts";
import { compareDate } from "@/domain/fortune/core/date.ts";

/** The most characters each of the family and the given name takes. */
const MAX_NAME_LENGTH = 10;

/** The earliest birthdate the calculations are checked for. */
export const EARLIEST_BIRTHDATE: SimpleDate = { day: 1, month: 1, year: 1900 };

/** Why a name cannot be read. */
export type NameProblem = "missing" | "unsupportedChars" | "tooLong";

/**
 * A kanji, 々 among them, with the variation selector an IME may put after
 * it, or a full-width hiragana or katakana, small kana, ー, ヶ and the kana
 * iteration marks among them. Half-width kana, latin letters, digits,
 * symbols and spaces match nothing here.
 */
const JAPANESE_NAME =
  /^(?:[\p{Script=Han}々][\u{FE00}-\u{FE0F}\u{E0100}-\u{E01EF}]?|[\u{3041}-\u{3096}\u{309D}\u{309E}\u{30A1}-\u{30FA}\u{30FC}-\u{30FE}])+$/u;

const VARIATION_SELECTOR = /[\u{FE00}-\u{FE0F}\u{E0100}-\u{E01EF}]/gu;

/** The characters of the name, a variation selector not counted. */
const lengthOf = (name: string): number =>
  Array.length(
    Array.fromIterable(String.replaceAll(VARIATION_SELECTOR, "")(name))
  );

/**
 * Why the name as typed cannot be read, or none where it can. A kana and its
 * combining voicing mark read as the one character they compose.
 */
export const nameProblem = (value: string): Option.Option<NameProblem> => {
  if (String.isEmpty(value)) {
    return Option.some("missing");
  }
  const name = value.normalize("NFC");
  if (!JAPANESE_NAME.test(name)) {
    return Option.some("unsupportedChars");
  }
  return pipe(
    Option.some<NameProblem>("tooLong"),
    Option.filter(() => lengthOf(name) > MAX_NAME_LENGTH)
  );
};

/** Whether the birthdate falls from `EARLIEST_BIRTHDATE` to `today`. */
export const isBirthdateInRange = (
  birthdate: SimpleDate,
  today: SimpleDate
): boolean =>
  compareDate(birthdate, EARLIEST_BIRTHDATE) >= 0 &&
  compareDate(birthdate, today) <= 0;
