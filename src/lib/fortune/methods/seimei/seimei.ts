/**
 * 姓名判断（五格）
 *
 * 計算ルール（熊崎式の五格。霊数あり）:
 * - 天格 = 姓の画数の合計（姓が 1 字なら霊数 1 を足す）
 * - 人格 = 姓の最後の字 + 名の最初の字
 * - 地格 = 名の画数の合計（名が 1 字なら霊数 1 を足す）
 * - 外格 = 天格 + 地格 − 人格（霊数込み。姓名とも 2 字以上なら 総格 − 人格 と同じ）
 * - 総格 = 姓名すべての実画数の合計（霊数は含めない）
 * 画数は新字体の実画数（strokes.ts 参照）。82 以上は 80 を引いて八十一数理に当てる。
 */
import type { MethodResult, ThemeKey } from "@/lib/fortune/types";
import { type Luck, normalizeNumber, numberMeaning } from "./numberMeanings";
import {
	type CharStroke,
	findUnknownChars,
	lookupStrokes,
	type StrokeOverrides,
	splitChars,
} from "./strokes";

export type SeimeiInput = {
	sei: string;
	mei: string;
	overrides?: StrokeOverrides;
};

export type Kaku = {
	value: number;
	luck: Luck;
	keyword: string;
};

export type SeimeiRaw =
	| {
			ok: true;
			seiChars: CharStroke[];
			meiChars: CharStroke[];
			ten: Kaku;
			jin: Kaku;
			chi: Kaku;
			gai: Kaku;
			sou: Kaku;
	  }
	| { ok: false; unknownChars: string[] };

const toKaku = (value: number): Kaku => ({
	value,
	...numberMeaning(value),
});

const sum = (chars: CharStroke[]): number =>
	chars.reduce((acc, c) => acc + c.strokes, 0);

export const calcSeimei = ({
	sei,
	mei,
	overrides = {},
}: SeimeiInput): SeimeiRaw => {
	const unknownChars = findUnknownChars(sei + mei, overrides);
	if (unknownChars.length > 0) return { ok: false, unknownChars };

	const look = (ch: string) => lookupStrokes(ch, overrides) as CharStroke;
	const seiChars = splitChars(sei).map(look);
	const meiChars = splitChars(mei).map(look);
	if (seiChars.length === 0 || meiChars.length === 0) {
		return { ok: false, unknownChars: [] };
	}

	const reiSei = seiChars.length === 1 ? 1 : 0;
	const reiMei = meiChars.length === 1 ? 1 : 0;
	const ten = sum(seiChars) + reiSei;
	const chi = sum(meiChars) + reiMei;
	const jin = seiChars[seiChars.length - 1].strokes + meiChars[0].strokes;
	const sou = sum(seiChars) + sum(meiChars);
	const gai = ten + chi - jin;

	return {
		ok: true,
		seiChars,
		meiChars,
		ten: toKaku(ten),
		jin: toKaku(jin),
		chi: toKaku(chi),
		gai: toKaku(gai),
		sou: toKaku(sou),
	};
};

/**
 * 数の下一桁から五行を割り当てる（姓名判断で一般的な「数の五行」）
 * 1・2=木, 3・4=火, 5・6=土, 7・8=金, 9・0=水
 */
const ELEMENT_BY_DIGIT = [
	"水",
	"木",
	"木",
	"火",
	"火",
	"土",
	"土",
	"金",
	"金",
	"水",
];

const ELEMENT_TEXT: Record<string, { theme: ThemeKey; text: string }> = {
	木: {
		theme: "care",
		text: "人格は「木」の数。まわりを気づかい、人と一緒に伸びていけるタイプです。",
	},
	火: {
		theme: "express",
		text: "人格は「火」の数。感情表現がゆたかで、場をパッと明るくするタイプです。",
	},
	土: {
		theme: "steady",
		text: "人格は「土」の数。どっしり構えて、信頼を少しずつ積み上げるタイプです。",
	},
	金: {
		theme: "lead",
		text: "人格は「金」の数。決めたらブレない芯の強さで、人を引っぱるタイプです。",
	},
	水: {
		theme: "insight",
		text: "人格は「水」の数。観察力と柔軟な頭で、物事の本質をつかむタイプです。",
	},
};

const KAKU_LABELS = [
	["天格", "ten", "家系から受けつぐ運（吉凶の影響は小さめ）"],
	["人格", "jin", "性格の中心・働き盛りの運（主運）"],
	["地格", "chi", "子ども時代〜青年期の運・素の性格"],
	["外格", "gai", "対人関係・まわりからの印象"],
	["総格", "sou", "人生全体・晩年の運"],
] as const;

export const seimeiMethod = (input: SeimeiInput): MethodResult => {
	const raw = calcSeimei(input);
	const base = {
		id: "seimei" as const,
		name: "姓名判断",
		emoji: "✍️",
	};
	if (!raw.ok) {
		return {
			...base,
			headline: "画数を確認できない字があります",
			tagline: raw.unknownChars.join("・"),
			description:
				"辞書にない字が含まれているため、五格を計算できませんでした。入力画面で画数を手入力すると占えます。",
			details: [],
			notes: [],
			themes: [],
		};
	}

	const element = ELEMENT_BY_DIGIT[raw.jin.value % 10];
	const elementInfo = ELEMENT_TEXT[element];
	const goodCount = [raw.jin, raw.chi, raw.gai, raw.sou].filter(
		(k) => k.luck === "大吉" || k.luck === "吉",
	).length;
	const overall =
		goodCount >= 3
			? "大事な四格のうち多くが吉数。名前が背中を押してくれる配置です。"
			: goodCount === 2
				? "吉数と課題の数がほどよく混ざった配置。弱いところは意識すれば補えます。"
				: "課題の数が多めの配置ですが、伸びしろの裏返し。人格・総格の言葉を意識してみて。";

	const charsText = [...raw.seiChars, ...raw.meiChars]
		.map((c) => `${c.char}${c.strokes}${c.source === "manual" ? "*" : ""}`)
		.join(" ");

	return {
		...base,
		headline: `総格 ${raw.sou.value}画（${raw.sou.luck}）`,
		tagline: `人格 ${raw.jin.value}画・${raw.jin.luck}「${raw.jin.keyword}」`,
		description: `${elementInfo.text}${overall}総格は「${raw.sou.keyword}」。`,
		details: [
			...KAKU_LABELS.map(([label, key, note]) => {
				const k = raw[key];
				const n = normalizeNumber(k.value);
				return {
					label,
					value: `${k.value}画　${k.luck}`,
					note: `${note}／${n !== k.value ? `${n}として判断／` : ""}${k.keyword}`,
				};
			}),
			{ label: "画数", value: charsText },
		],
		notes: [
			"画数は新字体の実画数（いま書く字形どおり）で数えています。旧字体で数える流派とは結果が変わることがあります。",
			"1字姓・1字名には霊数1を足す熊崎式の五格です。",
			...(raw.seiChars.concat(raw.meiChars).some((c) => c.source === "manual")
				? ["＊は手入力された画数です。"]
				: []),
		],
		themes: [elementInfo.theme],
	};
};
