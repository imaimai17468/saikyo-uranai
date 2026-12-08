/**
 * The fortune of a stroke total from 1 to 81, by the eighty-one numbers
 * (八十一数理) of Kumazaki Ken'ō as commonly classified. Schools differ on a
 * few numbers; 半吉 marks a number that is mixed.
 * A total above 81 counts on from 1 again after subtracting 80.
 */
import { pick } from "@/domain/fortune/core/pick.ts";

export type Luck = "大吉" | "吉" | "半吉" | "凶";

/** The fortune of each total from 1 to 81, in order. */
const LUCK_BY_NUMBER: readonly [Luck, ...Luck[]] = [
  "大吉",
  "凶",
  "大吉",
  "凶",
  "大吉",
  "大吉",
  "吉",
  "吉",
  "凶",
  "凶",
  "大吉",
  "凶",
  "大吉",
  "凶",
  "大吉",
  "大吉",
  "吉",
  "吉",
  "凶",
  "凶",
  "大吉",
  "凶",
  "大吉",
  "大吉",
  "吉",
  "凶",
  "凶",
  "凶",
  "吉",
  "半吉",
  "大吉",
  "大吉",
  "大吉",
  "凶",
  "吉",
  "凶",
  "吉",
  "半吉",
  "吉",
  "凶",
  "大吉",
  "凶",
  "凶",
  "凶",
  "大吉",
  "凶",
  "大吉",
  "大吉",
  "凶",
  "凶",
  "半吉",
  "大吉",
  "凶",
  "凶",
  "凶",
  "凶",
  "吉",
  "半吉",
  "凶",
  "凶",
  "吉",
  "凶",
  "大吉",
  "凶",
  "大吉",
  "凶",
  "大吉",
  "大吉",
  "凶",
  "凶",
  "半吉",
  "凶",
  "吉",
  "凶",
  "吉",
  "凶",
  "半吉",
  "半吉",
  "凶",
  "凶",
  "大吉",
];

/** The total brought into 1 to 81 by subtracting 80 as often as it takes. */
export const normalizeNumber = (n: number): number =>
  n - 80 * Math.max(0, Math.ceil((n - 81) / 80));

export const luckOf = (n: number): Luck =>
  pick(LUCK_BY_NUMBER, normalizeNumber(n) - 1);
