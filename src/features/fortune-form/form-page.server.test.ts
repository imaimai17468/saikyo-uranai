// @vitest-environment node

import { describe, expect, it } from "@effect/vitest";
import { Effect } from "effect";
import { TestClock } from "effect/testing";
import { isValidDate } from "@/domain/fortune/core/date.ts";
import { formPageProps, loadFormPage } from "./form-page.server.ts";

describe("the form page props", () => {
  it.effect("should hand the form today in JST when the clock runs", () =>
    Effect.gen(function* () {
      yield* TestClock.setTime(1_796_655_600_000);
      const props = yield* formPageProps;

      expect(props).toStrictEqual({ today: { day: 8, month: 12, year: 2026 } });
    })
  );
});

describe(loadFormPage, () => {
  it.effect("should hand the form a real day when the page loads", () =>
    Effect.gen(function* () {
      const props = yield* Effect.promise(() => loadFormPage());

      expect(isValidDate(props.today)).toBeTruthy();
    })
  );
});
