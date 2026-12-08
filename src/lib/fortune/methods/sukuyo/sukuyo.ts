/**
 * 宿曜占星術（二十七宿の本命宿）
 *
 * 計算ルール（宿曜経の配当。国立天文台 暦Wiki「二十八宿」の二十七宿の表に準拠）:
 * 1. 生年月日を旧暦（天保暦方式）に変換する（core/lunarCalendar.ts）。
 * 2. 旧暦の各月の朔日（1日）の宿は次のように決まっている。
 *      正月=室, 二月=奎, 三月=胃, 四月=畢, 五月=参, 六月=鬼,
 *      七月=張, 八月=角, 九月=氐, 十月=心, 十一月=斗, 十二月=虚
 * 3. 2日以降は、牛宿を除いた二十七宿の順に 1 日ずつ進める。
 *      例: 八月十五日 = 角から 14 進んで 婁宿（暦Wiki の例と一致）
 * 4. 閏月は、月名が同じ通常の月（前の月）と同じ配当を使う。
 */
import type { SimpleDate } from "@/lib/fortune/core/date";
import { type LunarDate, toLunarDate } from "@/lib/fortune/core/lunarCalendar";
import type { MethodResult, ThemeKey } from "@/lib/fortune/types";

/** 二十七宿（牛宿を除く）。角宿から順に */
export const SHUKU = [
	"角",
	"亢",
	"氐",
	"房",
	"心",
	"尾",
	"箕",
	"斗",
	"女",
	"虚",
	"危",
	"室",
	"壁",
	"奎",
	"婁",
	"胃",
	"昴",
	"畢",
	"觜",
	"参",
	"井",
	"鬼",
	"柳",
	"星",
	"張",
	"翼",
	"軫",
] as const;

/** 旧暦の各月の朔日の宿（1月〜12月） */
const FIRST_DAY_SHUKU = [
	"室",
	"奎",
	"胃",
	"畢",
	"参",
	"鬼",
	"張",
	"角",
	"氐",
	"心",
	"斗",
	"虚",
];

export const shukuIndexOf = (lunar: LunarDate): number => {
	const start = SHUKU.indexOf(
		FIRST_DAY_SHUKU[lunar.month - 1] as (typeof SHUKU)[number],
	);
	return (start + lunar.day - 1) % 27;
};

type ShukuText = {
	reading: string;
	tagline: string;
	text: string;
	theme: ThemeKey;
};

/** 宿ごとの解釈（オリジナル文言） */
const SHUKU_TEXTS: Record<(typeof SHUKU)[number], ShukuText> = {
	角: {
		reading: "かくしゅく",
		tagline: "社交のスター",
		text: "人なつこく、どこでも友だちをつくれる人。楽しい場を盛り上げるのが得意です。",
		theme: "express",
	},
	亢: {
		reading: "こうしゅく",
		tagline: "まっすぐな正義派",
		text: "おかしいと思ったことに声をあげられる芯の強さ。信念が人を動かします。",
		theme: "lead",
	},
	氐: {
		reading: "ていしゅく",
		tagline: "粘りの実力者",
		text: "地に足のついたパワーで、狙った目標をじわじわ確実につかみます。",
		theme: "steady",
	},
	房: {
		reading: "ぼうしゅく",
		tagline: "恵まれ上手",
		text: "おだやかな人柄で、人にもチャンスにも自然と恵まれるタイプ。",
		theme: "care",
	},
	心: {
		reading: "しんしゅく",
		tagline: "心を読む演出家",
		text: "相手の気持ちを察する力が抜群。その場に合わせて自分を演出できます。",
		theme: "insight",
	},
	尾: {
		reading: "びしゅく",
		tagline: "一途な職人",
		text: "決めた道をとことん進む集中力の人。続けることで大きな成果を出します。",
		theme: "steady",
	},
	箕: {
		reading: "きしゅく",
		tagline: "豪快な開拓者",
		text: "細かいことは気にせず、スケールの大きな行動で道を切りひらきます。",
		theme: "free",
	},
	斗: {
		reading: "としゅく",
		tagline: "高みを目指す挑戦者",
		text: "理想が高く、目標に向かって努力を惜しまない人。逆境でこそ燃えます。",
		theme: "lead",
	},
	女: {
		reading: "じょしゅく",
		tagline: "コツコツ学ぶ努力家",
		text: "勉強熱心で、身につけた知識や技術を地道に磨きあげます。",
		theme: "steady",
	},
	虚: {
		reading: "きょしゅく",
		tagline: "感性ゆたかな思索家",
		text: "繊細な感受性と独特の発想をもつ人。心の世界がとても豊かです。",
		theme: "insight",
	},
	危: {
		reading: "きしゅく",
		tagline: "ノリのいい自由人",
		text: "楽しいことに敏感で、新しい遊びや流行を取り入れるのが上手です。",
		theme: "free",
	},
	室: {
		reading: "しつしゅく",
		tagline: "エネルギッシュな突破者",
		text: "パワフルで行動的。勢いのまま壁を越えていく力があります。",
		theme: "lead",
	},
	壁: {
		reading: "へきしゅく",
		tagline: "縁の下の守り神",
		text: "表に出すぎず、大切な人を陰からしっかり支える頼れる人です。",
		theme: "care",
	},
	奎: {
		reading: "けいしゅく",
		tagline: "品のある知性派",
		text: "上品でまじめ。筋の通ったやり方で信頼を集めます。",
		theme: "insight",
	},
	婁: {
		reading: "ろうしゅく",
		tagline: "気配りの名プロデューサー",
		text: "段取り上手で、人と人をつなぐのが得意。チームの潤滑油になります。",
		theme: "care",
	},
	胃: {
		reading: "いしゅく",
		tagline: "たくましい野心家",
		text: "生命力が強く、欲しいものは自分の力で手に入れるタイプです。",
		theme: "lead",
	},
	昴: {
		reading: "ぼうしゅく",
		tagline: "育ちのいい教養人",
		text: "知的で品があり、学びや文化にふれることで運が開きます。",
		theme: "insight",
	},
	畢: {
		reading: "ひつしゅく",
		tagline: "ブレない頑張り屋",
		text: "一度決めたことは最後までやりとげる、粘り強さの持ち主です。",
		theme: "steady",
	},
	觜: {
		reading: "ししゅく",
		tagline: "言葉のプロ",
		text: "話し上手・聞き上手で、言葉の力で人を動かせる人です。",
		theme: "express",
	},
	参: {
		reading: "しんしゅく",
		tagline: "変化を楽しむ改革者",
		text: "古いやり方にとらわれず、新しいものを取り入れる行動派。",
		theme: "free",
	},
	井: {
		reading: "せいしゅく",
		tagline: "クールな分析家",
		text: "物事を理屈で整理するのが得意。冷静な判断でみんなを助けます。",
		theme: "insight",
	},
	鬼: {
		reading: "きしゅく",
		tagline: "無邪気な夢追い人",
		text: "純粋で好奇心旺盛。思いついたら即行動の、少年少女のような人。",
		theme: "free",
	},
	柳: {
		reading: "りゅうしゅく",
		tagline: "情熱の一点集中",
		text: "好きになったらまっしぐら。熱い思いで物事をやりとげます。",
		theme: "express",
	},
	星: {
		reading: "せいしゅく",
		tagline: "孤高のがんばり屋",
		text: "自分の力で道をひらく独立心の人。苦労を糧にして大きく育ちます。",
		theme: "lead",
	},
	張: {
		reading: "ちょうしゅく",
		tagline: "華やかな主役",
		text: "人前で輝くオーラの持ち主。期待されるほど力を発揮します。",
		theme: "express",
	},
	翼: {
		reading: "よくしゅく",
		tagline: "遠くへ羽ばたく旅人",
		text: "広い世界に興味があり、移動や新しい環境で才能が花ひらきます。",
		theme: "free",
	},
	軫: {
		reading: "しんしゅく",
		tagline: "フットワークの軽い世話役",
		text: "気さくで動きが軽く、人の役に立つことを楽しめる人です。",
		theme: "care",
	},
};

export const calcSukuyo = (date: SimpleDate) => {
	const lunar = toLunarDate(date);
	const index = shukuIndexOf(lunar);
	return { lunar, shuku: SHUKU[index] };
};

export const sukuyoMethod = (date: SimpleDate): MethodResult => {
	const { lunar, shuku } = calcSukuyo(date);
	const t = SHUKU_TEXTS[shuku];
	return {
		id: "sukuyo",
		name: "宿曜占星術",
		emoji: "🌙",
		headline: `${shuku}宿`,
		tagline: t.tagline,
		description: t.text,
		details: [
			{ label: "本命宿", value: `${shuku}宿（${t.reading}）` },
			{
				label: "旧暦の生年月日",
				value: `${lunar.isLeap ? "閏" : ""}${lunar.month}月${lunar.day}日`,
			},
		],
		notes: [
			"旧暦は天保暦方式（朔を含む日を1日、中気で月名を決める）で計算しています。",
			...(lunar.isLeap
				? ["閏月生まれのため、同じ月名の通常月と同じ配当で宿を出しています。"]
				: []),
		],
		themes: [t.theme],
	};
};
