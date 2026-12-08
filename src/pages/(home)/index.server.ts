import { defineHandler } from "void";
import type { InferProps } from "void";
import { loadFormPage } from "@/features/fortune-form/form-page.server.ts";

export const loader = defineHandler(() => loadFormPage());

export type Props = InferProps<typeof loader>;
