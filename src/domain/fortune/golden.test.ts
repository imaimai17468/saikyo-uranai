import { Array, Option, pipe } from "effect";
import { describe, expect, it } from "vite-plus/test";
import { parseIsoDate } from "@/domain/fortune/core/date.ts";
import type { SimpleDate } from "@/domain/fortune/core/date.ts";
import { birthStarOf } from "@/domain/fortune/methods/kyusei/kyusei.ts";
import { mayaSignOf } from "@/domain/fortune/methods/maya/maya.ts";
import { birthdayNumber } from "@/domain/fortune/methods/numerology/numerology.ts";
import {
  calcRokusei,
  nextCautionPeriod,
} from "@/domain/fortune/methods/rokusei/rokusei.ts";
import { luckOf } from "@/domain/fortune/methods/seimei/number-meanings.ts";
import type { Luck } from "@/domain/fortune/methods/seimei/number-meanings.values.ts";
import { nameFrames } from "@/domain/fortune/methods/seimei/seimei.ts";
import { parseStrokeOverrides } from "@/domain/fortune/methods/seimei/strokes.ts";
import { calcShichu } from "@/domain/fortune/methods/shichu/shichu.ts";
import { shukuOf } from "@/domain/fortune/methods/sukuyo/sukuyo.ts";
import { moonSignOf } from "@/domain/fortune/methods/western/western.ts";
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

const LUCKS: readonly Luck[] = ["大吉", "吉", "半吉", "凶"];

const EMPTY_GOLDEN: Golden = {
  cases: [],
  names: [],
  profiles: [],
  readings: [],
  todays: [],
};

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

  it.each(
    pipe(
      Array.zip(golden.cases, golden.profiles),
      Array.map(
        ([row, profile]): readonly [
          string,
          number,
          Golden["profiles"][number],
        ] => [row[0], row[1], profile]
      )
    )
  )(
    "should give %s (name %i) the profile %o when the methods are read",
    (birthdate, name, profile) => {
      const date = dateOf(birthdate);
      const [sei, mei, strokes] = pipe(
        Array.get(golden.names, name),
        Option.getOrElse((): readonly [string, string, string] => ["", "", ""])
      );
      const frames = pipe(
        nameFrames(sei, mei, parseStrokeOverrides(strokes)),
        Option.map(
          (f) =>
            `${f.ten},${f.jin},${f.chi},${f.gai},${f.sou}/${LUCKS.indexOf(luckOf(f.jin))}${LUCKS.indexOf(luckOf(f.gai))}${LUCKS.indexOf(luckOf(f.sou))}`
        ),
        Option.getOrElse(() => "")
      );
      const { seal, tone } = mayaSignOf(date);
      const moon = moonSignOf(date);
      expect([
        frames,
        Option.getOrElse(shukuOf(date), () => -1),
        seal,
        tone,
        calcShichu(date).centerTsuhen,
        birthdayNumber(date),
        birthStarOf(date),
        profile[7].split(",").includes(`${moon}`),
      ]).toStrictEqual([...profile.slice(0, 7), true]);
    }
  );
});
