import { defineHandler, defineHead } from "void";
import type { InferProps } from "void";
import { loadReadingPage } from "@/features/fortune-reading/reading-page.server.ts";

export const loader = defineHandler((c) =>
  loadReadingPage(c.req.query(), c.req.url)
);

export type Props = InferProps<typeof loader>;

export const head = defineHead(() => ({ title: "鑑定結果 | いまいまい占い" }));
