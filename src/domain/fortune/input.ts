/**
 * What the form takes and the result page reads back from the URL: a family
 * name, a given name and a birthdate. The form checks them before it sends,
 * and the result page checks them again, because a URL can be typed by hand.
 */
import { Option, pipe, String } from "effect";
import type { SimpleDate } from "@/domain/fortune/core/date.ts";
import { compareDate } from "@/domain/fortune/core/date.ts";

export type NameField = "sei" | "mei";

/** The longest name each field takes, in UTF-16 code units. */
export const MAX_NAME_LENGTH = 10;

/** The earliest birthdate the calculations are checked for. */
export const EARLIEST_BIRTHDATE: SimpleDate = { day: 1, month: 1, year: 1900 };

const FIELD_LABELS = {
  mei: "名",
  sei: "姓",
} satisfies Record<NameField, string>;

/** The problem with a name as typed, or none where it can be read. */
export const nameProblem = (
  field: NameField,
  value: string
): Option.Option<string> => {
  const name = value.trim();
  const label = FIELD_LABELS[field];
  if (String.isEmpty(name)) {
    return Option.some(`${label}を入力してください`);
  }
  return pipe(
    Option.some(`${label}は${MAX_NAME_LENGTH}文字以内で入力してください`),
    Option.filter(() => name.length > MAX_NAME_LENGTH)
  );
};

/** Whether the birthdate falls from `EARLIEST_BIRTHDATE` to `today`. */
export const isBirthdateInRange = (
  birthdate: SimpleDate,
  today: SimpleDate
): boolean =>
  compareDate(birthdate, EARLIEST_BIRTHDATE) >= 0 &&
  compareDate(birthdate, today) <= 0;
