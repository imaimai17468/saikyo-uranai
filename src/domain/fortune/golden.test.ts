import { Array, Option, pipe } from "effect";
import { describe, expect, it } from "vite-plus/test";
import { parseIsoDate } from "@/domain/fortune/core/date.ts";
import type { SimpleDate } from "@/domain/fortune/core/date.ts";
import {
  calcRokusei,
  nextCautionPeriod,
} from "@/domain/fortune/methods/rokusei/rokusei.ts";
import { parseStrokeOverrides } from "@/domain/fortune/methods/seimei/strokes.ts";
import { calcShichu } from "@/domain/fortune/methods/shichu/shichu.ts";
import { runAllFortunes } from "./run-all.ts";
import type { FortuneReport } from "./run-all.ts";
import { GOLDEN } from "./testing/golden-cases.ts";
import type { Golden } from "./testing/golden-cases.ts";
import type { ThemeKey } from "./types.ts";

const LETTERS = {
  care: "C",
  express: "E",
  free: "F",
  insight: "I",
  lead: "L",
  steady: "S",
} satisfies Record<ThemeKey, string>;

const EMPTY_GOLDEN: Golden = { cases: [], names: [], readings: [], todays: [] };

const golden = Option.getOrElse(GOLDEN, () => EMPTY_GOLDEN);

const dateOf = (iso: string): SimpleDate =>
  Option.getOrElse(parseIsoDate(iso), () => ({ day: 0, month: 0, year: 0 }));

const reportOf = (
  birthdate: string,
  name: number,
  today: number
): Option.Option<FortuneReport> => {
  const [sei, mei, strokes] = pipe(
    Array.get(golden.names, name),
    Option.getOrElse((): readonly [string, string, string] => ["", "", ""])
  );
  return runAllFortunes({
    birthdate: dateOf(birthdate),
    mei,
    sei,
    strokeOverrides: parseStrokeOverrides(strokes),
    today: dateOf(
      pipe(
        Array.get(golden.todays, today),
        Option.getOrElse(() => "")
      )
    ),
  });
};

const todayYearOf = (today: number): number =>
  Number(
    pipe(
      Array.get(golden.todays, today),
      Option.getOrElse(() => "")
    ).slice(0, 4)
  );

describe("the calculations against their values before the port", () => {
  it("should hold every case when the fixture is read", () => {
    expect(Array.length(golden.cases)).toBe(1469);
  });

  it.each(golden.cases)(
    "should give %s (name %i, today %i) the themes %s, life path %i, quiet years from %i, colour %s and elements %s when it is read",
    (birthdate, name, today, themes, lifePath, caution, color, elements) => {
      const date = dateOf(birthdate);
      expect(
        pipe(
          reportOf(birthdate, name, today),
          Option.map((report) => [
            birthdate,
            name,
            today,
            pipe(
              report.methods,
              Array.map((method) =>
                pipe(
                  method.themes,
                  Array.map((theme) => LETTERS[theme]),
                  Array.join("")
                )
              ),
              Array.join("|")
            ),
            report.reading.lucky.number,
            nextCautionPeriod(calcRokusei(date), todayYearOf(today)).from,
            report.reading.birthColor.name,
            pipe(
              calcShichu(date).elementCounts,
              Array.map((count) => `${count}`),
              Array.join("")
            ),
          ])
        )
      ).toStrictEqual(
        Option.some([
          birthdate,
          name,
          today,
          themes,
          lifePath,
          caution,
          color,
          elements,
        ])
      );
    }
  );

  it.each(golden.readings)(
    "should write case %# the same reading when it is read",
    (entry) => {
      const [birthdate, name, today] = pipe(
        Array.get(golden.cases, entry.case),
        Option.match({
          onNone: (): readonly [string, number, number] => ["", 0, 0],
          onSome: (row) => [row[0], row[1], row[2]],
        })
      );
      expect(
        pipe(
          reportOf(birthdate, name, today),
          Option.map((report) => report.reading)
        )
      ).toStrictEqual(Option.some(entry.reading));
    }
  );
});
