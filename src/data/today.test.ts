import { describe, expect, it } from "@effect/vitest";
import { Effect } from "effect";
import { TestClock } from "effect/testing";
import { todayInJst } from "./today.ts";

describe("the JST day", () => {
  it.effect(
    "should read the next JST day when the clock passes 15:00 UTC",
    () =>
      Effect.gen(function* () {
        yield* TestClock.setTime(1_796_655_600_000);
        const today = yield* todayInJst;

        expect(today).toStrictEqual({ day: 8, month: 12, year: 2026 });
      })
  );
});
