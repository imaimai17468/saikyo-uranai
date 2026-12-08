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

/** What one method contributes to the reading. */
export interface MethodResult {
  /** The themes the result points to; none where the method has no result. */
  readonly themes: readonly ThemeKey[];
}
