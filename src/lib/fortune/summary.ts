/**
 * 総合まとめ
 *
 * 各占術の結果に付けた「テーマ」（types.ts の ThemeKey）を集計し、
 * 多くの占術が共通して示している傾向を上位 2 つ取り出して文章にする。
 * 1 つ目のテーマは 2 点、2 つ目は 1 点で数える。
 */
import type { MethodResult, ThemeKey } from "@/lib/fortune/types";

export const THEME_INFO: Record<
	ThemeKey,
	{ label: string; emoji: string; nature: string; advice: string }
> = {
	lead: {
		label: "先頭に立つ力",
		emoji: "🔥",
		nature: "自分で決めて動き、まわりを引っぱっていく力",
		advice:
			"迷ったら「自分が言い出しっぺになる」ほうを選ぶと、運が動き出します。",
	},
	care: {
		label: "寄りそう力",
		emoji: "🤝",
		nature: "人の気持ちに気づき、安心できる場所をつくる力",
		advice:
			"人のために動くのと同じくらい、自分をいたわる時間も予定に入れてください。",
	},
	insight: {
		label: "見抜く力",
		emoji: "🔍",
		nature: "じっくり考え、物事の本質をつかむ力",
		advice: "ひとりで考える時間をしっかりとると、ひらめきが形になります。",
	},
	express: {
		label: "表現する力",
		emoji: "🎤",
		nature: "感じたことを言葉や形にして、人の心を動かす力",
		advice: "「好き」を発信してみると、思いがけないご縁が広がります。",
	},
	steady: {
		label: "積み上げる力",
		emoji: "🧱",
		nature: "コツコツ続けて、確かなものを育てる力",
		advice: "結果を急がず、続けていることを記録してみると自信につながります。",
	},
	free: {
		label: "変化を楽しむ力",
		emoji: "🪽",
		nature: "新しい世界に飛びこみ、変化を味方にする力",
		advice: "いつもと違う道・店・人を選んでみると、運気の風向きが変わります。",
	},
};

export type ThemeScore = {
	theme: ThemeKey;
	score: number;
	/** そのテーマを示した占術名 */
	methods: string[];
};

export type Summary = {
	top: ThemeScore[];
	title: string;
	text: string;
	advice: string;
};

export const scoreThemes = (methods: MethodResult[]): ThemeScore[] => {
	const map = new Map<ThemeKey, ThemeScore>();
	for (const m of methods) {
		m.themes.slice(0, 2).forEach((theme, i) => {
			const entry = map.get(theme) ?? { theme, score: 0, methods: [] };
			entry.score += i === 0 ? 2 : 1;
			if (!entry.methods.includes(m.name)) entry.methods.push(m.name);
			map.set(theme, entry);
		});
	}
	const order: ThemeKey[] = [
		"lead",
		"care",
		"insight",
		"express",
		"steady",
		"free",
	];
	return [...map.values()].sort(
		(a, b) =>
			b.score - a.score || order.indexOf(a.theme) - order.indexOf(b.theme),
	);
};

export const buildSummary = (methods: MethodResult[]): Summary => {
	const scores = scoreThemes(methods);
	const [first, second] = scores;
	if (!first) {
		return { top: [], title: "", text: "", advice: "" };
	}
	const a = THEME_INFO[first.theme];
	const total = methods.filter((m) => m.themes.length > 0).length;
	const listed = first.methods.slice(0, 4).join("・");
	let text = `${total}つの占いのうち${first.methods.length}つ（${listed}${first.methods.length > 4 ? "など" : ""}）が、あなたの「${a.label}」を指しています。${a.nature}が、あなたのいちばんの持ち味です。`;
	if (second) {
		const b = THEME_INFO[second.theme];
		text += `さらに${second.methods.length}つの占いが「${b.label}」も示していて、${b.nature}もあわせ持っています。この2つがそろうと、あなたらしさがいちばん輝きます。`;
	}
	return {
		top: second ? [first, second] : [first],
		title: second ? `${a.label} × ${THEME_INFO[second.theme].label}` : a.label,
		text,
		advice: a.advice,
	};
};
