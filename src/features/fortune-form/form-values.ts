/**
 * The form's values as typed, what it sends, and what keeps it from sending.
 * The checks match the ones the result page runs again on the URL.
 */
import { Array, Option, pipe, Record, String } from "effect";
import type { SimpleDate } from "@/domain/fortune/core/date.ts";
import {
  formatIsoDate,
  isValidDate,
  parseIsoDate,
} from "@/domain/fortune/core/date.ts";
import {
  EARLIEST_BIRTHDATE,
  isBirthdateInRange,
  nameProblem,
} from "@/domain/fortune/input.ts";
import type { StrokeOverrides } from "@/domain/fortune/methods/seimei/strokes.ts";
import {
  findUnknownChars,
  NO_OVERRIDES,
  parseStrokeCount,
  serializeStrokeOverrides,
} from "@/domain/fortune/methods/seimei/strokes.ts";

export interface FormValues {
  readonly sei: string;
  readonly mei: string;
  /** The birth year, month and day as the selects hold them, "" where unset. */
  readonly year: string;
  readonly month: string;
  readonly day: string;
  /** The stroke count typed for each character the dictionary lacks. */
  readonly strokes: Readonly<Record<string, string>>;
}

export const EMPTY_VALUES: FormValues = {
  day: "",
  mei: "",
  month: "",
  sei: "",
  strokes: {},
  year: "",
};

export type FormField = "sei" | "mei" | "birthdate" | "strokes";

export interface FormProblem {
  readonly field: FormField;
  readonly message: string;
}

/** The characters of the name no dictionary gives a stroke count for. */
export const unknownCharsIn = (text: string): readonly string[] =>
  findUnknownChars(text, NO_OVERRIDES);

const pad2 = (value: string): string => String.padStart(2, "0")(value);

const birthdateOf = (values: FormValues): Option.Option<SimpleDate> =>
  parseIsoDate(`${values.year}-${pad2(values.month)}-${pad2(values.day)}`);

/** The birthdate as the form sends it, `YYYY-MM-DD`, or "" before all three are chosen. */
export const birthdateValue = (values: FormValues): string =>
  pipe(
    birthdateOf(values),
    Option.match({ onNone: () => "", onSome: formatIsoDate })
  );

/** The years the year select offers, latest first. */
export const yearChoices = (today: SimpleDate): readonly number[] =>
  Array.reverse(Array.range(EARLIEST_BIRTHDATE.year, today.year));

/** A leap year, so that 29 February stays on offer before a year is chosen. */
const ANY_LEAP_YEAR = 2000;

/** The days the day select offers for the chosen year and month. */
export const dayChoices = (year: string, month: string): readonly number[] => {
  const date = {
    month: Number(month) || 1,
    year: Number(year) || ANY_LEAP_YEAR,
  };
  return pipe(
    Array.range(1, 31),
    Array.filter(
      (day) => String.isEmpty(month) || isValidDate({ ...date, day })
    )
  );
};

type Override = readonly [string, number];

/** The overrides the form sends: a valid count for each character still unknown. */
export const strokeOverridesOf = (values: FormValues): StrokeOverrides =>
  new Map(
    pipe(
      unknownCharsIn(`${values.sei}${values.mei}`),
      Array.map((char) =>
        pipe(
          Record.get(values.strokes, char),
          Option.flatMap(parseStrokeCount),
          Option.map((strokes): Override => [char, strokes])
        )
      ),
      Array.getSomes
    )
  );

/** The overrides as the hidden `strokes` field carries them, "" where there are none. */
export const strokesValue = (values: FormValues): string =>
  serializeStrokeOverrides(strokeOverridesOf(values));

const problem = (field: FormField) => (message: string) => ({
  field,
  message,
});

const birthdateProblem = (
  values: FormValues,
  today: SimpleDate
): Option.Option<FormProblem> =>
  Option.match(birthdateOf(values), {
    onNone: () => Option.some(problem("birthdate")("生年月日を選んでください")),
    onSome: (date) =>
      pipe(
        Option.some(
          problem("birthdate")(
            "1900年1月1日から今日までの生年月日を選んでください"
          )
        ),
        Option.filter(() => !isBirthdateInRange(date, today))
      ),
  });

const strokesProblem = (values: FormValues): Option.Option<FormProblem> => {
  const overrides = strokeOverridesOf(values);
  return pipe(
    unknownCharsIn(`${values.sei}${values.mei}`),
    Array.filter((char) => !overrides.has(char)),
    Array.match({
      onEmpty: () => Option.none(),
      onNonEmpty: (missing) =>
        Option.some(
          problem("strokes")(
            `「${Array.join(missing, "・")}」の画数を入力してください`
          )
        ),
    })
  );
};

/** Everything that keeps the form from sending, as of `today`. */
export const formProblems = (
  values: FormValues,
  today: SimpleDate
): readonly FormProblem[] =>
  Array.getSomes([
    pipe(nameProblem("sei", values.sei), Option.map(problem("sei"))),
    pipe(nameProblem("mei", values.mei), Option.map(problem("mei"))),
    birthdateProblem(values, today),
    strokesProblem(values),
  ]);

/** The problems to show: none until the form has been sent once. */
export const shownProblems = (
  submitted: boolean,
  values: FormValues,
  today: SimpleDate
): readonly FormProblem[] => {
  if (!submitted) {
    return [];
  }
  return formProblems(values, today);
};

/** The message to show under `field`, or null where it has none. */
export const messageFor = (
  problems: readonly FormProblem[],
  field: FormField
) =>
  pipe(
    Array.findFirst(problems, (entry) => entry.field === field),
    Option.map((entry) => entry.message),
    Option.getOrNull
  );
