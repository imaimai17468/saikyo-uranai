/**
 * The reading: the nine methods' results merged into one text. Nothing is
 * random, so the same input always gives the same text.
 *
 * What it is built from (`run-all.ts` gathers it):
 * - The theme scores (`themes.ts`): a theme more methods point to scores
 *   higher. The first is the core of the reading, the second what supports
 *   it, and the last the strength that is missing.
 * - The balance of the five elements among the year, month and day pillars:
 *   the element there is most of and the one there is least of.
 * - The flow of the years: numerology's personal year (the digits of the birth
 *   month and day and of the year, added down to one) and whether this year
 *   or the next falls in the six stars' quiet period (commonly called 大殺界).
 * - The birth colour, shown at the top; the lucky colour is the one that makes
 *   up the missing element.
 * The text never names a method; it says only what the methods share.
 */
import { Array, String } from "effect";
import type { SimpleDate } from "@/domain/fortune/core/date.ts";
import { pick } from "@/domain/fortune/core/pick.ts";
import { reduceNumber } from "@/domain/fortune/methods/numerology/numerology.ts";
import { THEME_LABELS } from "@/domain/fortune/themes.ts";
import type { ThemeScore } from "@/domain/fortune/themes.ts";
import type { ThemeKey } from "@/domain/fortune/types.ts";

export interface ReadingFacts {
  /** Every theme, highest score first, those no method names included. */
  readonly themes: readonly [ThemeScore, ...ThemeScore[]];
  /** The count of each element, 木火土金水. */
  readonly elementCounts: readonly number[];
  readonly birthdate: SimpleDate;
  readonly lifePath: number;
  readonly birthColor: BirthColorFact;
  /** The quiet period under way or next to come. */
  readonly caution: { readonly from: number; readonly to: number };
  readonly today: SimpleDate;
}

export interface BirthColorFact {
  readonly name: string;
  readonly hex: string;
  readonly message: string;
}

export type ReadingSectionKey =
  | "strength"
  | "weakness"
  | "work"
  | "love"
  | "money"
  | "flow";

export interface ReadingSection {
  readonly key: ReadingSectionKey;
  readonly title: string;
  readonly body: string;
  /** The points to list under the body. */
  readonly points: readonly string[];
}

export interface Reading {
  /** The heading, such as 「先頭に立つ力 × 寄りそう力」. */
  readonly title: string;
  readonly catchphrase: string;
  /** 「あなたの本質」. */
  readonly essence: string;
  readonly keywords: readonly string[];
  readonly sections: readonly ReadingSection[];
  /** Shown as a swatch near the top of the page. */
  readonly birthColor: BirthColorFact;
  readonly lucky: {
    /** The colour that makes up the missing element. */
    readonly colorName: string;
    readonly colorHex: string;
    readonly number: number;
    readonly item: string;
  };
}

interface ThemeText {
  readonly catchphrase: string;
  readonly essence: string;
  /** How the theme reads when it is second. */
  readonly blend: string;
  readonly strengths: readonly [string, string];
  readonly shadow: string;
  /** The advice where the theme is the one missing. */
  readonly lack: string;
  readonly work: string;
  readonly workSub: string;
  readonly love: string;
  readonly money: string;
  readonly keyword: string;
}

const TEXTS = {
  care: {
    blend:
      "人へのやさしさと気配りが、あなたのまわりに自然と人の輪をつくっていきます。",
    catchphrase: "そばにいるだけで場があたたまる人",
    essence:
      "あなたの芯にあるのは、人の気持ちに気づいて寄りそう力です。言葉にされない小さな変化を感じとり、まわりに安心できる居場所をつくれる人です。",
    keyword: "やさしさ",
    lack: "人に頼るのが少し苦手なところがあります。小さなお願いをしてみると、関係がもっと深まります。",
    love: "相手を大切にする、愛情深いタイプ。尽くしすぎて疲れてしまわないよう、自分の気持ちもちゃんと言葉にすると、対等で長く続く関係になります。",
    money:
      "人のためにお金を使うのが苦にならない人。プレゼントや付き合いの出費は「年間でこのくらい」と枠を決めておくと、気持ちよく使えて貯まります。",
    shadow:
      "人を優先するあまり、自分のことが後回しになりがち。「今日は自分の番」と決める日をつくると、やさしさが長続きします。",
    strengths: [
      "相手の気持ちを察して、さりげなく支えられる",
      "人と人をつなぎ、チームの空気をやわらかくする",
    ],
    work: "人を支え、育てる仕事で輝きます。調整役やサポート、教える・接客する立場で信頼を集めます。",
    workSub: "チームの潤滑油として、なくてはならない存在になれます。",
  },
  express: {
    blend: "表現力と華やかさが、あなたの魅力を人に伝わる形にしてくれます。",
    catchphrase: "感じたことを言葉と形にできる表現者",
    essence:
      "あなたの芯にあるのは、感じたことを外に表現する力です。言葉や作品、ふるまいで人の心を動かし、その場の空気をパッと明るく変えられる人です。",
    keyword: "表現",
    lack: "思っていることを飲みこみがち。日記やメモなど、気持ちを外に出す場所をつくると気持ちが軽くなります。",
    love: "楽しい時間をつくるのが上手で、恋愛でも主役になれる人。気持ちの浮き沈みを相手にぶつけないよう、落ちこんだときは素直に「今日は元気ない」と伝えるのがコツです。",
    money:
      "センスのいいものにお金を使うのが好きな人。楽しむための出費は大切にしつつ、「なんとなく」の買い物を減らすと、使いたいところに使えるようになります。",
    shadow:
      "気分の波が表に出やすく、熱しやすく冷めやすいところも。好きなことでも「続ける仕組み」をつくると、才能が大きく育ちます。",
    strengths: [
      "自分の思いを、人に伝わる言葉や形にできる",
      "場を盛り上げ、人を惹きつける華がある",
    ],
    work: "発信する・つくる・伝える仕事で輝きます。企画やデザイン、営業や広報など、人の前に立つ場面が向いています。",
    workSub: "自分の名前で何かを出す機会をつくると、評価がついてきます。",
  },
  free: {
    blend:
      "好奇心とフットワークの軽さが、あなたの可能性をどんどん広げてくれます。",
    catchphrase: "変化の風に乗って世界を広げる人",
    essence:
      "あなたの芯にあるのは、変化を楽しむ力です。新しい場所や人、知らないことに飛びこみ、そこで得た経験を自分のエネルギーに変えていける人です。",
    keyword: "自由",
    lack: "変化を前にすると身構えがち。たまにいつもと違う道やお店を選ぶだけで、運の風向きが変わります。",
    love: "一緒に新しいことを楽しめる相手と相性がいい人。束縛は苦手なので、お互いの時間を大切にできる関係が長続きします。",
    money:
      "経験にお金を使うのが好きな人。旅や学びへの出費は未来への投資になります。そのぶん、毎月決まった額を先に取り分けておくと安心です。",
    shadow:
      "興味が移りやすく、途中で飽きてしまうことも。「これだけは続ける」というものを1つ持つと、自由さが強みとして生きます。",
    strengths: [
      "新しい環境にすぐなじみ、チャンスを見つけられる",
      "固定観念にとらわれず、自由な発想ができる",
    ],
    work: "動きのある仕事で輝きます。出張や異動、新規事業など、変化の多い環境ほど実力が出ます。",
    workSub: "肩書きにとらわれず、いろいろな現場を経験すると伸びます。",
  },
  insight: {
    blend:
      "冷静な観察力と考える力が、あなたの判断に深みと確かさを足してくれます。",
    catchphrase: "物事の奥を見抜く静かな観察者",
    essence:
      "あなたの芯にあるのは、じっくり考えて本質をつかむ力です。表面に流されず「なぜ？」を掘り下げ、ほかの人が見落とすことに気づける人です。",
    keyword: "洞察",
    lack: "感覚で決めて、あとで迷うことがあります。大事な場面では一晩おいて考える習慣が、運を味方にしてくれます。",
    love: "最初は慎重でも、心を許した相手にはとても誠実。気持ちを察してほしいと思いがちなので、「うれしい」「さみしい」を短い言葉で伝えると、ぐっと距離が縮まります。",
    money:
      "情報を集めて納得してから使う、堅実なお金の使い方ができる人。調べた知識を少額の投資や学びに回すと、時間をかけて実を結びます。",
    shadow:
      "考えすぎて動き出すのが遅れたり、ひとりで抱えこんだりしがち。7割わかったら一度動いてみる、を合言葉に。",
    strengths: [
      "情報を整理して、筋の通った答えを出せる",
      "直感と理屈の両方で、先を読める",
    ],
    work: "調べる・分析する・企画する仕事で光ります。専門性を深めるほど、頼られる存在になります。",
    workSub: "考える時間を確保できる環境を選ぶと、実力が出やすくなります。",
  },
  lead: {
    blend:
      "決断の速さと行動力が、あなたの持ち味をぐっと前へ押し出してくれます。",
    catchphrase: "迷ったときほど一歩前に出る人",
    essence:
      "あなたの芯にあるのは、自分で決めて動き出す力です。まわりが様子を見ているときに、最初の一歩を踏み出せる。その背中が、気づけば人を引っぱっています。",
    keyword: "決断",
    lack: "最後のひと押しをためらいやすいところがあります。小さなことから「自分で決める」練習をすると、運の流れがよくなります。",
    love: "好きになったら自分から動く、まっすぐな人。頼られると弱い一面もあり、相手を守ろうとする姿に信頼が集まります。ときどきは相手のペースに合わせる余白を。",
    money:
      "稼ぐ力は強めですが、勢いで大きく使うことも。目標額を先に決めて「攻めのお金」と「守りのお金」を分けると、着実に増えていきます。",
    shadow:
      "勢いがあるぶん、まわりの気持ちを置いていきがち。走り出す前に「みんなはどう？」とひと声かけるだけで、味方がぐっと増えます。",
    strengths: [
      "決めるのが速く、チャンスを逃さない",
      "困難な場面ほど力が出て、人を引っぱれる",
    ],
    work: "任されるほど燃えるタイプ。新しい企画の立ち上げや、チームを率いる役割で力を発揮します。",
    workSub: "裁量のある立場に立つと、ぐっと伸びます。",
  },
  steady: {
    blend: "粘り強さと堅実さが、あなたの歩みを着実なものにしてくれます。",
    catchphrase: "時間を味方にして確かなものを育てる人",
    essence:
      "あなたの芯にあるのは、コツコツ積み上げる力です。派手さより確かさを大切にし、続けることで信頼と実力を手に入れていく人です。",
    keyword: "継続",
    lack: "続けることが少し苦手なところがあります。毎日5分だけの小さな習慣から始めると、思った以上の力になります。",
    love: "派手な駆け引きより、誠実さで愛情を育てる人。時間をかけて築いた関係はとても強いです。たまにはサプライズで気持ちを形にすると、相手の心がほどけます。",
    money:
      "お金を貯める力はピカイチ。守りが強いぶん、使うべきときに使えなくなることも。自分への投資は「必要経費」と考えると、運がさらに育ちます。",
    shadow:
      "慎重なぶん、変化にとまどったり、がんばりすぎたりしがち。ときどき「やらないこと」を決めると、心に余裕が生まれます。",
    strengths: [
      "一度決めたことを最後までやりとげられる",
      "約束を守り、まわりから信頼される",
    ],
    work: "長く続けるほど評価される仕事で力を発揮します。専門職や管理、ものづくりなど、積み重ねが形になる分野が向いています。",
    workSub: "目の前の仕事を丁寧に続けることが、いちばんの近道になります。",
  },
} satisfies Record<ThemeKey, ThemeText>;

interface ElementText {
  readonly strong: string;
  readonly keyword: string;
  readonly weak: string;
  readonly color: string;
  readonly hex: string;
  readonly item: string;
}

/** What each element adds where it is most and least present, 木火土金水. */
const ELEMENT_TEXTS: readonly [ElementText, ...ElementText[]] = [
  {
    color: "若葉グリーン",
    hex: "#6cbf6a",
    item: "観葉植物",
    keyword: "成長",
    strong: "まっすぐ伸びようとする成長の気",
    weak: "新しいことを始める気",
  },
  {
    color: "朱色",
    hex: "#e2553f",
    item: "キャンドル",
    keyword: "情熱",
    strong: "情熱と華やかさの気",
    weak: "楽しむ・表に出す気",
  },
  {
    color: "からし色",
    hex: "#d4a72c",
    item: "陶器のマグカップ",
    keyword: "安定",
    strong: "どっしりと受けとめる安定の気",
    weak: "腰を落ちつける気",
  },
  {
    color: "パールホワイト",
    hex: "#eae6df",
    item: "シルバーのアクセサリー",
    keyword: "意志",
    strong: "決めて形にする意志の気",
    weak: "けじめをつける気",
  },
  {
    color: "ネイビー",
    hex: "#2b3a73",
    item: "お気に入りの水筒",
    keyword: "知恵",
    strong: "しなやかに考える知恵の気",
    weak: "休む・ゆだねる気",
  },
];

interface YearText {
  readonly label: string;
  readonly text: string;
}

/** What each personal year from 1 to 9 is for. */
const YEAR_TEXTS: readonly [YearText, ...YearText[]] = [
  {
    label: "はじまりの年",
    text: "新しいサイクルが始まる年。気になっていたことに手をつけると、その後の数年の土台になります。",
  },
  {
    label: "つながりの年",
    text: "人とのご縁が深まる年。ひとりで急ぐより、誰かと組むことで物事がスムーズに進みます。",
  },
  {
    label: "広がりの年",
    text: "楽しいことや出会いが増える年。発信したり人前に出たりすると、思わぬチャンスにつながります。",
  },
  {
    label: "土台づくりの年",
    text: "地道な努力が実力になる年。生活リズムやお金の管理を整えると、後で大きく効いてきます。",
  },
  {
    label: "変化の年",
    text: "環境や気持ちが動きやすい年。引っ越しや転職など、思い切った変化も前向きに働きます。",
  },
  {
    label: "愛情と責任の年",
    text: "家族や身近な人との関係がテーマの年。大切な人のために使った時間が、あとで自分に返ってきます。",
  },
  {
    label: "見つめ直しの年",
    text: "立ち止まって考えるのに向いた年。学びや自分の内面と向き合う時間が、次の飛躍の準備になります。",
  },
  {
    label: "実りの年",
    text: "これまでの努力が形になりやすい年。仕事やお金の面で、ひとつ上のステージに上がれます。",
  },
  {
    label: "しめくくりの年",
    text: "ひとつのサイクルが終わる年。手放すものを整理すると、次のはじまりを身軽に迎えられます。",
  },
];

/** The personal year: the digits of the birth month and day and of `year`, added down to one. */
export const personalYearNumber = (
  birthdate: SimpleDate,
  year: number
): number =>
  reduceNumber(
    Array.reduce(
      String.split("")(`${birthdate.month}${birthdate.day}${year}`),
      0,
      (total, digit) => total + Number(digit)
    ),
    false
  );

/** The element there is most of and least of; a tie goes to the earlier in 木火土金水. */
export interface ElementExtremes {
  /** The index, in 木火土金水, of the element there is most of. */
  readonly strong: number;
  /** The index of the element there is least of. */
  readonly weak: number;
}

export const elementExtremes = (counts: readonly number[]): ElementExtremes => {
  const most = Math.max(...counts);
  const least = Math.min(...counts);
  return {
    strong: counts.indexOf(most),
    weak: counts.indexOf(least),
  };
};

const yearSentence = (
  facts: ReadingFacts,
  year: number,
  prefix: string
): string => {
  const text = pick(YEAR_TEXTS, personalYearNumber(facts.birthdate, year) - 1);
  return `${prefix}（${year}年）は「${text.label}」。${text.text}`;
};

const inCaution = (facts: ReadingFacts, year: number): boolean =>
  year >= facts.caution.from && year <= facts.caution.to;

/** The note on the quiet years, said once however many of the two years it covers. */
const cautionSentence = (facts: ReadingFacts, thisYear: number): string => {
  const now = inCaution(facts, thisYear);
  const next = inCaution(facts, thisYear + 1);
  const advice =
    "大きな勝負や無理な拡大は控えめにして、準備と見直しに使うほど、次の波にうまく乗れます。";
  if (now && next) {
    return `ただしこの2年は、運気の流れとしては静かな充電期にあたります。${advice}`;
  }
  if (now) {
    return `ただし今年は、運気の流れとしては静かな充電期にあたります。${advice}来年の後半から少しずつ追い風に変わっていきます。`;
  }
  if (next) {
    return `来年は運気の流れとして静かな充電期に入るので、大きな挑戦は今年のうちに動き出しておくと安心です。`;
  }
  if (facts.caution.from > thisYear + 1) {
    return `次に訪れる静かな充電期は${facts.caution.from}〜${facts.caution.to}年ごろ。それまでの時期は、種まきと挑戦に向いています。`;
  }
  return "";
};

/** The line the love section ends on where neither leading theme is caring. */
const LISTENING_NOTE =
  "人付き合いでは、相手の話を最後まで聞くだけで信頼がぐっと深まります。";

const listeningNoteFor = (first: ThemeKey, second: ThemeKey): string => {
  if (first === "care" || second === "care") {
    return "";
  }
  return LISTENING_NOTE;
};

export const buildReading = (facts: ReadingFacts): Reading => {
  const first = facts.themes[0].theme;
  const second = pick(facts.themes, 1).theme;
  const last = Array.lastNonEmpty(facts.themes).theme;
  const primary = TEXTS[first];
  const secondary = TEXTS[second];
  const { strong, weak } = elementExtremes(facts.elementCounts);
  const strongText = pick(ELEMENT_TEXTS, strong);
  const weakText = pick(ELEMENT_TEXTS, weak);
  const thisYear = facts.today.year;

  return {
    birthColor: facts.birthColor,
    catchphrase: primary.catchphrase,
    essence: `${primary.essence}そこに${secondary.blend}生まれ持った気の配分は${strongText.strong}が強め。迷ったときは、その勢いを信じて大丈夫です。`,
    keywords: [primary.keyword, secondary.keyword, strongText.keyword],
    lucky: {
      colorHex: weakText.hex,
      colorName: weakText.color,
      item: weakText.item,
      number: facts.lifePath,
    },
    sections: [
      {
        body: `いちばんの武器は「${THEME_LABELS[first]}」。それを「${THEME_LABELS[second]}」が支えています。`,
        key: "strength",
        points: [
          primary.strengths[0],
          primary.strengths[1],
          secondary.strengths[0],
        ],
        title: "強み",
      },
      {
        body: `${primary.shadow}また、${TEXTS[last].lack}生まれ持った気の中では${weakText.weak}が少なめなので、意識して取り入れるとバランスが整います。`,
        key: "weakness",
        points: [],
        title: "気をつけたいこと",
      },
      {
        body: `${primary.work}${secondary.workSub}`,
        key: "work",
        points: [],
        title: "仕事",
      },
      {
        body: `${primary.love}${listeningNoteFor(first, second)}`,
        key: "love",
        points: [],
        title: "恋愛・人間関係",
      },
      {
        body: primary.money,
        key: "money",
        points: [],
        title: "お金",
      },
      {
        body: `${yearSentence(facts, thisYear, "今年")}${yearSentence(facts, thisYear + 1, "来年")}${cautionSentence(facts, thisYear)}`,
        key: "flow",
        points: [],
        title: "今年と来年の運気",
      },
    ],
    title: `${THEME_LABELS[first]} × ${THEME_LABELS[second]}`,
  };
};
