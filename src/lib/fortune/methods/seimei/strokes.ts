/**
 * 文字 → 画数
 *
 * 方式: 新字体・実画数方式（いま実際に書く字形の画数。氵=3, 艹=3, 阝=3 として数える）。
 * 旧字体に直して数える方式（熊崎式の本来の数え方）は採用しない。
 *
 * 漢字の画数データ:
 *   KANJIDIC2（The Electronic Dictionary Research and Development Group, EDRDG）
 *   https://www.edrdg.org/wiki/index.php/KANJIDIC_Project
 *   License: Creative Commons Attribution-ShareAlike 4.0 (CC BY-SA 4.0)
 *   src/lib/fortune/data/kanji-strokes.json は KANJIDIC2 の stroke_count（第一値）を
 *   画数ごとにまとめ直した派生データで、同じ CC BY-SA 4.0 で提供する。
 *   生成スクリプト: scripts/build-kanji-strokes.py
 *
 * かな・記号の画数はこのアプリ独自の表（書き順どおりの画数）。
 * 濁点は +2、半濁点は +1、小書き文字は元の字と同じ画数とする。
 */
import kanjiData from "@/lib/fortune/data/kanji-strokes.json";

type KanjiData = {
	byStrokes: Record<string, string>;
};

const buildKanjiMap = (): Map<string, number> => {
	const map = new Map<string, number>();
	for (const [strokes, chars] of Object.entries(
		(kanjiData as KanjiData).byStrokes,
	)) {
		for (const ch of chars) map.set(ch, Number(strokes));
	}
	return map;
};

const KANJI_MAP = buildKanjiMap();

/** 清音のかなの画数（このアプリ独自の表） */
const KANA_BASE: Record<string, number> = {};
const defineKana = (chars: string, strokes: number[]) => {
	[...chars].forEach((ch, i) => {
		KANA_BASE[ch] = strokes[i];
	});
};
// ひらがな
defineKana("あいうえお", [3, 2, 2, 2, 3]);
defineKana("かきくけこ", [3, 4, 1, 3, 2]);
defineKana("さしすせそ", [3, 1, 2, 3, 2]);
defineKana("たちつてと", [4, 2, 1, 1, 2]);
defineKana("なにぬねの", [5, 3, 2, 2, 1]);
defineKana("はひふへほ", [3, 1, 4, 1, 4]);
defineKana("まみむめも", [3, 2, 3, 2, 3]);
defineKana("やゆよ", [3, 2, 2]);
defineKana("らりるれろ", [2, 2, 1, 2, 1]);
defineKana("わゐゑをん", [2, 2, 3, 3, 1]);
// カタカナ
defineKana("アイウエオ", [2, 2, 3, 3, 3]);
defineKana("カキクケコ", [2, 3, 2, 3, 2]);
defineKana("サシスセソ", [3, 3, 2, 2, 2]);
defineKana("タチツテト", [3, 3, 3, 3, 2]);
defineKana("ナニヌネノ", [2, 2, 2, 4, 1]);
defineKana("ハヒフヘホ", [2, 2, 1, 1, 4]);
defineKana("マミムメモ", [2, 3, 2, 2, 3]);
defineKana("ヤユヨ", [2, 2, 3]);
defineKana("ラリルレロ", [2, 2, 2, 1, 3]);
defineKana("ワヰヱヲン", [2, 4, 3, 3, 2]);
// 記号
KANA_BASE.ー = 1;
KANA_BASE.々 = 3; // 踊り字は書いたとおり 3 画で数える
KANA_BASE.ヶ = 3;

/** 小書き文字 → 元の字 */
const SMALL_KANA: Record<string, string> = {
	ぁ: "あ",
	ぃ: "い",
	ぅ: "う",
	ぇ: "え",
	ぉ: "お",
	っ: "つ",
	ゃ: "や",
	ゅ: "ゆ",
	ょ: "よ",
	ゎ: "わ",
	ァ: "ア",
	ィ: "イ",
	ゥ: "ウ",
	ェ: "エ",
	ォ: "オ",
	ッ: "ツ",
	ャ: "ヤ",
	ュ: "ユ",
	ョ: "ヨ",
	ヮ: "ワ",
};

/** 濁点・半濁点付きのかなを分解する（NFD で ゛゜ を分離） */
const kanaStrokes = (ch: string): number | undefined => {
	const base = SMALL_KANA[ch] ?? ch;
	if (KANA_BASE[base] !== undefined) return KANA_BASE[base];
	const decomposed = base.normalize("NFD");
	if (decomposed.length !== 2) return undefined;
	const head = KANA_BASE[decomposed[0]];
	if (head === undefined) return undefined;
	if (decomposed[1] === "゙") return head + 2; // 濁点
	if (decomposed[1] === "゚") return head + 1; // 半濁点
	return undefined;
};

export type StrokeSource = "kanjidic" | "kana" | "manual";

export type CharStroke = {
	char: string;
	strokes: number;
	source: StrokeSource;
};

/** 画数の手入力（辞書にない字の補完） */
export type StrokeOverrides = Record<string, number>;

/** 異体字セレクタなどを取り除き、1 文字ずつに分ける */
export const splitChars = (text: string): string[] => [
	...text.normalize("NFC").replace(/[︀-️\u{E0100}-\u{E01EF}\s]/gu, ""),
];

/** 1 文字の画数。分からなければ undefined */
export const lookupStrokes = (
	ch: string,
	overrides: StrokeOverrides = {},
): CharStroke | undefined => {
	const manual = overrides[ch];
	if (manual !== undefined && Number.isInteger(manual) && manual > 0) {
		return { char: ch, strokes: manual, source: "manual" };
	}
	const kanji = KANJI_MAP.get(ch);
	if (kanji !== undefined)
		return { char: ch, strokes: kanji, source: "kanjidic" };
	const kana = kanaStrokes(ch);
	if (kana !== undefined) return { char: ch, strokes: kana, source: "kana" };
	return undefined;
};

/** 辞書にない文字の一覧（重複なし） */
export const findUnknownChars = (
	text: string,
	overrides: StrokeOverrides = {},
): string[] => {
	const unknown = splitChars(text).filter(
		(ch) => lookupStrokes(ch, overrides) === undefined,
	);
	return [...new Set(unknown)];
};

/** "字:画,字:画" 形式（URL 用）を StrokeOverrides に変換する */
export const parseStrokeOverrides = (
	value: string | undefined,
): StrokeOverrides => {
	const result: StrokeOverrides = {};
	if (!value) return result;
	for (const pair of value.split(",")) {
		const [ch, n] = pair.split(":");
		const strokes = Number(n);
		if (
			ch &&
			[...ch].length === 1 &&
			Number.isInteger(strokes) &&
			strokes > 0 &&
			strokes < 80
		) {
			result[ch] = strokes;
		}
	}
	return result;
};

/** StrokeOverrides を URL 用の文字列にする */
export const serializeStrokeOverrides = (overrides: StrokeOverrides): string =>
	Object.entries(overrides)
		.map(([ch, n]) => `${ch}:${n}`)
		.join(",");
