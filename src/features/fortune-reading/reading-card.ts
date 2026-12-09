import { Array, Option, pipe, String } from "effect";
import { birthdateLabel, japaneseDate } from "./japanese-date.ts";
import {
  CARD_COLORS,
  CARD_FONTS,
  CARD_MARGIN,
  CARD_PADDING,
  CARD_WIDTH,
  LINE_END_BANNED,
  LINE_START_BANNED,
  LUCKY_GUTTER,
  NAME_GAP,
} from "./reading-card.values.ts";
import type { IdentityMode, ReadingExport } from "./reading-export.ts";

/** The width `text` takes when it is set in `font`. */
export type MeasureText = (text: string, font: string) => number;

/** A rectangle from its top-left corner, and the colour it is drawn in. */
interface CardRect {
  readonly x: number;
  readonly y: number;
  readonly width: number;
  readonly height: number;
  readonly color: string;
}

/** One thing the card draws, in the order it is drawn. */
export type CardOp =
  | (CardRect & { readonly kind: "fill" })
  | (CardRect & { readonly kind: "stroke"; readonly lineWidth: number })
  | {
      readonly kind: "text";
      readonly text: string;
      /** The left edge, or the right edge where `align` is `right`. */
      readonly x: number;
      /** The baseline. */
      readonly y: number;
      readonly font: string;
      readonly color: string;
      readonly align: "left" | "right" | "center";
    };

export interface CardLayout {
  readonly width: number;
  readonly height: number;
  readonly ops: readonly CardOp[];
}

const GRAPHEME_SEGMENTER = new Intl.Segmenter("ja", {
  granularity: "grapheme",
});

const isBannedAtLineStart = (char: string): boolean =>
  LINE_START_BANNED.includes(char);

const isBannedAtLineEnd = (char: string): boolean =>
  LINE_END_BANNED.includes(char);

/** `lines` with `char` set where it no longer fits on the last of them. */
const breakBefore = (
  lines: Array.NonEmptyReadonlyArray<string>,
  char: string
): Array.NonEmptyReadonlyArray<string> => {
  const last = Array.lastNonEmpty(lines);
  if (char === " ") {
    return Array.append(lines, "");
  }
  const opening = last.slice(-1);
  if (isBannedAtLineEnd(opening)) {
    return Array.appendAll(Array.initNonEmpty(lines), [
      last.slice(0, -1),
      opening + char,
    ]);
  }
  return Array.append(lines, char);
};

/**
 * `text` broken into lines no wider than `maxWidth`, a character at a time as
 * Japanese is set. Punctuation that may not start a line stays at the end of
 * the line before, past `maxWidth` where it has to, an opening bracket moves
 * down to the line it opens, and a space where a line breaks is dropped.
 */
export const wrapText = (
  text: string,
  maxWidth: number,
  measure: (text: string) => number
): readonly string[] => {
  const characters = pipe(
    [...GRAPHEME_SEGMENTER.segment(text)],
    Array.map((part) => part.segment)
  );
  const start: Array.NonEmptyReadonlyArray<string> = [""];
  return pipe(
    Array.reduce(characters, start, (lines, char) => {
      const last = Array.lastNonEmpty(lines);
      const fits = measure(last + char) <= maxWidth;
      if (fits || isBannedAtLineStart(char)) {
        return Array.append(Array.initNonEmpty(lines), last + char);
      }
      return breakBefore(lines, char);
    }),
    Array.filter(String.isNonEmpty)
  );
};

const fontOf = (family: "display" | "sans", size: number): string =>
  `${size}px ${CARD_FONTS[family]}`;

interface Block {
  readonly ops: readonly CardOp[];
  readonly height: number;
}

const textLine = (
  text: string,
  font: string,
  color: string,
  x: number,
  y: number,
  align: "left" | "right" | "center" = "left"
): CardOp => ({ align, color, font, kind: "text", text, x, y });

/** A paragraph set from `top`, each line `leading` below the one before. */
const paragraph = (
  text: string,
  font: string,
  color: string,
  layout: {
    readonly left: number;
    readonly top: number;
    readonly size: number;
    readonly leading: number;
    readonly width: number;
  },
  measure: MeasureText
): Block => {
  const lines = wrapText(text, layout.width, (line) => measure(line, font));
  return {
    height: lines.length * layout.leading,
    ops: pipe(
      lines,
      Array.map((line, index) =>
        textLine(
          line,
          font,
          color,
          layout.left,
          layout.top + layout.size + index * layout.leading
        )
      )
    ),
  };
};

const LEFT = CARD_MARGIN + CARD_PADDING;
const RIGHT = CARD_WIDTH - CARD_MARGIN - CARD_PADDING;
const SWATCH = 112;
const SEAL = 72;

/**
 * The name and the birthdate, or nothing where they are masked. The name
 * wraps short of the birth colour beside it.
 */
const identityBlock = (
  doc: ReadingExport,
  identity: IdentityMode,
  top: number,
  measure: MeasureText
): readonly Block[] => {
  if (identity === "mask") {
    return [];
  }
  const name = paragraph(
    `${doc.sei} ${doc.mei} さん`,
    fontOf("display", 64),
    CARD_COLORS.foreground,
    {
      leading: 80,
      left: LEFT,
      size: 64,
      top: top + 48,
      width: RIGHT - SWATCH - NAME_GAP - LEFT,
    },
    measure
  );
  return [
    {
      height: 48 + name.height,
      ops: [
        textLine(
          birthdateLabel(doc.birthdate),
          fontOf("sans", 28),
          CARD_COLORS.muted,
          LEFT,
          top + 28
        ),
        ...name.ops,
      ],
    },
  ];
};

const birthColorOps = (doc: ReadingExport, top: number): readonly CardOp[] => {
  const centre = RIGHT - SWATCH / 2;
  return [
    {
      color: doc.reading.birthColor.hex,
      height: SWATCH,
      kind: "fill",
      width: SWATCH,
      x: RIGHT - SWATCH,
      y: top,
    },
    {
      color: CARD_COLORS.border,
      height: SWATCH,
      kind: "stroke",
      lineWidth: 2,
      width: SWATCH,
      x: RIGHT - SWATCH,
      y: top,
    },
    textLine(
      "誕生日カラー",
      fontOf("sans", 22),
      CARD_COLORS.muted,
      centre,
      top + SWATCH + 36,
      "center"
    ),
    textLine(
      doc.reading.birthColor.name,
      fontOf("display", 26),
      CARD_COLORS.foreground,
      centre,
      top + SWATCH + 72,
      "center"
    ),
  ];
};

/** The lucky colour, number and item in three columns, each value wrapping inside its own. */
const luckyBlock = (
  doc: ReadingExport,
  top: number,
  measure: MeasureText
): Block => {
  const column = (RIGHT - LEFT) / 3;
  const { lucky } = doc.reading;
  const items: readonly (readonly [string, string])[] = [
    ["色", lucky.colorName],
    ["数", `${lucky.number}`],
    ["もの", lucky.item],
  ];
  const columns = pipe(
    items,
    Array.map(([label, value], index) => {
      const left = LEFT + index * column;
      const valueBlock = paragraph(
        value,
        fontOf("display", 36),
        CARD_COLORS.foreground,
        {
          leading: 52,
          left,
          size: 36,
          top: top + 40,
          width: column - LUCKY_GUTTER,
        },
        measure
      );
      return {
        height: 40 + valueBlock.height,
        ops: [
          textLine(
            label,
            fontOf("sans", 24),
            CARD_COLORS.muted,
            left,
            top + 24
          ),
          ...valueBlock.ops,
        ],
      };
    })
  );
  return {
    height: Math.max(
      ...pipe(
        columns,
        Array.map((part) => part.height)
      )
    ),
    ops: pipe(
      columns,
      Array.flatMap((part) => part.ops)
    ),
  };
};

const footerOps = (doc: ReadingExport, top: number): readonly CardOp[] => [
  textLine(
    `${japaneseDate(doc.readOn)}の鑑定`,
    fontOf("sans", 24),
    CARD_COLORS.muted,
    LEFT,
    top + SEAL / 2 + 8
  ),
  textLine(
    "いまいまい占い",
    fontOf("display", 32),
    CARD_COLORS.seal,
    RIGHT - SEAL - 24,
    top + SEAL / 2 + 11,
    "right"
  ),
  {
    color: CARD_COLORS.seal,
    height: SEAL,
    kind: "fill",
    width: SEAL,
    x: RIGHT - SEAL,
    y: top,
  },
  {
    color: CARD_COLORS.paper,
    height: SEAL - 12,
    kind: "stroke",
    lineWidth: 3,
    width: SEAL - 12,
    x: RIGHT - SEAL + 6,
    y: top + 6,
  },
  textLine(
    "占",
    fontOf("display", 40),
    CARD_COLORS.paper,
    RIGHT - SEAL / 2,
    top + SEAL / 2 + 14,
    "center"
  ),
];

/**
 * The summary card an image export draws: who it is for unless masked, the
 * birth colour, the catchphrase, the title and keywords, the essence, the
 * lucky things, and the day it was made beside the site's seal. It is set on
 * the light paper whatever the page's theme, so a card saved each year looks
 * the same. Its height grows with the essence.
 */
export const readingCardLayout = (
  doc: ReadingExport,
  identity: IdentityMode,
  measure: MeasureText
): CardLayout => {
  const { reading } = doc;
  const top = CARD_MARGIN + CARD_PADDING;
  const textWidth = RIGHT - LEFT;
  const identityParts = identityBlock(doc, identity, top, measure);
  // The heading starts below the birth colour's caption, or below the name
  // where the name runs longer.
  const headingTop = Math.max(
    top + SWATCH + 112,
    ...pipe(
      identityParts,
      Array.map((part) => top + part.height + 48)
    )
  );
  const catchphrase = paragraph(
    reading.catchphrase,
    fontOf("display", 34),
    CARD_COLORS.muted,
    { leading: 52, left: LEFT, size: 34, top: headingTop, width: textWidth },
    measure
  );
  const titleTop = headingTop + catchphrase.height + 16;
  const title = paragraph(
    reading.title,
    fontOf("display", 60),
    CARD_COLORS.foreground,
    { leading: 84, left: LEFT, size: 60, top: titleTop, width: textWidth },
    measure
  );
  const keywordsTop = titleTop + title.height + 16;
  const keywords = paragraph(
    reading.keywords.join("・"),
    fontOf("sans", 28),
    CARD_COLORS.muted,
    { leading: 44, left: LEFT, size: 28, top: keywordsTop, width: textWidth },
    measure
  );
  const essenceTop = keywordsTop + keywords.height + 40;
  const essence = paragraph(
    reading.essence,
    fontOf("sans", 32),
    CARD_COLORS.foreground,
    { leading: 60, left: LEFT, size: 32, top: essenceTop, width: textWidth },
    measure
  );
  const ruleTop = essenceTop + essence.height + 48;
  const lucky = luckyBlock(doc, ruleTop + 40, measure);
  const footerTop = ruleTop + 40 + lucky.height + 56;
  const height = footerTop + SEAL + CARD_PADDING + CARD_MARGIN;
  return {
    height,
    ops: [
      {
        color: CARD_COLORS.background,
        height,
        kind: "fill",
        width: CARD_WIDTH,
        x: 0,
        y: 0,
      },
      {
        color: CARD_COLORS.card,
        height: height - CARD_MARGIN * 2,
        kind: "fill",
        width: CARD_WIDTH - CARD_MARGIN * 2,
        x: CARD_MARGIN,
        y: CARD_MARGIN,
      },
      {
        color: CARD_COLORS.border,
        height: height - CARD_MARGIN * 2,
        kind: "stroke",
        lineWidth: 2,
        width: CARD_WIDTH - CARD_MARGIN * 2,
        x: CARD_MARGIN,
        y: CARD_MARGIN,
      },
      ...pipe(
        identityParts,
        Array.flatMap((part) => part.ops)
      ),
      ...birthColorOps(doc, top),
      ...catchphrase.ops,
      ...title.ops,
      ...keywords.ops,
      ...essence.ops,
      {
        color: CARD_COLORS.border,
        height: 2,
        kind: "fill",
        width: textWidth,
        x: LEFT,
        y: ruleTop,
      },
      ...lucky.ops,
      ...footerOps(doc, footerTop),
    ],
    width: CARD_WIDTH,
  };
};

/** The parts of a canvas's 2D context the card is drawn through. */
interface CardContext {
  fillStyle: string | CanvasGradient | CanvasPattern;
  strokeStyle: string | CanvasGradient | CanvasPattern;
  lineWidth: number;
  font: string;
  textAlign: string;
  fillRect: (x: number, y: number, width: number, height: number) => void;
  strokeRect: (x: number, y: number, width: number, height: number) => void;
  fillText: (text: string, x: number, y: number) => void;
  measureText: (text: string) => { readonly width: number };
  /** The canvas drawn on, which the finished card is read from. */
  readonly canvas: { readonly toDataURL: (type: string) => string };
}

/** Draws `op` on `context` and hands the context on to the next one. */
const paintOp = <C extends CardContext>(context: C, op: CardOp): C => {
  if (op.kind === "fill") {
    context.fillStyle = op.color;
    context.fillRect(op.x, op.y, op.width, op.height);
    return context;
  }
  if (op.kind === "stroke") {
    context.strokeStyle = op.color;
    context.lineWidth = op.lineWidth;
    context.strokeRect(op.x, op.y, op.width, op.height);
    return context;
  }
  context.fillStyle = op.color;
  context.font = op.font;
  context.textAlign = op.align;
  context.fillText(op.text, op.x, op.y);
  return context;
};

const paintCard = <C extends CardContext>(
  context: C,
  ops: readonly CardOp[]
): C => Array.reduce(ops, context, paintOp);

/**
 * Lays the card out on `canvas`, sized to the card, and hands `drawn` the
 * PNG as a data URL, or calls `unavailable` where the browser gives no 2D
 * context.
 */
export const renderCardImage = (
  canvas: HTMLCanvasElement,
  card: { readonly doc: ReadingExport; readonly identity: IdentityMode },
  outcome: {
    readonly drawn: (url: string) => void;
    readonly unavailable: () => void;
  }
): void => {
  pipe(
    Option.fromNullishOr(canvas.getContext("2d")),
    Option.match({
      onNone: outcome.unavailable,
      onSome: (context) => {
        const layout = readingCardLayout(
          card.doc,
          card.identity,
          (text, font) => {
            context.font = font;
            return context.measureText(text).width;
          }
        );
        canvas.width = layout.width;
        canvas.height = layout.height;
        outcome.drawn(
          paintCard(context, layout.ops).canvas.toDataURL("image/png")
        );
      },
    })
  );
};
