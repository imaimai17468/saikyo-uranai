import { Effect, Layer, Option, pipe, Record, String } from "effect";
import { todayInJst } from "@/data/today.ts";
import type { SimpleDate } from "@/domain/fortune/core/date.ts";
import { parseIsoDate } from "@/domain/fortune/core/date.ts";
import { isBirthdateInRange, MAX_NAME_LENGTH } from "@/domain/fortune/input.ts";
import { parseStrokeOverrides } from "@/domain/fortune/methods/seimei/strokes.ts";
import type { Reading } from "@/domain/fortune/reading.ts";
import { runAllFortunes } from "@/domain/fortune/run-all.ts";
import { makeRunHandler } from "@/shared/infrastructure/runtime.ts";

/** The query string the form sends: `sei`, `mei`, `birthdate` and `strokes`. */
export type ReadingQuery = Readonly<Record<string, string>>;

export interface ReadingShown {
  readonly kind: "reading";
  readonly sei: string;
  readonly mei: string;
  readonly birthdate: SimpleDate;
  readonly reading: Reading;
}

export interface InputRefused {
  readonly kind: "refused";
  readonly message: string;
}

/** What the result page shows: the reading, or why the input was refused. */
export type ReadingPageProps = ReadingShown | InputRefused;

const refused = (message: string): InputRefused => ({
  kind: "refused",
  message,
});

const textOf = (query: ReadingQuery, key: string): string =>
  pipe(
    Record.get(query, key),
    Option.map((value) => value.trim()),
    Option.getOrElse(() => "")
  );

/** The result page's props for the query, judged as of `today`. */
export const readingPageProps = (
  query: ReadingQuery,
  today: SimpleDate
): ReadingPageProps => {
  const sei = textOf(query, "sei");
  const mei = textOf(query, "mei");
  const birthdate = parseIsoDate(textOf(query, "birthdate"));
  if (String.isEmpty(sei) || String.isEmpty(mei) || Option.isNone(birthdate)) {
    return refused("姓・名・生年月日を入力してください");
  }
  if (sei.length > MAX_NAME_LENGTH || mei.length > MAX_NAME_LENGTH) {
    return refused(
      `姓・名はそれぞれ${MAX_NAME_LENGTH}文字以内で入力してください`
    );
  }
  if (!isBirthdateInRange(birthdate.value, today)) {
    return refused("1900年1月1日から今日までの生年月日を入力してください");
  }
  return pipe(
    runAllFortunes({
      birthdate: birthdate.value,
      mei,
      sei,
      strokeOverrides: parseStrokeOverrides(textOf(query, "strokes")),
      today,
    }),
    Option.match({
      onNone: () =>
        refused(
          "この生年月日では鑑定できませんでした。別の日付でお試しください"
        ),
      onSome: (report): ReadingShown => ({
        birthdate: report.birthdate,
        kind: "reading",
        mei: report.mei,
        reading: report.reading,
        sei: report.sei,
      }),
    })
  );
};

/** The props for the query, judged as of today in JST. */
export const readingPagePropsToday = (
  query: ReadingQuery
): Effect.Effect<ReadingPageProps> =>
  todayInJst.pipe(Effect.map((today) => readingPageProps(query, today)));

const run = makeRunHandler(Layer.empty);

export const loadReadingPage = (
  query: ReadingQuery
): Promise<ReadingPageProps> => run(readingPagePropsToday(query));
