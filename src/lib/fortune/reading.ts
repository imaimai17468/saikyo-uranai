/**
 * 統合鑑定
 *
 * 9 つの占いの結果を 1 本の鑑定文にまとめる。乱数は使わず、同じ入力なら必ず同じ文章になる。
 *
 * 材料（runAll.ts で集める）:
 * - テーマの得点: 各占いの結果に付けたテーマ（types.ts の ThemeKey）を集計したもの（summary.ts）。
 *   多くの占いが重なって示すテーマほど得点が高い。
 *   1 位 = 本質の軸、2 位 = 軸を支える力、最下位 = 足りない力 として使う。
 * - 五行のバランス: 生年月日の三柱に出る木火土金水の数。いちばん多い気と少ない気を使う。
 * - 年の流れ: 数秘術の個人年数（生まれた月日 + その年 の各桁の和を 1 桁に）と、
 *   六つ星の静養期（一般に大殺界と呼ばれる 3 年）に今年・来年が入るか。
 * - 誕生日カラー: 生まれた月日の色（結果の上部に出す）。ラッキーカラーは足りない気を補う色。
 * 文章には占いの名前を出さない（どの占いがどう言ったかを並べず、重なりだけを言葉にする）。
 */
import type { SimpleDate } from "@/lib/fortune/core/date";
import { ELEMENTS } from "@/lib/fortune/core/ganzhi";
import { reduceNumber } from "@/lib/fortune/methods/numerology/numerology";
import { THEME_INFO, type ThemeScore } from "@/lib/fortune/summary";
import type { ThemeKey } from "@/lib/fortune/types";

export type ReadingFacts = {
	/** 得点の高い順に並んだテーマ（得点 0 のテーマも含めて 6 つ） */
	themes: ThemeScore[];
	/** 五行（木火土金水）の数 */
	elementCounts: number[];
	birthdate: SimpleDate;
	lifePath: number;
	birthColor: { name: string; hex: string; message: string };
	/** 次（または進行中）の静養期 */
	caution: { from: number; to: number };
	today: SimpleDate;
};

export type ReadingSection = {
	key: string;
	title: string;
	emoji: string;
	body: string;
	/** 箇条書きで見せたい要点（任意） */
	points?: string[];
};

export type Reading = {
	/** 見出し（例: 「先頭に立つ力 × 寄りそう力」） */
	title: string;
	/** ひとことで言うと */
	catchphrase: string;
	/** あなたの本質 */
	essence: string;
	keywords: string[];
	sections: ReadingSection[];
	/** 誕生日カラー（結果の上部に色見本で出す） */
	birthColor: { name: string; hex: string; message: string };
	lucky: {
		/** 足りない気を補う色（誕生日カラーとは別） */
		colorName: string;
		colorHex: string;
		number: number;
		item: string;
	};
};

type ThemeText = {
	catchphrase: string;
	essence: string;
	/** 2 位のテーマとして重なったときの言い方 */
	blend: string;
	strengths: [string, string];
	shadow: string;
	/** 足りない力として出たときの助言 */
	lack: string;
	work: string;
	workSub: string;
	love: string;
	money: string;
	keyword: string;
};

const TEXTS: Record<ThemeKey, ThemeText> = {
	lead: {
		catchphrase: "迷ったときほど一歩前に出る人",
		essence:
			"あなたの芯にあるのは、自分で決めて動き出す力です。まわりが様子を見ているときに、最初の一歩を踏み出せる。その背中が、気づけば人を引っぱっています。",
		blend:
			"決断の速さと行動力が、あなたの持ち味をぐっと前へ押し出してくれます。",
		strengths: [
			"決めるのが速く、チャンスを逃さない",
			"困難な場面ほど力が出て、人を引っぱれる",
		],
		shadow:
			"勢いがあるぶん、まわりの気持ちを置いていきがち。走り出す前に「みんなはどう？」とひと声かけるだけで、味方がぐっと増えます。",
		lack: "最後のひと押しをためらいやすいところがあります。小さなことから「自分で決める」練習をすると、運の流れがよくなります。",
		work: "任されるほど燃えるタイプ。新しい企画の立ち上げや、チームを率いる役割で力を発揮します。",
		workSub: "裁量のある立場に立つと、ぐっと伸びます。",
		love: "好きになったら自分から動く、まっすぐな人。頼られると弱い一面もあり、相手を守ろうとする姿に信頼が集まります。ときどきは相手のペースに合わせる余白を。",
		money:
			"稼ぐ力は強めですが、勢いで大きく使うことも。目標額を先に決めて「攻めのお金」と「守りのお金」を分けると、着実に増えていきます。",
		keyword: "決断",
	},
	care: {
		catchphrase: "そばにいるだけで場があたたまる人",
		essence:
			"あなたの芯にあるのは、人の気持ちに気づいて寄りそう力です。言葉にされない小さな変化を感じとり、まわりに安心できる居場所をつくれる人です。",
		blend:
			"人へのやさしさと気配りが、あなたのまわりに自然と人の輪をつくっていきます。",
		strengths: [
			"相手の気持ちを察して、さりげなく支えられる",
			"人と人をつなぎ、チームの空気をやわらかくする",
		],
		shadow:
			"人を優先するあまり、自分のことが後回しになりがち。「今日は自分の番」と決める日をつくると、やさしさが長続きします。",
		lack: "人に頼るのが少し苦手なところがあります。小さなお願いをしてみると、関係がもっと深まります。",
		work: "人を支え、育てる仕事で輝きます。調整役やサポート、教える・接客する立場で信頼を集めます。",
		workSub: "チームの潤滑油として、なくてはならない存在になれます。",
		love: "相手を大切にする、愛情深いタイプ。尽くしすぎて疲れてしまわないよう、自分の気持ちもちゃんと言葉にすると、対等で長く続く関係になります。",
		money:
			"人のためにお金を使うのが苦にならない人。プレゼントや付き合いの出費は「年間でこのくらい」と枠を決めておくと、気持ちよく使えて貯まります。",
		keyword: "やさしさ",
	},
	insight: {
		catchphrase: "物事の奥を見抜く静かな観察者",
		essence:
			"あなたの芯にあるのは、じっくり考えて本質をつかむ力です。表面に流されず「なぜ？」を掘り下げ、ほかの人が見落とすことに気づける人です。",
		blend:
			"冷静な観察力と考える力が、あなたの判断に深みと確かさを足してくれます。",
		strengths: [
			"情報を整理して、筋の通った答えを出せる",
			"直感と理屈の両方で、先を読める",
		],
		shadow:
			"考えすぎて動き出すのが遅れたり、ひとりで抱えこんだりしがち。7割わかったら一度動いてみる、を合言葉に。",
		lack: "感覚で決めて、あとで迷うことがあります。大事な場面では一晩おいて考える習慣が、運を味方にしてくれます。",
		work: "調べる・分析する・企画する仕事で光ります。専門性を深めるほど、頼られる存在になります。",
		workSub: "考える時間を確保できる環境を選ぶと、実力が出やすくなります。",
		love: "最初は慎重でも、心を許した相手にはとても誠実。気持ちを察してほしいと思いがちなので、「うれしい」「さみしい」を短い言葉で伝えると、ぐっと距離が縮まります。",
		money:
			"情報を集めて納得してから使う、堅実なお金の使い方ができる人。調べた知識を少額の投資や学びに回すと、時間をかけて実を結びます。",
		keyword: "洞察",
	},
	express: {
		catchphrase: "感じたことを言葉と形にできる表現者",
		essence:
			"あなたの芯にあるのは、感じたことを外に表現する力です。言葉や作品、ふるまいで人の心を動かし、その場の空気をパッと明るく変えられる人です。",
		blend: "表現力と華やかさが、あなたの魅力を人に伝わる形にしてくれます。",
		strengths: [
			"自分の思いを、人に伝わる言葉や形にできる",
			"場を盛り上げ、人を惹きつける華がある",
		],
		shadow:
			"気分の波が表に出やすく、熱しやすく冷めやすいところも。好きなことでも「続ける仕組み」をつくると、才能が大きく育ちます。",
		lack: "思っていることを飲みこみがち。日記やメモなど、気持ちを外に出す場所をつくると気持ちが軽くなります。",
		work: "発信する・つくる・伝える仕事で輝きます。企画やデザイン、営業や広報など、人の前に立つ場面が向いています。",
		workSub: "自分の名前で何かを出す機会をつくると、評価がついてきます。",
		love: "楽しい時間をつくるのが上手で、恋愛でも主役になれる人。気持ちの浮き沈みを相手にぶつけないよう、落ちこんだときは素直に「今日は元気ない」と伝えるのがコツです。",
		money:
			"センスのいいものにお金を使うのが好きな人。楽しむための出費は大切にしつつ、「なんとなく」の買い物を減らすと、使いたいところに使えるようになります。",
		keyword: "表現",
	},
	steady: {
		catchphrase: "時間を味方にして確かなものを育てる人",
		essence:
			"あなたの芯にあるのは、コツコツ積み上げる力です。派手さより確かさを大切にし、続けることで信頼と実力を手に入れていく人です。",
		blend: "粘り強さと堅実さが、あなたの歩みを着実なものにしてくれます。",
		strengths: [
			"一度決めたことを最後までやりとげられる",
			"約束を守り、まわりから信頼される",
		],
		shadow:
			"慎重なぶん、変化にとまどったり、がんばりすぎたりしがち。ときどき「やらないこと」を決めると、心に余裕が生まれます。",
		lack: "続けることが少し苦手なところがあります。毎日5分だけの小さな習慣から始めると、思った以上の力になります。",
		work: "長く続けるほど評価される仕事で力を発揮します。専門職や管理、ものづくりなど、積み重ねが形になる分野が向いています。",
		workSub: "目の前の仕事を丁寧に続けることが、いちばんの近道になります。",
		love: "派手な駆け引きより、誠実さで愛情を育てる人。時間をかけて築いた関係はとても強いです。たまにはサプライズで気持ちを形にすると、相手の心がほどけます。",
		money:
			"お金を貯める力はピカイチ。守りが強いぶん、使うべきときに使えなくなることも。自分への投資は「必要経費」と考えると、運がさらに育ちます。",
		keyword: "継続",
	},
	free: {
		catchphrase: "変化の風に乗って世界を広げる人",
		essence:
			"あなたの芯にあるのは、変化を楽しむ力です。新しい場所や人、知らないことに飛びこみ、そこで得た経験を自分のエネルギーに変えていける人です。",
		blend:
			"好奇心とフットワークの軽さが、あなたの可能性をどんどん広げてくれます。",
		strengths: [
			"新しい環境にすぐなじみ、チャンスを見つけられる",
			"固定観念にとらわれず、自由な発想ができる",
		],
		shadow:
			"興味が移りやすく、途中で飽きてしまうことも。「これだけは続ける」というものを1つ持つと、自由さが強みとして生きます。",
		lack: "変化を前にすると身構えがち。たまにいつもと違う道やお店を選ぶだけで、運の風向きが変わります。",
		work: "動きのある仕事で輝きます。出張や異動、新規事業など、変化の多い環境ほど実力が出ます。",
		workSub: "肩書きにとらわれず、いろいろな現場を経験すると伸びます。",
		love: "一緒に新しいことを楽しめる相手と相性がいい人。束縛は苦手なので、お互いの時間を大切にできる関係が長続きします。",
		money:
			"経験にお金を使うのが好きな人。旅や学びへの出費は未来への投資になります。そのぶん、毎月決まった額を先に取り分けておくと安心です。",
		keyword: "自由",
	},
};

/** 五行ごとの補足（多いとき・少ないとき） */
const ELEMENT_TEXTS: Record<
	string,
	{
		strong: string;
		keyword: string;
		weak: string;
		color: string;
		hex: string;
		item: string;
	}
> = {
	木: {
		keyword: "成長",
		strong: "まっすぐ伸びようとする成長の気",
		weak: "新しいことを始める気",
		color: "若葉グリーン",
		hex: "#6cbf6a",
		item: "観葉植物",
	},
	火: {
		keyword: "情熱",
		strong: "情熱と華やかさの気",
		weak: "楽しむ・表に出す気",
		color: "朱色",
		hex: "#e2553f",
		item: "キャンドル",
	},
	土: {
		keyword: "安定",
		strong: "どっしりと受けとめる安定の気",
		weak: "腰を落ちつける気",
		color: "からし色",
		hex: "#d4a72c",
		item: "陶器のマグカップ",
	},
	金: {
		keyword: "意志",
		strong: "決めて形にする意志の気",
		weak: "けじめをつける気",
		color: "パールホワイト",
		hex: "#eae6df",
		item: "シルバーのアクセサリー",
	},
	水: {
		keyword: "知恵",
		strong: "しなやかに考える知恵の気",
		weak: "休む・ゆだねる気",
		color: "ネイビー",
		hex: "#2b3a73",
		item: "お気に入りの水筒",
	},
};

/** 個人年数（1〜9）ごとの年のテーマ */
const YEAR_TEXTS: Record<number, { label: string; text: string }> = {
	1: {
		label: "はじまりの年",
		text: "新しいサイクルが始まる年。気になっていたことに手をつけると、その後の数年の土台になります。",
	},
	2: {
		label: "つながりの年",
		text: "人とのご縁が深まる年。ひとりで急ぐより、誰かと組むことで物事がスムーズに進みます。",
	},
	3: {
		label: "広がりの年",
		text: "楽しいことや出会いが増える年。発信したり人前に出たりすると、思わぬチャンスにつながります。",
	},
	4: {
		label: "土台づくりの年",
		text: "地道な努力が実力になる年。生活リズムやお金の管理を整えると、後で大きく効いてきます。",
	},
	5: {
		label: "変化の年",
		text: "環境や気持ちが動きやすい年。引っ越しや転職など、思い切った変化も前向きに働きます。",
	},
	6: {
		label: "愛情と責任の年",
		text: "家族や身近な人との関係がテーマの年。大切な人のために使った時間が、あとで自分に返ってきます。",
	},
	7: {
		label: "見つめ直しの年",
		text: "立ち止まって考えるのに向いた年。学びや自分の内面と向き合う時間が、次の飛躍の準備になります。",
	},
	8: {
		label: "実りの年",
		text: "これまでの努力が形になりやすい年。仕事やお金の面で、ひとつ上のステージに上がれます。",
	},
	9: {
		label: "しめくくりの年",
		text: "ひとつのサイクルが終わる年。手放すものを整理すると、次のはじまりを身軽に迎えられます。",
	},
};

/** その年の個人年数: 生まれた月・日とその年の各桁をすべて足して 1 桁にする */
export const personalYearNumber = (
	birthdate: SimpleDate,
	year: number,
): number => {
	const digits = `${birthdate.month}${birthdate.day}${year}`;
	const total = [...digits].reduce((a, d) => a + Number(d), 0);
	return reduceNumber(total, false);
};

/** 五行で最も多い気・少ない気（同数なら木火土金水の順で先のもの） */
export const elementExtremes = (
	counts: number[],
): { strong: string; weak: string } => {
	let strong = 0;
	let weak = 0;
	counts.forEach((c, i) => {
		if (c > counts[strong]) strong = i;
		if (c < counts[weak]) weak = i;
	});
	return { strong: ELEMENTS[strong], weak: ELEMENTS[weak] };
};

const yearSentence = (
	facts: ReadingFacts,
	year: number,
	prefix: string,
): string => {
	const y = YEAR_TEXTS[personalYearNumber(facts.birthdate, year)];
	return `${prefix}（${year}年）は「${y.label}」。${y.text}`;
};

const inCaution = (facts: ReadingFacts, year: number): boolean =>
	year >= facts.caution.from && year <= facts.caution.to;

/** 静養期（静かな充電期）にあたる年への注意。同じ文をくり返さないよう 1 回だけ言う */
const cautionSentence = (facts: ReadingFacts, thisYear: number): string => {
	const now = inCaution(facts, thisYear);
	const next = inCaution(facts, thisYear + 1);
	const advice =
		"大きな勝負や無理な拡大は控えめにして、準備と見直しに使うほど、次の波にうまく乗れます。";
	if (now && next)
		return `ただしこの2年は、運気の流れとしては静かな充電期にあたります。${advice}`;
	if (now)
		return `ただし今年は、運気の流れとしては静かな充電期にあたります。${advice}来年の後半から少しずつ追い風に変わっていきます。`;
	if (next)
		return `来年は運気の流れとして静かな充電期に入るので、大きな挑戦は今年のうちに動き出しておくと安心です。`;
	if (facts.caution.from > thisYear + 1) {
		return `次に訪れる静かな充電期は${facts.caution.from}〜${facts.caution.to}年ごろ。それまでの時期は、種まきと挑戦に向いています。`;
	}
	return "";
};

export const buildReading = (facts: ReadingFacts): Reading => {
	const [first, second] = facts.themes;
	const last = facts.themes[facts.themes.length - 1];
	const a = TEXTS[first.theme];
	const b = TEXTS[second.theme];
	const lack = TEXTS[last.theme];
	const { strong, weak } = elementExtremes(facts.elementCounts);
	const ew = ELEMENT_TEXTS[weak];

	const essence = `${a.essence}そこに${b.blend}生まれ持った気の配分は${ELEMENT_TEXTS[strong].strong}が強め。迷ったときは、その勢いを信じて大丈夫です。`;

	const thisYear = facts.today.year;

	return {
		title: `${THEME_INFO[first.theme].label} × ${THEME_INFO[second.theme].label}`,
		catchphrase: a.catchphrase,
		essence,
		keywords: [a.keyword, b.keyword, ELEMENT_TEXTS[strong].keyword],
		sections: [
			{
				key: "strength",
				title: "強み",
				emoji: "💎",
				body: `いちばんの武器は「${THEME_INFO[first.theme].label}」。それを「${THEME_INFO[second.theme].label}」が支えています。`,
				points: [a.strengths[0], a.strengths[1], b.strengths[0]],
			},
			{
				key: "weakness",
				title: "気をつけたいこと",
				emoji: "🌧️",
				body: `${a.shadow}また、${lack.lack}生まれ持った気の中では${ew.weak}が少なめなので、意識して取り入れるとバランスが整います。`,
			},
			{
				key: "work",
				title: "仕事",
				emoji: "💼",
				body: `${a.work}${b.workSub}`,
			},
			{
				key: "love",
				title: "恋愛・人間関係",
				emoji: "💞",
				body: `${a.love}${second.theme === "care" || first.theme === "care" ? "" : "人付き合いでは、相手の話を最後まで聞くだけで信頼がぐっと深まります。"}`,
			},
			{
				key: "money",
				title: "お金",
				emoji: "💰",
				body: a.money,
			},
			{
				key: "flow",
				title: "今年と来年の運気",
				emoji: "🌊",
				body: `${yearSentence(facts, thisYear, "今年")}${yearSentence(facts, thisYear + 1, "来年")}${cautionSentence(facts, thisYear)}`,
			},
		],
		birthColor: facts.birthColor,
		lucky: {
			colorName: ew.color,
			colorHex: ew.hex,
			number: facts.lifePath,
			item: ew.item,
		},
	};
};
