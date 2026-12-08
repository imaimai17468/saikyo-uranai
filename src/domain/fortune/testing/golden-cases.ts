/**
 * Inputs and what the calculations gave for them before they were ported,
 * which the golden test holds the calculations to. Each case is a birthdate,
 * an index into `names` (family name, given name, stroke overrides as the URL
 * carries them), an index into `todays`, the methods' themes in `run-all.ts`'s
 * order as letters (L lead, C care, I insight, E express, S steady, F free),
 * the life path number, the first year of the next quiet period, the birth
 * colour's name and the count of each element, 木火土金水. `readings` holds the
 * whole reading for a sample of the cases. `profiles`, one for each case,
 * holds the rest of what the methods gave: the five frames 天人地外総 and the
 * fortune of 人格, 外格 and 総格 (0 大吉, 1 吉, 2 半吉, 3 凶), "" where the name has
 * none; the birth mansion; the solar seal and the galactic tone; the central
 * Ten God; the birthday number; the birth star; and the Moon's signs at 0:00
 * and 24:00 JST.
 */
import { Schema } from "effect";
import type { Option } from "effect";
import golden from "./golden-cases.json";

const Text = Schema.String;
const Count = Schema.Number;

const GoldenSchema = Schema.Struct({
  cases: Schema.Array(
    Schema.Tuple([Text, Count, Count, Text, Count, Count, Text, Text])
  ),
  names: Schema.Array(Schema.Tuple([Text, Text, Text])),
  profiles: Schema.Array(
    Schema.Tuple([Text, Count, Count, Count, Count, Count, Count, Text])
  ),
  readings: Schema.Array(
    Schema.Struct({ case: Count, reading: Schema.Unknown })
  ),
  todays: Schema.Array(Text),
});

export type Golden = typeof GoldenSchema.Type;

const decodeGolden = Schema.decodeUnknownOption(GoldenSchema);

export const GOLDEN: Option.Option<Golden> = decodeGolden(golden);
