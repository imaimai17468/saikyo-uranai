import { describe, expect, it } from "@effect/vitest";
import { Effect, Option } from "effect";
import { TestConsole } from "effect/testing";
import { ABSENT_FIELD } from "@/shared/testing/absent-field";
import { DriverFailed } from "@/shared/testing/defect";
import { errorReport, reportDefect, reportError } from "./report-error.ts";

const STACK = "DriverFailed: D1 failed\n    at report-error.test.ts:1:1";

const failureWithStack = (): DriverFailed => {
  const error = DriverFailed.make({ message: "D1 failed" });
  Object.defineProperty(error, "stack", { configurable: true, value: STACK });
  return error;
};

const failureWithoutStack = (): DriverFailed => {
  const error = DriverFailed.make({ message: "D1 failed" });
  Reflect.deleteProperty(error, "stack");
  return error;
};

describe("report-error", () => {
  describe(errorReport, () => {
    it("should copy name, message, and stack when the value is an Error", () => {
      const error = failureWithStack();

      expect(errorReport("user.updateName", error, [])).toStrictEqual({
        event: "user.updateName",
        message: "D1 failed",
        name: Option.some("DriverFailed"),
        operations: [],
        stack: Option.some(STACK),
      });
    });

    it("should store a None stack when the Error has none", () => {
      const error = failureWithoutStack();

      expect(errorReport("user.updateName", error, [])).toStrictEqual({
        event: "user.updateName",
        message: "D1 failed",
        name: Option.some("DriverFailed"),
        operations: [],
        stack: Option.none(),
      });
    });

    it("should record absent fields when the Error carries them in shapes the record cannot hold", () => {
      const error = DriverFailed.make({ message: "placeholder" });
      Object.defineProperty(error, "message", { value: 42 });
      Object.defineProperty(error, "name", { value: 0 });
      Object.defineProperty(error, "stack", { value: 0 });

      expect(errorReport("user.updateName", error, [])).toStrictEqual({
        event: "user.updateName",
        message: "42",
        name: Option.none(),
        operations: [],
        stack: Option.none(),
      });
    });

    it("should stringify the value when it is not an Error", () => {
      expect(errorReport("user.updateName", "boom", [])).toStrictEqual({
        event: "user.updateName",
        message: "boom",
        name: Option.none(),
        operations: [],
        stack: Option.none(),
      });
    });
  });

  describe(reportDefect, () => {
    it.effect(
      "should write a plain record rather than the Option report when run",
      () =>
        Effect.gen(function* () {
          yield* reportDefect("user.updateName", {
            defect: failureWithStack(),
            operations: [],
          });
          const written = yield* TestConsole.errorLines;

          expect(written).toStrictEqual([
            {
              event: "user.updateName",
              message: "D1 failed",
              name: "DriverFailed",
              operations: [],
              stack: STACK,
            },
          ]);
        })
    );

    it.effect(
      "should write an absent field rather than a None when the Error has no stack",
      () =>
        Effect.gen(function* () {
          yield* reportDefect("user.updateName", {
            defect: failureWithoutStack(),
            operations: [],
          });
          const written = yield* TestConsole.errorLines;

          expect(written).toStrictEqual([
            {
              event: "user.updateName",
              message: "D1 failed",
              name: "DriverFailed",
              operations: [],
              stack: ABSENT_FIELD,
            },
          ]);
        })
    );
  });
  describe(reportError, () => {
    it.effect(
      "should write a plain record rather than the Option report when run",
      () =>
        Effect.gen(function* () {
          yield* reportError("user.updateName", failureWithStack());
          const written = yield* TestConsole.errorLines;

          expect(written).toStrictEqual([
            {
              event: "user.updateName",
              message: "D1 failed",
              name: "DriverFailed",
              operations: [],
              stack: STACK,
            },
          ]);
        })
    );

    it.effect(
      "should write an absent field rather than a None when the Error has no stack",
      () =>
        Effect.gen(function* () {
          yield* reportError("user.updateName", failureWithoutStack());
          const written = yield* TestConsole.errorLines;

          expect(written).toStrictEqual([
            {
              event: "user.updateName",
              message: "D1 failed",
              name: "DriverFailed",
              operations: [],
              stack: ABSENT_FIELD,
            },
          ]);
        })
    );
  });
});
