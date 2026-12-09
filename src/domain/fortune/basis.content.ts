/**
 * What each method's result is called, for the list of what a reading was
 * built from. The reading's own text never names these.
 */

/** From Aries to Pisces. */
export const SIGN_NAMES: readonly [string, ...string[]] = [
  "牡羊座",
  "牡牛座",
  "双子座",
  "蟹座",
  "獅子座",
  "乙女座",
  "天秤座",
  "蠍座",
  "射手座",
  "山羊座",
  "水瓶座",
  "魚座",
];

/** The 27 mansions from 角, without 牛. */
export const SHUKU_NAMES: readonly [string, ...string[]] = [
  "角宿",
  "亢宿",
  "氐宿",
  "房宿",
  "心宿",
  "尾宿",
  "箕宿",
  "斗宿",
  "女宿",
  "虚宿",
  "危宿",
  "室宿",
  "壁宿",
  "奎宿",
  "婁宿",
  "胃宿",
  "昴宿",
  "畢宿",
  "觜宿",
  "参宿",
  "井宿",
  "鬼宿",
  "柳宿",
  "星宿",
  "張宿",
  "翼宿",
  "軫宿",
];

/** The solar seals from 赤い竜. */
export const SEAL_NAMES: readonly [string, ...string[]] = [
  "赤い竜",
  "白い風",
  "青い夜",
  "黄色い種",
  "赤い蛇",
  "白い世界の橋渡し",
  "青い手",
  "黄色い星",
  "赤い月",
  "白い犬",
  "青い猿",
  "黄色い人",
  "赤い空歩く人",
  "白い魔法使い",
  "青い鷲",
  "黄色い戦士",
  "赤い地球",
  "白い鏡",
  "青い嵐",
  "黄色い太陽",
];

/** The nine stars from 一白水星. */
export const STAR_NAMES: readonly [string, ...string[]] = [
  "一白水星",
  "二黒土星",
  "三碧木星",
  "四緑木星",
  "五黄土星",
  "六白金星",
  "七赤金星",
  "八白土星",
  "九紫火星",
];

/** The Ten Gods from 比肩. */
export const TSUHEN_NAMES: readonly [string, ...string[]] = [
  "比肩",
  "劫財",
  "食神",
  "傷官",
  "偏財",
  "正財",
  "偏官",
  "正官",
  "偏印",
  "印綬",
];

/** The ten stems from 甲. */
export const STEM_NAMES: readonly [string, ...string[]] = [
  "甲",
  "乙",
  "丙",
  "丁",
  "戊",
  "己",
  "庚",
  "辛",
  "壬",
  "癸",
];

/** 木火土金水. */
export const ELEMENT_NAMES: readonly [string, ...string[]] = [
  "木",
  "火",
  "土",
  "金",
  "水",
];

/** What each method is called in the list. */
export const METHOD_NAMES = {
  birthColor: "誕生日カラー",
  kyusei: "九星気学",
  maya: "マヤ暦",
  numerology: "数秘術",
  quiet: "運気の周期",
  seimei: "姓名判断",
  shichu: "四柱推命",
  sukuyo: "宿曜占星術",
  themes: "テーマの集計",
  western: "西洋占星術",
};

/** What the name reading shows where a character of the name has no count. */
export const NO_FRAMES = "画数の分からない字があり判定なし";
