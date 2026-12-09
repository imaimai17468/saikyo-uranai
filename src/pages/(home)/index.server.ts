import { defineHandler, defineHead } from "void";
import type { InferProps } from "void";
import { loadFormPage } from "@/features/fortune-form/form-page.server.ts";
import { homeHead } from "@/features/site-metadata/home-head.ts";

export const loader = defineHandler(() => loadFormPage());

export type Props = InferProps<typeof loader>;

export const head = defineHead(() => homeHead());
