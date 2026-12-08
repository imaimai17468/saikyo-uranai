import type { Reading } from "@/domain/fortune/reading.ts";

/**
 * What sharing a reading sends: its title and catchphrase, which every reading
 * of the same type shares, and the site's top page. The name and the birthdate
 * the result page's own address carries never reach it.
 */
export interface ShareContent {
  readonly text: string;
  readonly url: string;
}

/** The site's top page on the host that served `requestUrl`. */
export const siteTopUrl = (requestUrl: string): string =>
  new URL("/", requestUrl).href;

export const shareContent = (
  reading: Pick<Reading, "catchphrase" | "title">,
  siteUrl: string
): ShareContent => ({
  text: `わたしは「${reading.catchphrase}」。鑑定のテーマは${reading.title}でした。 #いまいまい占い`,
  url: siteUrl,
});

/** X's compose box, filled with the text and the link. */
export const xPostUrl = (share: ShareContent): string =>
  `https://x.com/intent/post?${new URLSearchParams({ text: share.text, url: share.url }).toString()}`;

/** LINE's "share with" screen. Its scheme takes no link apart from the text. */
export const lineShareUrl = (share: ShareContent): string =>
  `https://line.me/R/share?text=${encodeURIComponent(`${share.text}\n${share.url}`)}`;
