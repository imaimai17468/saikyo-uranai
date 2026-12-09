/**
 * What each method gave, written out for the list a reading's export carries
 * beside the reading. Every entry is read from the facts the reading was
 * built from, so the list and the text cannot disagree.
 */
import { Array, Option, pipe } from "effect";
import { pick } from "@/domain/fortune/core/pick.ts";
import {
  ELEMENT_NAMES,
  METHOD_NAMES,
  NO_FRAMES,
  SEAL_NAMES,
  SHUKU_NAMES,
  SIGN_NAMES,
  STAR_NAMES,
  STEM_NAMES,
  TSUHEN_NAMES,
} from "./basis.content.ts";
import type { ReadingFacts } from "./reading.ts";
import { THEME_LABELS } from "./themes.content.ts";

export type BasisKey = keyof typeof METHOD_NAMES;

/** One method and what it gave, such as 「九星気学」 and 「一白水星」. */
export interface BasisEntry {
  readonly key: BasisKey;
  readonly method: string;
  readonly result: string;
}

const entry = (key: BasisKey, result: string): BasisEntry => ({
  key,
  method: METHOD_NAMES[key],
  result,
});

const framesResult = (facts: ReadingFacts): string =>
  pipe(
    facts.profile.frames,
    Option.match({
      onNone: () => NO_FRAMES,
      onSome: ({ jin, gai, sou }) => `人格 ${jin}、外格 ${gai}、総格 ${sou}`,
    })
  );

const elementsResult = (counts: readonly number[]): string =>
  pipe(
    Array.zipWith(ELEMENT_NAMES, counts, (name, count) => `${name}${count}`),
    Array.join(" ")
  );

const themesResult = (facts: ReadingFacts): string =>
  pipe(
    facts.themes,
    Array.map(({ theme, score }) => `${THEME_LABELS[theme]} ${score}`),
    Array.join("、")
  );

/**
 * The methods' results in the order the reading runs them, then how the
 * themes they name add up.
 */
export const readingBasis = (facts: ReadingFacts): readonly BasisEntry[] => {
  const { profile } = facts;
  return [
    entry("seimei", framesResult(facts)),
    entry(
      "numerology",
      `ライフパスナンバー ${facts.lifePath}、バースデーナンバー ${profile.birthdayNumber}`
    ),
    entry(
      "western",
      `太陽星座 ${pick(SIGN_NAMES, profile.sunSign)}、月星座 ${pick(SIGN_NAMES, profile.moonSign)}`
    ),
    entry("sukuyo", pick(SHUKU_NAMES, profile.shuku)),
    entry("kyusei", pick(STAR_NAMES, profile.birthStar - 1)),
    entry(
      "maya",
      `太陽の紋章 ${pick(SEAL_NAMES, profile.seal)}、銀河の音 ${profile.tone}`
    ),
    entry(
      "shichu",
      `日干 ${pick(STEM_NAMES, profile.dayStem)}、中心星 ${pick(TSUHEN_NAMES, profile.centerTsuhen)}、五行 ${elementsResult(facts.elementCounts)}`
    ),
    entry("quiet", `静かな充電期 ${facts.caution.from}〜${facts.caution.to}年`),
    entry("birthColor", facts.birthColor.name),
    entry("themes", themesResult(facts)),
  ];
};
