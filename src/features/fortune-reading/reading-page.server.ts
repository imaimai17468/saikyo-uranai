import { Array, Effect, Function, Layer, Option, pipe, Record } from "effect";
import { todayInJst } from "@/data/today.ts";
import type { SimpleDate } from "@/domain/fortune/core/date.ts";
import { parseIsoDate } from "@/domain/fortune/core/date.ts";
import { isBirthdateInRange, nameProblem } from "@/domain/fortune/input.ts";
import { parseStrokeOverrides } from "@/domain/fortune/methods/seimei/strokes.ts";
import type { Reading } from "@/domain/fortune/reading.ts";
import { runAllFortunes } from "@/domain/fortune/run-all.ts";
import { makeRunHandler } from "@/shared/infrastructure/runtime.ts";
import { REFUSALS } from "./reading-page.content.ts";
import type { ShareContent } from "./share-links.ts";
import { shareContent, siteTopUrl } from "./share-links.ts";

/** The query string the form sends: `sei`, `mei`, `birthdate` and `strokes`. */
export type ReadingQuery = Readonly<Record<string, string>>;

export interface ReadingShown {
  readonly kind: "reading";
  readonly sei: string;
  readonly mei: string;
  readonly birthdate: SimpleDate;
  readonly reading: Reading;
  readonly share: ShareContent;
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

const UNREADABLE = refused(REFUSALS.unreadable);

const textOf = (query: ReadingQuery, key: string): string =>
  pipe(
    Record.get(query, key),
    Option.getOrElse(() => "")
  );

/**
 * The result page's props for the query, judged as of `today`, with the
 * reading shared as a link to `siteUrl`.
 */
export const readingPageProps = (
  query: ReadingQuery,
  today: SimpleDate,
  siteUrl: string
): ReadingPageProps => {
  const sei = textOf(query, "sei");
  const mei = textOf(query, "mei");
  const birthdate = parseIsoDate(textOf(query, "birthdate"));
  const problems = Array.getSomes([nameProblem(sei), nameProblem(mei)]);
  if (problems.includes("missing") || Option.isNone(birthdate)) {
    return refused(REFUSALS.missing);
  }
  if (problems.includes("notKanji")) {
    return refused(REFUSALS.notKanji);
  }
  if (problems.includes("tooLong")) {
    return refused(REFUSALS.tooLong);
  }
  if (!isBirthdateInRange(birthdate.value, today)) {
    return refused(REFUSALS.outOfRange);
  }
  return pipe(
    runAllFortunes({
      birthdate: birthdate.value,
      mei,
      sei,
      strokeOverrides: parseStrokeOverrides(textOf(query, "strokes")),
      today,
    }),
    Option.map((report): ReadingPageProps => ({
      birthdate: report.birthdate,
      kind: "reading",
      mei: report.mei,
      reading: report.reading,
      sei: report.sei,
      share: shareContent(report.reading, siteUrl),
    })),
    Option.getOrElse(Function.constant(UNREADABLE))
  );
};

/** The props for the query, judged as of today in JST. */
export const readingPagePropsToday = (
  query: ReadingQuery,
  siteUrl: string
): Effect.Effect<ReadingPageProps> =>
  todayInJst.pipe(
    Effect.map((today) => readingPageProps(query, today, siteUrl))
  );

const run = makeRunHandler(Layer.empty);

/** The props for the request at `requestUrl`, whose query is `query`. */
export const loadReadingPage = (
  query: ReadingQuery,
  requestUrl: string
): Promise<ReadingPageProps> =>
  run(readingPagePropsToday(query, siteTopUrl(requestUrl)));
