import { Clock, Effect } from "effect";
import type { SimpleDate } from "@/domain/fortune/core/date.ts";
import { jstDateOfEpochMillis } from "@/domain/fortune/core/date.ts";

/** Today as a JST calendar day, read from the clock the runtime provides. */
export const todayInJst: Effect.Effect<SimpleDate> =
  Clock.currentTimeMillis.pipe(Effect.map(jstDateOfEpochMillis));
