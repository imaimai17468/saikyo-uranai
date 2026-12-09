import { describe, expect, it } from "vite-plus/test";
import { siteHead } from "./site-head.ts";
import { SITE_METADATA } from "./site-metadata.content.ts";

const contentOf = (path: string, property: string) =>
  siteHead(path).meta?.find((tag) => tag.property === property)?.content;

describe(siteHead, () => {
  it("should give every page the site's title and summary when no page names its own", () => {
    const head = siteHead("/");

    expect({
      description: head.meta?.find((tag) => tag.name === "description"),
      title: head.title,
    }).toStrictEqual({
      description: { content: SITE_METADATA.description, name: "description" },
      title: SITE_METADATA.title,
    });
  });

  it("should point a shared link's preview at the image route at the size it is drawn when the link is shared", () => {
    const head = siteHead("/login");

    expect(
      head.meta?.filter(
        (tag) =>
          tag.name !== "description" &&
          tag.property !== "og:image:alt" &&
          tag.name !== "twitter:image:alt"
      )
    ).toStrictEqual([
      { content: "いまいまい占い", property: "og:site_name" },
      { content: "ja_JP", property: "og:locale" },
      { content: "website", property: "og:type" },
      { content: SITE_METADATA.title, property: "og:title" },
      { content: SITE_METADATA.description, property: "og:description" },
      { content: "/login", property: "og:url" },
      { content: "/og", property: "og:image" },
      { content: "image/png", property: "og:image:type" },
      { content: "1200", property: "og:image:width" },
      { content: "630", property: "og:image:height" },
      { content: "summary_large_image", name: "twitter:card" },
    ]);
  });

  it.each([["og:image:alt"], ["twitter:image:alt"]])(
    "should read the image's name and tagline out in %s when a reader cannot see the preview",
    (key) => {
      expect(
        siteHead("/").meta?.find(
          (tag) => tag.property === key || tag.name === key
        )?.content
      ).toBe(
        "いまいまい占い: 姓名と生年月日から、あなたの本質と今年と来年の運気の流れを読み解きます。"
      );
    }
  );

  it.each([
    ["//evil.example/x"],
    [String.raw`/\evil.example/x`],
    ["///evil.example/x"],
  ])(
    "should keep the page's address on this site when the path %s opens like another host's",
    (path) => {
      expect(contentOf(path, "og:url")).toBe("/evil.example/x");
    }
  );
});
