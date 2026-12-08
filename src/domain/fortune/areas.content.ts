/**
 * The copy the life areas take from the leading theme and from the elements:
 * what to watch for in love, relations and money, and the advice the weakest
 * element calls for in each area.
 */
import type { ThemeKey } from "@/domain/fortune/types.ts";

export interface ThemeAreaText {
  readonly loveCaution: string;
  readonly relationsCaution: string;
  /** How money grows best for the theme. */
  readonly moneyFit: string;
}

export const THEME_AREA_TEXTS = {
  care: {
    loveCaution:
      "相手に合わせすぎて、自分の希望を言えなくなることがあります。デートの行き先を自分で決める日をつくると、関係の釣り合いが保てます。",
    moneyFit:
      "家計簿や共通の口座など、身近な人と目的を共有して貯める方法が向いています。",
    relationsCaution:
      "人の頼みを優先するうちに、自分の時間がなくなりがちです。会う人の数より、会ったあとの自分の元気を基準にしましょう。",
  },
  express: {
    loveCaution:
      "盛り上がった勢いで関係を進めると、あとで温度差に気づくことがあります。大事な返事は一晩おいてからにしましょう。",
    moneyFit:
      "好きなことや得意なことを小さな副収入につなげる方法が向いています。",
    relationsCaution:
      "話が盛り上がると、その場にいない人の話題に流れがちです。誰かの話をするときは、本人の前でも言えることだけにしましょう。",
  },
  free: {
    loveCaution:
      "束縛を避けたい気持ちが、相手には冷たさに見えることがあります。会えない日も一言連絡を入れるだけで、安心感がまるで変わります。",
    moneyFit:
      "自動で積み立てる仕組みをつくり、残りを経験に使う方法が向いています。",
    relationsCaution:
      "連絡がまめでないため、疎遠になる縁が出やすくなります。季節の変わり目に近況を送る相手を、何人か決めておきましょう。",
  },
  insight: {
    loveCaution:
      "相手の気持ちを分析しすぎて、素直な一言が遅れることがあります。考えるより先に「会えてうれしい」と伝えてみてください。",
    moneyFit:
      "よく調べたうえで、長期の積み立てや分散した資産づくりを続ける方法が向いています。",
    relationsCaution:
      "黙って考えている時間が、不機嫌に見られることがあります。考えごとをしているときは、そう一言添えると誤解がなくなります。",
  },
  lead: {
    loveCaution:
      "主導権を握りたい気持ちが強く出ると、相手が意見を言いにくくなります。決める前に「どう思う？」と聞く一手間を忘れずに。",
    moneyFit:
      "目標額と期限を決め、達成を目指して計画的に増やす方法が向いています。",
    relationsCaution:
      "正しいと思うと、相手の話を途中で遮ってしまうことがあります。最後まで聞いてから話すと、言葉の重みが増します。",
  },
  steady: {
    loveCaution:
      "慎重さから、気持ちを伝えるタイミングを逃しがちです。迷ったら、相手が喜ぶ小さな行動から始めてみましょう。",
    moneyFit:
      "毎月決まった額を先に取り分け、時間を味方につけて育てる方法が向いています。",
    relationsCaution:
      "新しい輪に入るのに時間がかかり、誘いを断り続けてしまうことがあります。三回に一回は顔を出すと決めておきましょう。",
  },
} satisfies Record<ThemeKey, ThemeAreaText>;

export interface ElementAdviceText {
  readonly work: string;
  readonly love: string;
  readonly relations: string;
  readonly money: string;
  /** The everyday care that suits the element where it is strong. */
  readonly healthFit: string;
  /** What to watch for where the element is weak. */
  readonly healthCaution: string;
}

/** By element, 木火土金水: advice where it is weakest, and care where it is strongest. */
export const ELEMENT_ADVICE_TEXTS: readonly [
  ElementAdviceText,
  ...ElementAdviceText[],
] = [
  {
    healthCaution:
      "新しいことを始める気が少ないぶん、生活がマンネリになると気力が落ちやすくなります。",
    healthFit: "朝のうちに外の空気を吸い、体を伸ばす習慣が向いています。",
    love: "新しい出会いの場に、月に一度は足を運んでみてください。",
    money:
      "使わないまま眠っているお金を、学びや道具に少しずつ回してみましょう。",
    relations:
      "知り合いの紹介や新しい集まりに、ためらわず顔を出してみてください。",
    work: "毎年ひとつ、新しい技能や分野に手を伸ばすと、仕事の幅が広がります。",
  },
  {
    healthCaution:
      "楽しむ気が少ないぶん、知らないうちに気持ちが沈んでいることがあります。",
    healthFit:
      "好きな音楽をかける、人と笑うなど、気持ちを温める時間が向いています。",
    love: "気持ちを言葉や表情に出すことを、少しだけ意識してみてください。",
    money:
      "楽しみのためのお金を月に一定額だけ確保しておくと、気持ちよく続けられます。",
    relations: "集まりでは、自分から一つ話題を出してみると場がほぐれます。",
    work: "成果を人に見せる機会を増やすと、評価が正当についてきます。",
  },
  {
    healthCaution:
      "腰を落ちつける気が少ないぶん、食事や睡眠のリズムが乱れやすくなります。",
    healthFit:
      "食事の時間を一定にし、温かいものをよく噛んで食べる習慣が向いています。",
    love: "会う頻度や連絡の間隔など、二人の決まりごとを一緒につくってみてください。",
    money: "固定費を見直して、毎月の出費の土台を安定させましょう。",
    relations:
      "長く付き合いたい人とは、定期的に会う約束を先に決めておきましょう。",
    work: "一つの職場や分野に腰を据える期間をつくると、信頼が積み上がります。",
  },
  {
    healthCaution:
      "けじめをつける気が少ないぶん、だらだらと夜更かしが続きやすくなります。",
    healthFit: "部屋を整え、深い呼吸で一日の区切りをつける習慣が向いています。",
    love: "曖昧な関係は早めに言葉で確かめると、心が軽くなります。",
    money: "使途ごとに口座や財布を分けて、お金にけじめをつけましょう。",
    relations:
      "気の進まない誘いは、理由を添えてはっきり断る練習をしてみてください。",
    work: "締め切りを自分で前倒しに設定すると、仕事の質が一段上がります。",
  },
  {
    healthCaution:
      "休む・ゆだねる気が少ないぶん、疲れているのに休めない状態に陥りやすくなります。",
    healthFit: "こまめな水分補給と、眠る前に画面から離れる時間が向いています。",
    love: "相手に甘えたり、任せたりする時間を意識してつくってみてください。",
    money:
      "すぐに使わないお金は長期の積み立てに回し、増えるのを待つ余裕を持ちましょう。",
    relations: "困ったときに頼れる人を、二人か三人思い浮かべておきましょう。",
    work: "仕事を人に任せる練習をすると、自分にしかできないことに集中できます。",
  },
];
