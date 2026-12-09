/** Every method run on one input, and the reading built from their results. */
import { Option, pipe } from "effect";
import { readingBasis } from "@/domain/fortune/basis.ts";
import type { BasisEntry } from "@/domain/fortune/basis.ts";
import type { SimpleDate } from "@/domain/fortune/core/date.ts";
import {
  birthColorMethod,
  birthColorOf,
} from "@/domain/fortune/methods/birth-color/birth-color.ts";
import {
  birthStarOf,
  kyuseiMethod,
} from "@/domain/fortune/methods/kyusei/kyusei.ts";
import { mayaMethod, mayaSignOf } from "@/domain/fortune/methods/maya/maya.ts";
import {
  birthdayNumber,
  lifePathNumber,
  numerologyMethod,
} from "@/domain/fortune/methods/numerology/numerology.ts";
import {
  calcRokusei,
  nextCautionPeriod,
  rokuseiMethod,
} from "@/domain/fortune/methods/rokusei/rokusei.ts";
import {
  nameFrameLucks,
  seimeiMethod,
} from "@/domain/fortune/methods/seimei/seimei.ts";
import type { StrokeOverrides } from "@/domain/fortune/methods/seimei/strokes.ts";
import {
  calcShichu,
  shichuMethod,
} from "@/domain/fortune/methods/shichu/shichu.ts";
import {
  shukuOf,
  sukuyoMethod,
} from "@/domain/fortune/methods/sukuyo/sukuyo.ts";
import {
  moonSignOf,
  sunSignOf,
  westernMethod,
} from "@/domain/fortune/methods/western/western.ts";
import { buildReading } from "@/domain/fortune/reading.ts";
import type { Reading, ReadingFacts } from "@/domain/fortune/reading.ts";
import { scoreThemes } from "@/domain/fortune/themes.ts";
import type { MethodResult } from "@/domain/fortune/types.ts";

export interface FortuneInput {
  readonly sei: string;
  readonly mei: string;
  readonly birthdate: SimpleDate;
  readonly strokeOverrides: StrokeOverrides;
  /** Today in JST, which the quiet period and the year flow count from. */
  readonly today: SimpleDate;
}

export interface FortuneReport {
  readonly sei: string;
  readonly mei: string;
  readonly birthdate: SimpleDate;
  /** The reading the result page shows. */
  readonly reading: Reading;
  /** Each method's result the reading was built from. */
  readonly methods: readonly MethodResult[];
  /** What each method gave, written out, for the reading's export. */
  readonly basis: readonly BasisEntry[];
}

/**
 * The report for the input, or none where an astronomical search found no
 * answer (the lunisolar date needs a new moon and a principal term).
 */
export const runAllFortunes = (
  input: FortuneInput
): Option.Option<FortuneReport> => {
  const date = input.birthdate;
  return pipe(
    Option.all([sukuyoMethod(date), shukuOf(date)]),
    Option.map(([sukuyo, shuku]): FortuneReport => {
      const methods: readonly MethodResult[] = [
        seimeiMethod(input.sei, input.mei, input.strokeOverrides),
        numerologyMethod(date),
        westernMethod(date),
        sukuyo,
        kyuseiMethod(date),
        mayaMethod(date),
        shichuMethod(date),
        rokuseiMethod(date),
        birthColorMethod(date),
      ];
      const color = birthColorOf(date);
      const shichu = calcShichu(date);
      const { seal, tone } = mayaSignOf(date);
      const facts: ReadingFacts = {
        birthColor: {
          hex: color.hex,
          message: color.message,
          name: color.name,
        },
        birthdate: date,
        caution: nextCautionPeriod(calcRokusei(date), input.today.year),
        elementCounts: shichu.elementCounts,
        lifePath: lifePathNumber(date),
        profile: {
          birthStar: birthStarOf(date),
          birthdayNumber: birthdayNumber(date),
          centerTsuhen: shichu.centerTsuhen,
          dayStem: shichu.day.stem,
          frames: nameFrameLucks(input.sei, input.mei, input.strokeOverrides),
          moonSign: moonSignOf(date),
          seal,
          shuku,
          sunSign: sunSignOf(date),
          tone,
        },
        themes: scoreThemes(methods),
        today: input.today,
      };
      return {
        basis: readingBasis(facts),
        birthdate: date,
        mei: input.mei,
        methods,
        reading: buildReading(facts),
        sei: input.sei,
      };
    })
  );
};
