/**
 * How the smoke run judges each route's answer and reports it.
 * `smoke.expected.ts` holds the routes it requests and what each must answer, and
 * `smoke.entry.ts` the process and network side.
 */

import { stripVTControlCharacters } from "node:util";
import { Option, Schema } from "effect";

/** The tag a whole HTML response ends with, so a truncated one lacks it. */
const CLOSING_TAG = "</html>";

interface RouteAnswer {
  /** Response headers the answer must carry, by name, with the exact value. */
  readonly headers: Readonly<Record<string, string>>;
  /** Where a redirect must point, or null where the answer carries no body. */
  readonly location: string | null;
  readonly path: string;
  readonly status: number;
}

/**
 * A route the run requests, by the method it requests it with. A HEAD reaches
 * the route's GET handler and answers its status and headers without reading
 * the body, so it names no markers.
 */
export type Route =
  | (RouteAnswer & {
      /**
       * Text only this route's own page renders, or none where the answer
       * carries no document, as a redirect's or a static file's does not.
       */
      readonly markers: readonly string[];
      readonly method: "GET";
    })
  | (RouteAnswer & { readonly markers: readonly []; readonly method: "HEAD" });

export type RouteResult =
  | {
      readonly expectedStatus: number;
      readonly kind: "answered";
      readonly missing: readonly string[];
      readonly path: string;
      readonly status: number;
    }
  | {
      readonly kind: "unanswered";
      readonly path: string;
      readonly reason: string;
    };

export const missingFrom = (body: string, route: Route): readonly string[] =>
  route.markers.length === 0
    ? []
    : [CLOSING_TAG, ...route.markers].filter(
        (needle) => !body.includes(needle)
      );

/** The headers the route names that the answer did not carry with that value. */
export const missingHeaders = (
  headers: Headers,
  route: Route
): readonly string[] =>
  Object.entries(route.headers)
    .filter(([name, value]) => headers.get(name) !== value)
    .map(([name, value]) => `${name}: ${value}`);

/**
 * The single chunked framing, where the answer was chunked more than once.
 * `fetch` reads repeated `Transfer-Encoding` lines as one joined value, and
 * portless forwards them joined the same way, as `chunked, chunked`, which
 * Chrome refuses and answers with an error page.
 */
export const repeatedChunking = (headers: Headers): readonly string[] => {
  const encoding = headers.get("transfer-encoding");
  if (encoding === null) {
    return [];
  }
  const chunkings = encoding
    .split(",")
    .filter((coding) => coding.trim().toLowerCase() === "chunked");
  return chunkings.length > 1
    ? [`Transfer-Encoding: chunked once (got ${encoding})`]
    : [];
};

/**
 * What the answer failed to carry: the body's markers, the redirect target
 * where the route names one, the headers it names, and framing chunked only
 * once. One list so `report` prints every miss at once.
 */
export const missedBy = (
  body: string,
  headers: Headers,
  route: Route
): readonly string[] => [
  ...missingFrom(body, route),
  ...(route.location === null || route.location === headers.get("location")
    ? []
    : [`location ${route.location}`]),
  ...missingHeaders(headers, route),
  ...repeatedChunking(headers),
];

export const messageOf = (error: unknown): string =>
  error instanceof Error ? error.message : String(error);

/**
 * The error's message followed by each cause's, so a failure wrapped around
 * a system error still names it.
 */
export const describeError = (error: unknown): string =>
  error instanceof Error && error.cause !== undefined
    ? `${error.message}: ${describeError(error.cause)}`
    : messageOf(error);

const READY_LINE = /Local:\s+(?<url>http:\/\/\S+)/u;

/**
 * The address the dev server prints once it listens, or null while the text
 * holds no such line. The terminal colors come off first, because the pattern
 * would read their escape codes as part of the address.
 */
export const readyUrlIn = (lines: string): string | null =>
  READY_LINE.exec(stripVTControlCharacters(lines))?.groups?.url ?? null;

export const served = (result: RouteResult): boolean =>
  result.kind === "answered" &&
  result.status === result.expectedStatus &&
  result.missing.length === 0;

export const report = (result: RouteResult): string => {
  if (result.kind === "unanswered") {
    return `${result.path} -> no response (${result.reason})`;
  }
  const missing =
    result.missing.length === 0
      ? ""
      : `, missing ${result.missing.join(" and ")}`;
  return `${result.path} -> ${result.status} (expected ${result.expectedStatus}${missing})`;
};

const decodeLocalD1Record = Schema.decodeUnknownOption(
  Schema.fromJsonString(Schema.Record(Schema.String, Schema.Unknown))
);

/**
 * Whether the record `voidPlugin({ persistTo })` writes for the `void db` CLI
 * still names `dir`. A run that pointed it at its own directory leaves the
 * CLI aimed at a directory that no longer exists.
 */
export const pointsAt = (recordText: string, dir: string): boolean =>
  decodeLocalD1Record(recordText).pipe(
    Option.exists((record) => record.persistRoot === dir)
  );

/**
 * The status the run exits with: its own result, or 128 plus the number of
 * the first signal that interrupted it, which is how a shell reports a
 * process that signal ended.
 */
export const exitStatus = (
  result: number,
  interruptingSignals: readonly number[]
): number => {
  const [first] = interruptingSignals;
  return first === undefined ? result : 128 + first;
};
