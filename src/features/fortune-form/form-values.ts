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
import {
  BIRTHDATE_MESSAGES,
  NAME_MESSAGES,
  STROKES_MESSAGE,
} from "./form.content.ts";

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

export type FormField = NameField | "birthdate" | "strokes";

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

/**
 * The days the day select offers for the chosen year and month, every day up
 * to 31 before a month is chosen. A year not yet chosen reads as year 0, a
 * leap year, so 29 February stays on offer.
 */
export const dayChoices = (year: string, month: string): readonly number[] =>
  pipe(
    Array.range(1, 31),
    Array.filter(
      (day) =>
        String.isEmpty(month) ||
        isValidDate({ day, month: Number(month), year: Number(year) })
    )
  );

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
    onNone: () => Option.some(problem("birthdate")(BIRTHDATE_MESSAGES.missing)),
    onSome: (date) =>
      pipe(
        Option.some(problem("birthdate")(BIRTHDATE_MESSAGES.outOfRange)),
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
            `「${Array.join(missing, "・")}」${STROKES_MESSAGE}`
          )
        ),
    })
  );
};

const nameFieldProblem = (
  field: NameField,
  value: string
): Option.Option<FormProblem> =>
  pipe(
    nameProblem(value),
    Option.map((kind) => problem(field)(NAME_MESSAGES[kind]))
  );

/** Everything that keeps the form from sending, as of `today`. */
export const formProblems = (
  values: FormValues,
  today: SimpleDate
): readonly FormProblem[] =>
  Array.getSomes([
    nameFieldProblem("sei", values.sei),
    nameFieldProblem("mei", values.mei),
    birthdateProblem(values, today),
    strokesProblem(values),
  ]);

export type NameField = "sei" | "mei";

/**
 * The names as they stood when last checked: after a pause in typing with no
 * IME composing, when a name field lost focus, or when the form was sent.
 */
export interface CheckedNames {
  readonly sei: string;
  readonly mei: string;
}

/** The name field an event came from, or "none" for any other element. */
export const nameFieldOf = (target: EventTarget): NameField | "none" => {
  if (
    target instanceof HTMLInputElement &&
    (target.name === "sei" || target.name === "mei")
  ) {
    return target.name;
  }
  return "none";
};

export const UNCHECKED_NAMES: CheckedNames = { mei: "", sei: "" };

/** What the form knows when it decides which problems to show. */
export interface FormView {
  readonly values: FormValues;
  readonly checked: CheckedNames;
  /** Whether the form has been sent once. */
  readonly submitted: boolean;
  /** The name field an IME is composing in, if any. */
  readonly composing: NameField | "none";
  readonly today: SimpleDate;
}

/**
 * The problems to show. A name is judged as it stood when last checked, and
 * nothing is said about the one an IME is composing in; that it is missing
 * waits for the form to be sent. The rest wait for the form to be sent.
 */
export const shownProblems = ({
  values,
  checked,
  submitted,
  composing,
  today,
}: FormView): readonly FormProblem[] => {
  const names = pipe(
    ["sei", "mei"] satisfies readonly NameField[],
    Array.flatMap((field) =>
      pipe(
        nameProblem(checked[field]),
        Option.filter(
          (kind) => field !== composing && (submitted || kind !== "missing")
        ),
        Option.map((kind) => problem(field)(NAME_MESSAGES[kind])),
        Option.toArray
      )
    )
  );
  if (!submitted) {
    return names;
  }
  return [
    ...names,
    ...Array.getSomes([
      birthdateProblem(values, today),
      strokesProblem(values),
    ]),
  ];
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
