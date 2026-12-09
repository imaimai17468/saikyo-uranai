import { Option, pipe } from "effect";
import { describe, expect, it } from "vite-plus/test";
import type { Reading } from "@/domain/fortune/reading.ts";
import {
  readingCardLayout,
  renderCardImage,
  wrapText,
} from "./reading-card.ts";
import type { CardOp } from "./reading-card.ts";
import {
  CARD_WIDTH,
  CARD_MARGIN,
  CARD_PADDING,
} from "./reading-card.values.ts";
import type { ReadingExport } from "./reading-export.ts";

const graphemeCount = (text: string): number =>
  [...new Intl.Segmenter("ja", { granularity: "grapheme" }).segment(text)]
    .length;

/** Every character as wide as the font's size, as a square CJK face sets it. */
const squareMeasure = (text: string, font: string): number =>
  graphemeCount(text) * Number(font.slice(0, font.indexOf("px")));

const READING: Reading = {
  birthColor: { hex: "#5fb4e0", message: "始める人の色。", name: "澄空シアン" },
  catchphrase: "迷ったときほど一歩前に出る人",
  essence:
    "あなたの芯にあるのは、自分で決めて動き出す力です。まわりが様子を見ているときに、最初の一歩を踏み出せる。",
  keywords: ["決断", "継続", "安定"],
  lucky: {
    colorHex: "#6cbf6a",
    colorName: "若葉グリーン",
    item: "観葉植物",
    number: 8,
  },
  sections: [],
  title: "先頭に立つ力 × 積み上げる力",
};

const DOC: ReadingExport = {
  basis: [],
  birthdate: { day: 15, month: 1, year: 1990 },
  mei: "太郎",
  readOn: { day: 9, month: 12, year: 2026 },
  reading: READING,
  sei: "山田",
  siteUrl: "https://uranai.imaim.ai/",
};

/** A reading whose name and lucky item are too long for one line each. */
const LONG_DOC: ReadingExport = {
  ...DOC,
  mei: "一二三四五六七八九十",
  reading: {
    ...READING,
    lucky: { ...READING.lucky, item: "シルバーのアクセサリー" },
  },
  sei: "一二三四五六七八九十",
};

const textsOf = (ops: readonly CardOp[]): readonly string[] =>
  ops.flatMap((op) => {
    if (op.kind === "text") {
      return [op.text];
    }
    return [];
  });

describe(wrapText, () => {
  it.each<readonly [string, number, readonly string[]]>([
    ["あいうえお", 3, ["あいう", "えお"]],
    ["あいう。え", 3, ["あいう。", "え"]],
    ["あいうえ」", 2, ["あい", "うえ」"]],
    ["あい", 0, ["あ", "い"]],
    ["", 3, []],
    ["あい「う", 3, ["あい", "「う"]],
    ["「う", 1, ["「う"]],
    ["あい・う", 2, ["あい・", "う"]],
    ["あい うえ", 2, ["あい", "うえ"]],
    ["👍🏽👍🏽", 1, ["👍🏽", "👍🏽"]],
  ])(
    "should break %s into lines no wider than %d when it is set",
    (text, maxWidth, expected) => {
      expect(wrapText(text, maxWidth, graphemeCount)).toStrictEqual(expected);
    }
  );
});

describe(readingCardLayout, () => {
  it("should draw who the reading is for when the identity is included", () => {
    const texts = textsOf(readingCardLayout(DOC, "include", squareMeasure).ops);
    expect([
      texts.includes("1990年1月15日生まれ"),
      texts.includes("山田 太郎 さん"),
    ]).toStrictEqual([true, true]);
  });

  it("should draw nothing of the name or the birthdate when the identity is masked", () => {
    const texts = textsOf(readingCardLayout(DOC, "mask", squareMeasure).ops);
    expect(
      texts.filter(
        (text) =>
          text.includes("山田") ||
          text.includes("太郎") ||
          text.includes("1990")
      )
    ).toStrictEqual([]);
  });

  it("should keep every line inside the card's margin when the name and the lucky item run long", () => {
    const right = CARD_WIDTH - CARD_MARGIN - CARD_PADDING;
    expect(
      readingCardLayout(LONG_DOC, "include", squareMeasure).ops.filter(
        (op) =>
          op.kind === "text" &&
          op.align === "left" &&
          op.x + squareMeasure(op.text, op.font) > right
      )
    ).toStrictEqual([]);
  });

  it("should push the heading and the footer down when the name and the lucky item wrap", () => {
    expect(
      readingCardLayout(LONG_DOC, "include", squareMeasure)
    ).toMatchSnapshot();
  });

  it("should draw the same card when the included reading is laid out again", () => {
    expect(readingCardLayout(DOC, "include", squareMeasure)).toMatchSnapshot();
  });

  it("should draw the same card when the masked reading is laid out again", () => {
    expect(readingCardLayout(DOC, "mask", squareMeasure)).toMatchSnapshot();
  });
});

const callOf = (op: CardOp): string => {
  if (op.kind === "fill") {
    return `fillRect ${op.color} ${op.x} ${op.y} ${op.width} ${op.height}`;
  }
  if (op.kind === "stroke") {
    return `strokeRect ${op.color} ${op.lineWidth} ${op.x} ${op.y} ${op.width} ${op.height}`;
  }
  return `fillText ${op.color} ${op.font} ${op.align} ${op.text} ${op.x} ${op.y}`;
};

/** A 2D context that writes down each call, measuring as `squareMeasure` does. */
const recordingContext = (calls: string[]) => {
  const context = {
    canvas: { toDataURL: (type: string) => `data:${type};drawn` },
    fillRect: (x: number, y: number, width: number, height: number) => {
      calls.push(`fillRect ${context.fillStyle} ${x} ${y} ${width} ${height}`);
    },
    fillStyle: "",
    fillText: (text: string, x: number, y: number) => {
      calls.push(
        `fillText ${context.fillStyle} ${context.font} ${context.textAlign} ${text} ${x} ${y}`
      );
    },
    font: "",
    lineWidth: 0,
    measureText: (text: string) => ({
      width: squareMeasure(text, context.font),
    }),
    strokeRect: (x: number, y: number, width: number, height: number) => {
      calls.push(
        `strokeRect ${context.strokeStyle} ${context.lineWidth} ${x} ${y} ${width} ${height}`
      );
    },
    strokeStyle: "",
    textAlign: "",
  };
  return context;
};

/** A canvas whose 2D context is `context`, or none as a browser without one gives. */
const canvasGiving = (
  context: Option.Option<ReturnType<typeof recordingContext>>
): HTMLCanvasElement => {
  const canvas = document.createElement("canvas");
  Object.defineProperty(canvas, "getContext", {
    value: (contextId: string) =>
      pipe(
        context,
        Option.filter(() => contextId === "2d"),
        Option.getOrNull
      ),
  });
  return canvas;
};

describe(renderCardImage, () => {
  it("should draw every operation of the layout and hand back the PNG when the browser gives a context", () => {
    const calls: string[] = [];
    const canvas = canvasGiving(Option.some(recordingContext(calls)));
    const drawn: string[] = [];
    renderCardImage(
      canvas,
      { doc: DOC, identity: "mask" },
      {
        drawn: (url) => {
          drawn.push(url);
        },
        unavailable: () => {
          drawn.push("unavailable");
        },
      }
    );
    const layout = readingCardLayout(DOC, "mask", squareMeasure);
    expect({
      calls,
      drawn,
      size: [canvas.width, canvas.height],
    }).toStrictEqual({
      calls: layout.ops.map(callOf),
      drawn: ["data:image/png;drawn"],
      size: [layout.width, layout.height],
    });
  });

  it("should report the image as unavailable when the browser gives no 2D context", () => {
    const outcomes: string[] = [];
    renderCardImage(
      canvasGiving(Option.none()),
      { doc: DOC, identity: "mask" },
      {
        drawn: () => {
          outcomes.push("drawn");
        },
        unavailable: () => {
          outcomes.push("unavailable");
        },
      }
    );
    expect(outcomes).toStrictEqual(["unavailable"]);
  });
});
