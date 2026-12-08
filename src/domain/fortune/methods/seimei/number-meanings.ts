/** A stroke total's fortune; a total above 81 counts on from 1 again after subtracting 80. */
import { pick } from "@/domain/fortune/core/pick.ts";
import { LUCK_BY_NUMBER } from "./number-meanings.values.ts";
import type { Luck } from "./number-meanings.values.ts";

/** The total brought into 1 to 81 by subtracting 80 as often as it takes. */
const normalizeNumber = (n: number): number =>
  n - 80 * Math.max(0, Math.ceil((n - 81) / 80));

export const luckOf = (n: number): Luck =>
  pick(LUCK_BY_NUMBER, normalizeNumber(n) - 1);
