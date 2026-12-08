/**
 * The leaning a method's result points to. The reading adds up the themes the
 * nine methods name and builds its text from the ones they share.
 */
export type ThemeKey =
  /** Leading: deciding and moving first. */
  | "lead"
  /** Caring: noticing others and standing by them. */
  | "care"
  /** Insight: thinking things through. */
  | "insight"
  /** Expressing: putting feeling into words and forms. */
  | "express"
  /** Steadiness: building up over time. */
  | "steady"
  /** Freedom: enjoying change. */
  | "free";

export type MethodId =
  | "seimei"
  | "numerology"
  | "western"
  | "sukuyo"
  | "kyusei"
  | "maya"
  | "shichu"
  | "rokusei"
  | "birthColor";

/** What one method contributes to the reading. */
export interface MethodResult {
  readonly id: MethodId;
  /** The method's result in a few words, such as 「蟹座」 or 「ライフパス 5」. */
  readonly headline: string;
  /** The themes the result points to, strongest first, one or two. */
  readonly themes: readonly ThemeKey[];
}
