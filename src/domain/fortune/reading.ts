/**
 * The reading: the nine methods' results merged into one text. Nothing is
 * random, so the same input always gives the same text.
 *
 * What it is built from (`run-all.ts` gathers it):
 * - The theme scores (`themes.ts`): a theme more methods point to scores
 *   higher. The first is the core of the reading, the second what supports
 *   it, and the last the strength that is missing.
 * - The balance of the five elements among the year, month and day pillars:
 *   the element there is most of and the one there is least of.
 * - The flow of the years: numerology's personal year (the digits of the birth
 *   month and day and of the year, added down to one) and whether this year
 *   or the next falls in the six stars' quiet period (commonly called 大殺界).
 * - The birth colour, shown at the top; the lucky colour is the one that makes
 *   up the missing element.
 * The text never names a method; it says only what the methods share.
 */
import { Array, Option, pipe } from "effect";
import type { SimpleDate } from "@/domain/fortune/core/date.ts";
import { mod } from "@/domain/fortune/core/date.ts";
import { pick } from "@/domain/fortune/core/pick.ts";
import { THEME_LABELS } from "@/domain/fortune/themes.content.ts";
import type { ThemeScore } from "@/domain/fortune/themes.ts";
import type { ThemeKey } from "@/domain/fortune/types.ts";
import {
  AREA_QUIET_TEXTS,
  AREA_YEAR_TEXTS,
  ELEMENT_HEALTH_TEXTS,
  THEME_OUTLOOK_TEXTS,
} from "./outlook.content.ts";
import type { OutlookArea } from "./outlook.content.ts";
import { ELEMENT_TEMPERAMENTS, PERSONA_TEXTS } from "./persona.content.ts";
import type { StrengthScene, WeakPoint } from "./persona.content.ts";
import { ELEMENT_TEXTS, THEME_TEXTS, YEAR_TEXTS } from "./reading.content.ts";

export interface ReadingFacts {
  /** Every theme, highest score first, those no method names included. */
  readonly themes: readonly [ThemeScore, ...ThemeScore[]];
  /** The count of each element, 木火土金水. */
  readonly elementCounts: readonly number[];
  readonly birthdate: SimpleDate;
  readonly lifePath: number;
  readonly birthColor: BirthColorFact;
  /** The quiet period under way in `today`'s year or next to come after it. */
  readonly caution: { readonly from: number; readonly to: number };
  readonly today: SimpleDate;
}

export interface BirthColorFact {
  readonly name: string;
  readonly hex: string;
  readonly message: string;
}

export type ReadingSectionKey =
  | "portrait"
  | "strength"
  | "weakness"
  | "work"
  | "love"
  | "relations"
  | "money"
  | "health"
  | "flow";

/** One point of a section: a short label and what it says. */
export interface ReadingPoint {
  readonly label: string;
  readonly text: string;
}

export interface ReadingSection {
  readonly key: ReadingSectionKey;
  readonly title: string;
  /** How things stand now. */
  readonly body: string;
  /** The points to list under the body. */
  readonly points: readonly ReadingPoint[];
  /** What lies ahead from this year, or "" where the section looks at none. */
  readonly outlook: string;
}

export interface Reading {
  /** The heading, such as 「先頭に立つ力 × 寄りそう力」. */
  readonly title: string;
  readonly catchphrase: string;
  /** 「あなたの本質」. */
  readonly essence: string;
  readonly keywords: readonly string[];
  readonly sections: readonly ReadingSection[];
  /** Shown as a swatch near the top of the page. */
  readonly birthColor: BirthColorFact;
  readonly lucky: {
    /** The colour that makes up the missing element. */
    readonly colorName: string;
    readonly colorHex: string;
    readonly number: number;
    readonly item: string;
  };
}

/**
 * The personal year: the digits of the birth month and day and of `year`,
 * added down to one, which is the digital root of the number they write.
 */
export const personalYearNumber = (
  birthdate: SimpleDate,
  year: number
): number =>
  mod(Number(`${birthdate.month}${birthdate.day}${year}`) - 1, 9) + 1;

/** The element there is most of and least of; a tie goes to the earlier in 木火土金水. */
export interface ElementExtremes {
  /** The index, in 木火土金水, of the element there is most of. */
  readonly strong: number;
  /** The index of the element there is least of. */
  readonly weak: number;
}

export const elementExtremes = (counts: readonly number[]): ElementExtremes => {
  const most = Math.max(...counts);
  const least = Math.min(...counts);
  return {
    strong: counts.indexOf(most),
    weak: counts.indexOf(least),
  };
};

/** What the personal year of `year` is for. */
const yearTextOf = (facts: ReadingFacts, year: number) =>
  pick(YEAR_TEXTS, personalYearNumber(facts.birthdate, year) - 1);

const yearSentence = (
  facts: ReadingFacts,
  year: number,
  prefix: string
): string => {
  const text = yearTextOf(facts, year);
  return `${prefix}（${year}年）は「${text.label}」。${text.text}`;
};

const inCaution = (facts: ReadingFacts, year: number): boolean =>
  year >= facts.caution.from && year <= facts.caution.to;

/** The note on the quiet years, said once however many of the two years it covers. */
const cautionSentence = (facts: ReadingFacts, thisYear: number): string => {
  const now = inCaution(facts, thisYear);
  const next = inCaution(facts, thisYear + 1);
  const advice =
    "大きな勝負や無理な拡大は控えめにして、準備と見直しに使うほど、次の波にうまく乗れます。";
  if (now && next) {
    return `ただしこの2年は、運気の流れとしては静かな充電期にあたります。${advice}`;
  }
  if (now) {
    return `ただし今年は、運気の流れとしては静かな充電期にあたります。${advice}来年の後半から少しずつ追い風に変わっていきます。`;
  }
  if (next) {
    return `来年は運気の流れとして静かな充電期に入るので、大きな挑戦は今年のうちに動き出しておくと安心です。`;
  }
  // The period under way or next to come covers neither year, so it starts
  // after next year.
  return `次に訪れる静かな充電期は${facts.caution.from}〜${facts.caution.to}年ごろ。それまでの時期は、種まきと挑戦に向いています。`;
};

/** Which of this year and next the quiet period covers, as the outlook names it. */
const quietYearsPhrase = (
  facts: ReadingFacts,
  thisYear: number
): Option.Option<string> => {
  const now = inCaution(facts, thisYear);
  const next = inCaution(facts, thisYear + 1);
  if (now && next) {
    return Option.some("ただしこの2年は、");
  }
  if (now) {
    return Option.some("ただし今年は、");
  }
  return pipe(
    Option.some("ただし来年は、"),
    Option.filter(() => next)
  );
};

/** What this year and next bring to one part of life. */
const areaOutlook = (
  facts: ReadingFacts,
  thisYear: number,
  area: OutlookArea
): string => {
  const texts = AREA_YEAR_TEXTS[area];
  const yearText = (year: number): string =>
    pick(texts, personalYearNumber(facts.birthdate, year) - 1);
  const quiet = pipe(
    quietYearsPhrase(facts, thisYear),
    Option.map((when) => `${when}${AREA_QUIET_TEXTS[area]}`),
    Option.getOrElse(() => "")
  );
  return `今年は${yearText(thisYear)}来年は${yearText(thisYear + 1)}${quiet}`;
};

/** The personal years that bring a tailwind, where no quiet period falls. */
const TAILWIND_YEARS: ReadonlySet<number> = new Set([1, 8]);

/** How many years the timeline of the flow section covers, from this year. */
const TIMELINE_YEARS = 5;

const timelineMark = (facts: ReadingFacts, year: number): string => {
  if (inCaution(facts, year)) {
    return "（静かな充電期）";
  }
  if (TAILWIND_YEARS.has(personalYearNumber(facts.birthdate, year))) {
    return "（追い風）";
  }
  return "";
};

/** Each of the coming years with what it is for, from this year. */
const timeline = (
  facts: ReadingFacts,
  thisYear: number
): readonly ReadingPoint[] =>
  Array.map(Array.range(thisYear, thisYear + TIMELINE_YEARS - 1), (year) => ({
    label: `${year}年`,
    text: `${yearTextOf(facts, year).label}${timelineMark(facts, year)}`,
  }));

/** A month of the coming twelve, counted from this month. */
interface ComingMonth {
  readonly year: number;
  readonly month: number;
  /** The personal month: the personal year and the month, added down to one. */
  readonly number: number;
}

const comingMonths = (facts: ReadingFacts): readonly ComingMonth[] =>
  Array.map(Array.range(0, 11), (offset) => {
    const index = facts.today.month - 1 + offset;
    const year = facts.today.year + Math.floor(index / 12);
    const month = mod(index, 12) + 1;
    return {
      month,
      number: mod(personalYearNumber(facts.birthdate, year) + month - 1, 9) + 1,
      year,
    };
  });

const monthsNamed = (
  months: readonly ComingMonth[],
  numbers: ReadonlySet<number>
): string =>
  pipe(
    months,
    Array.filter((month) => numbers.has(month.number)),
    Array.map((month) => `${month.year}年${month.month}月`),
    Array.join("、")
  );

const START_MONTHS: ReadonlySet<number> = new Set([1, 8]);
const REST_MONTHS: ReadonlySet<number> = new Set([7]);

/** Which of the coming twelve months suit starting and which suit resting. */
const monthsOutlook = (facts: ReadingFacts): string => {
  const months = comingMonths(facts);
  const start = monthsNamed(months, START_MONTHS);
  const rest = monthsNamed(months, REST_MONTHS);
  // Any twelve months in a row hold every personal month from 1 to 9, so
  // neither list is ever empty.
  return `向こう12か月のうちでは、${start}が新しいことを動かすのに向いています。${rest}はペースを落として、体と予定を整えることを優先しましょう。`;
};

const strengthPoint = ({ name, scene, use }: StrengthScene): ReadingPoint => ({
  label: name,
  text: `${scene}${use}`,
});

const weakPoint = ({ name, when, cope }: WeakPoint): ReadingPoint => ({
  label: name,
  text: `${when}${cope}`,
});

/** The line the relations section ends on where neither leading theme is caring. */
const LISTENING_NOTE =
  "人付き合いでは、相手の話を最後まで聞くだけで信頼がぐっと深まります。";

const listeningNoteFor = (first: ThemeKey, second: ThemeKey): string => {
  if (first === "care" || second === "care") {
    return "";
  }
  return LISTENING_NOTE;
};

export const buildReading = (facts: ReadingFacts): Reading => {
  const first = facts.themes[0].theme;
  const second = pick(facts.themes, 1).theme;
  const last = Array.lastNonEmpty(facts.themes).theme;
  const primary = THEME_TEXTS[first];
  const secondary = THEME_TEXTS[second];
  const { strong, weak } = elementExtremes(facts.elementCounts);
  const strongText = pick(ELEMENT_TEXTS, strong);
  const weakText = pick(ELEMENT_TEXTS, weak);
  const thisYear = facts.today.year;
  const persona = PERSONA_TEXTS[first];
  const strongHealth = pick(ELEMENT_HEALTH_TEXTS, strong);
  const weakHealth = pick(ELEMENT_HEALTH_TEXTS, weak);

  return {
    birthColor: facts.birthColor,
    catchphrase: primary.catchphrase,
    essence: `${primary.essence}そこに${secondary.blend}生まれ持った気の配分は${strongText.strong}が強め。迷ったときは、その勢いを信じて大丈夫です。`,
    keywords: [primary.keyword, secondary.keyword, strongText.keyword],
    lucky: {
      colorHex: weakText.hex,
      colorName: weakText.color,
      item: weakText.item,
      number: facts.lifePath,
    },
    sections: [
      {
        body: `${persona.portrait}${PERSONA_TEXTS[second].accent}${pick(ELEMENT_TEMPERAMENTS, strong)}`,
        key: "portrait",
        outlook: THEME_OUTLOOK_TEXTS[first].growth,
        points: [],
        title: "人物像",
      },
      {
        body: `いちばんの武器は「${THEME_LABELS[first]}」。それを「${THEME_LABELS[second]}」が支えています。具体的には、こんな場面で力を発揮します。`,
        key: "strength",
        outlook: "",
        points: [
          ...pipe(persona.strengths, Array.map(strengthPoint)),
          strengthPoint(PERSONA_TEXTS[second].strengths[0]),
        ],
        title: "強み",
      },
      {
        body: `${primary.shadow}また、${THEME_TEXTS[last].lack}生まれ持った気の中では${weakText.weak}が少なめなので、意識して取り入れるとバランスが整います。とくに出やすいのは次の二つです。`,
        key: "weakness",
        outlook: "",
        points: pipe(persona.weakPoints, Array.map(weakPoint)),
        title: "弱みと付き合い方",
      },
      {
        body: `${primary.work}${secondary.workSub}`,
        key: "work",
        outlook: areaOutlook(facts, thisYear, "work"),
        points: [],
        title: "仕事",
      },
      {
        body: primary.love,
        key: "love",
        outlook: areaOutlook(facts, thisYear, "love"),
        points: [],
        title: "恋愛",
      },
      {
        body: `${THEME_OUTLOOK_TEXTS[first].relations}${listeningNoteFor(first, second)}`,
        key: "relations",
        outlook: areaOutlook(facts, thisYear, "relations"),
        points: [],
        title: "人間関係",
      },
      {
        body: primary.money,
        key: "money",
        outlook: areaOutlook(facts, thisYear, "money"),
        points: [],
        title: "お金",
      },
      {
        body: `${strongHealth.strong}${weakHealth.weak}`,
        key: "health",
        outlook: areaOutlook(facts, thisYear, "health"),
        points: [],
        title: "健康",
      },
      {
        body: `${yearSentence(facts, thisYear, "今年")}${yearSentence(facts, thisYear + 1, "来年")}${cautionSentence(facts, thisYear)}`,
        key: "flow",
        outlook: monthsOutlook(facts),
        points: timeline(facts, thisYear),
        title: "これからの運気",
      },
    ],
    title: `${THEME_LABELS[first]} × ${THEME_LABELS[second]}`,
  };
};
