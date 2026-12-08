/**
 * Inputs and what the calculations gave for them before they were ported,
 * which the golden test holds the calculations to. Each case is a birthdate,
 * an index into `names` (family name, given name, stroke overrides as the URL
 * carries them), an index into `todays`, the methods' themes in `run-all.ts`'s
 * order as letters (L lead, C care, I insight, E express, S steady, F free),
 * the life path number, the first year of the next quiet period, the birth
 * colour's name and the count of each element, 木火土金水. `readings` holds the
 * whole reading for a sample of the cases.
 */
import { Schema } from "effect";
import type { Option } from "effect";
import golden from "./golden-cases.json";

const GoldenSchema = Schema.Struct({
  cases: Schema.Array(
    Schema.Tuple([
      Schema.String,
      Schema.Number,
      Schema.Number,
      Schema.String,
      Schema.Number,
      Schema.Number,
      Schema.String,
      Schema.String,
    ])
  ),
  names: Schema.Array(
    Schema.Tuple([Schema.String, Schema.String, Schema.String])
  ),
  readings: Schema.Array(
    Schema.Struct({ case: Schema.Number, reading: Schema.Unknown })
  ),
  todays: Schema.Array(Schema.String),
});

export type Golden = typeof GoldenSchema.Type;

const decodeGolden = Schema.decodeUnknownOption(GoldenSchema);

export const GOLDEN: Option.Option<Golden> = decodeGolden(golden);
