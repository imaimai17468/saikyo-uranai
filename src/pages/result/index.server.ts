import { defineHandler, defineHead } from "void";
import type { InferProps } from "void";
import { loadReadingPage } from "@/features/fortune-reading/reading-page.server.ts";

export const loader = defineHandler((c) =>
  loadReadingPage(c.req.query(), c.req.url)
);

export type Props = InferProps<typeof loader>;

// The page's address carries the name and the birthdate, so search engines
// are asked to leave it out.
export const head = defineHead(() => ({
  meta: [{ content: "noindex", name: "robots" }],
  title: "鑑定結果 | いまいまい占い",
}));
