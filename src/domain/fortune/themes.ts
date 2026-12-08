/**
 * The themes added up across the methods: a theme scores one for each method
 * that names it, so the overlap the reading is built from scores highest.
 */
import { Array, Order, pipe } from "effect";
import type { MethodResult, ThemeKey } from "@/domain/fortune/types.ts";

/** The themes in the order a tie keeps, since the sort is stable. */
const THEME_ORDER: readonly [ThemeKey, ...ThemeKey[]] = [
  "lead",
  "care",
  "insight",
  "express",
  "steady",
  "free",
];

export interface ThemeScore {
  readonly theme: ThemeKey;
  readonly score: number;
}

const scoreOf = (methods: readonly MethodResult[], theme: ThemeKey): number =>
  Array.length(
    pipe(
      methods,
      Array.filter((method) => method.themes.includes(theme))
    )
  );

const byScore: Order.Order<ThemeScore> = Order.mapInput(
  Order.flip(Order.Number),
  (entry: ThemeScore) => entry.score
);

/**
 * Every theme with its score, highest first, a theme no method names
 * included with 0 so the reading can tell which strength is missing.
 */
export const scoreThemes = (
  methods: readonly MethodResult[]
): readonly [ThemeScore, ...ThemeScore[]] =>
  pipe(
    THEME_ORDER,
    Array.map((theme) => ({ score: scoreOf(methods, theme), theme })),
    Array.sortBy(byScore)
  );
