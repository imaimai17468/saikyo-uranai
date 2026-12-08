import { Array, Function, Option, pipe } from "effect";
import { mod } from "./date.ts";

/**
 * The item at `index` counted round the list, so a cyclic index (the 10
 * stems, the 12 branches, the 27 lunar mansions) always names one.
 */
export const pick = <T>(
  items: readonly [T, ...(readonly T[])],
  index: number
): T =>
  pipe(
    Array.get(items, mod(index, items.length)),
    Option.getOrElse(Function.constant(Array.headNonEmpty(items)))
  );
