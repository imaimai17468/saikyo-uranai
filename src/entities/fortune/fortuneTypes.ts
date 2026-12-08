import type { z } from "zod";
import type { fortuneFormSchema } from "./fortuneSchema";

/**
 * フォーム入力値の型
 */
export type FortuneFormValues = z.infer<typeof fortuneFormSchema>;
