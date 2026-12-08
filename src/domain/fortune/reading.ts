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
import { Array } from "effect";
import type { SimpleDate } from "@/domain/fortune/core/date.ts";
import { mod } from "@/domain/fortune/core/date.ts";
import { pick } from "@/domain/fortune/core/pick.ts";
import { THEME_LABELS } from "@/domain/fortune/themes.content.ts";
import type { ThemeScore } from "@/domain/fortune/themes.ts";
import type { ThemeKey } from "@/domain/fortune/types.ts";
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
  | "strength"
  | "weakness"
  | "work"
  | "love"
  | "money"
  | "flow";

export interface ReadingSection {
  readonly key: ReadingSectionKey;
  readonly title: string;
  readonly body: string;
  /** The points to list under the body. */
  readonly points: readonly string[];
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

const yearSentence = (
  facts: ReadingFacts,
  year: number,
  prefix: string
): string => {
  const text = pick(YEAR_TEXTS, personalYearNumber(facts.birthdate, year) - 1);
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

/** The line the love section ends on where neither leading theme is caring. */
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
        body: `いちばんの武器は「${THEME_LABELS[first]}」。それを「${THEME_LABELS[second]}」が支えています。`,
        key: "strength",
        points: [
          primary.strengths[0],
          primary.strengths[1],
          secondary.strengths[0],
        ],
        title: "強み",
      },
      {
        body: `${primary.shadow}また、${THEME_TEXTS[last].lack}生まれ持った気の中では${weakText.weak}が少なめなので、意識して取り入れるとバランスが整います。`,
        key: "weakness",
        points: [],
        title: "気をつけたいこと",
      },
      {
        body: `${primary.work}${secondary.workSub}`,
        key: "work",
        points: [],
        title: "仕事",
      },
      {
        body: `${primary.love}${listeningNoteFor(first, second)}`,
        key: "love",
        points: [],
        title: "恋愛・人間関係",
      },
      {
        body: primary.money,
        key: "money",
        points: [],
        title: "お金",
      },
      {
        body: `${yearSentence(facts, thisYear, "今年")}${yearSentence(facts, thisYear + 1, "来年")}${cautionSentence(facts, thisYear)}`,
        key: "flow",
        points: [],
        title: "今年と来年の運気",
      },
    ],
    title: `${THEME_LABELS[first]} × ${THEME_LABELS[second]}`,
  };
};
