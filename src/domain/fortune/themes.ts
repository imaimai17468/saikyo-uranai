/**
 * The themes added up across the methods. A method's first theme scores 2
 * and its second 1, so a theme more of the methods name scores higher; that
 * is the overlap the reading is built from.
 */
import { Array, Order, pipe } from "effect";
import type { MethodResult, ThemeKey } from "@/domain/fortune/types.ts";

/** The themes in the order a tie is broken by. */
const THEME_ORDER: readonly [ThemeKey, ...ThemeKey[]] = [
  "lead",
  "care",
  "insight",
  "express",
  "steady",
  "free",
];

export const THEME_LABELS = {
  care: "寄りそう力",
  express: "表現する力",
  free: "変化を楽しむ力",
  insight: "見抜く力",
  lead: "先頭に立つ力",
  steady: "積み上げる力",
} satisfies Record<ThemeKey, string>;

export interface ThemeScore {
  readonly theme: ThemeKey;
  readonly score: number;
}

const scoreOf = (methods: readonly MethodResult[], theme: ThemeKey): number =>
  Array.reduce(
    methods,
    0,
    (total, method) =>
      total +
      2 * Number(method.themes[0] === theme) +
      Number(method.themes[1] === theme)
  );

const byScore: Order.Order<ThemeScore> = Order.mapInput(
  Order.flip(Order.Number),
  (entry: ThemeScore) => entry.score
);

const byThemeOrder: Order.Order<ThemeScore> = Order.mapInput(
  Order.Number,
  (entry: ThemeScore) => THEME_ORDER.indexOf(entry.theme)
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
    Array.sortBy(byScore, byThemeOrder)
  );
