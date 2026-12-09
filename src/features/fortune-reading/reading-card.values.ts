/**
 * The image card's palette and faces: the light theme's paper, ink and seal,
 * and the page's Mincho and gothic stacks, written out because a canvas reads
 * no custom property.
 */
export const CARD_COLORS = {
  background: "oklch(0.968 0.012 84)",
  border: "oklch(0.86 0.016 78)",
  card: "oklch(0.985 0.008 84)",
  foreground: "oklch(0.24 0.012 60)",
  muted: "oklch(0.47 0.016 62)",
  paper: "oklch(0.968 0.012 84)",
  seal: "oklch(0.52 0.15 32)",
};

export const CARD_FONTS = {
  display:
    '"Hiragino Mincho ProN", "Yu Mincho", YuMincho, "Noto Serif JP", "Noto Serif CJK JP", serif',
  sans: '"Hiragino Kaku Gothic ProN", "Hiragino Sans", "Yu Gothic UI", "Noto Sans JP", "Noto Sans CJK JP", system-ui, sans-serif',
};

/** The card's width; its height follows the essence's length. */
export const CARD_WIDTH = 1080;

/** The space between the card's edge and the sheet drawn on it. */
export const CARD_MARGIN = 48;

/** The space between the sheet's edge and its text. */
export const CARD_PADDING = 72;

/** The space between the name and the birth colour beside it. */
export const NAME_GAP = 32;

/** The space between one lucky value and the next column. */
export const LUCKY_GUTTER = 24;

/** Characters a line may not start with, which hang on the line before. */
export const LINE_START_BANNED =
  "、。，．・：）」』】〕］！？ー〜…‥ぁぃぅぇぉっゃゅょゎァィゥェォッャュョヮヵヶ";

/** Characters a line may not end with, which move down to the next line. */
export const LINE_END_BANNED = "（「『【〔［";
