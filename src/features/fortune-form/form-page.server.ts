import { Effect, Layer } from "effect";
import { todayInJst } from "@/data/today.ts";
import type { SimpleDate } from "@/domain/fortune/core/date.ts";
import { makeRunHandler } from "@/shared/infrastructure/runtime.ts";

export interface FormPageProps {
  /** Today in JST, the latest birthdate the form offers. */
  readonly today: SimpleDate;
}

export const formPageProps: Effect.Effect<FormPageProps> = todayInJst.pipe(
  Effect.map((today) => ({ today }))
);

const run = makeRunHandler(Layer.empty);

export const loadFormPage = (): Promise<FormPageProps> => run(formPageProps);
