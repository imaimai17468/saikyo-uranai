import { describe, expect, it } from "vitest";
import {
  lineShareUrl,
  shareContent,
  siteTopUrl,
  xPostUrl,
} from "./share-links.ts";

const SHARE = shareContent(
  {
    catchphrase: "迷ったときほど一歩前に出る人",
    title: "先頭に立つ力 × 表現する力",
  },
  "https://example.com/"
);

describe(siteTopUrl, () => {
  it.each([
    [
      "https://example.com/result?sei=%E5%B1%B1%E7%94%B0&birthdate=1990-01-15",
      "https://example.com/",
    ],
    ["http://localhost:5181/result", "http://localhost:5181/"],
  ])(
    "should answer %s's top page as %s when the page is shared",
    (requestUrl, expected) => {
      expect(siteTopUrl(requestUrl)).toBe(expected);
    }
  );
});

describe(shareContent, () => {
  it("should carry the catchphrase, the title and the site's top page when a reading is shared", () => {
    expect(SHARE).toStrictEqual({
      text: "わたしは「迷ったときほど一歩前に出る人」。鑑定のテーマは先頭に立つ力 × 表現する力でした。 #いまいまい占い",
      url: "https://example.com/",
    });
  });
});

describe(xPostUrl, () => {
  it("should fill X's compose box with the text and the link when posting to X", () => {
    const url = new URL(xPostUrl(SHARE));
    expect([
      url.origin + url.pathname,
      url.searchParams.get("text"),
      url.searchParams.get("url"),
    ]).toStrictEqual([
      "https://x.com/intent/post",
      SHARE.text,
      "https://example.com/",
    ]);
  });
});

describe(lineShareUrl, () => {
  it("should put the link on its own line after the text when sending on LINE", () => {
    const url = new URL(lineShareUrl(SHARE));
    expect([
      url.origin + url.pathname,
      url.searchParams.get("text"),
    ]).toStrictEqual([
      "https://line.me/R/share",
      `${SHARE.text}\nhttps://example.com/`,
    ]);
  });
});
