import type { SimpleDate } from "@/domain/fortune/core/date.ts";
/**
 * The birth year's and day's pairs, and the birth colour, which is this app's
 * own.
 *
 * - The year's pair counts from 1 January, as New Year cards do; the year
 *   pillar of the Four Pillars starts at 立春, so January and early February
 *   births can differ.
 * - The birth colour takes its family from the month (twelve families) and
 *   its depth from the day (1–10 pale, 11–20 clear, 21 on deep): 36 colours of
 *   this app's own, using no other service's table or wording.
 */
import { pick } from "@/domain/fortune/core/pick.ts";
import type { MethodResult, ThemeKey } from "@/domain/fortune/types.ts";

interface Tone {
  readonly name: string;
  readonly hex: string;
}

interface ColorFamily {
  readonly family: string;
  readonly trait: string;
  readonly theme: ThemeKey;
  /** The pale, clear and deep colour. */
  readonly tones: readonly [Tone, Tone, Tone];
}

const FAMILIES: readonly [ColorFamily, ...ColorFamily[]] = [
  {
    family: "雪の白藍",
    theme: "free",
    tones: [
      { hex: "#cfe3f2", name: "朝霜ブルー" },
      { hex: "#5fb4e0", name: "澄空シアン" },
      { hex: "#2b4a8b", name: "夜明け前の藍" },
    ],
    trait: "まっさらな気持ちで新しいことを始められる人",
  },
  {
    family: "梅のローズ",
    theme: "care",
    tones: [
      { hex: "#f6d0dc", name: "ほころびピンク" },
      { hex: "#e0668d", name: "紅梅ローズ" },
      { hex: "#8e2c50", name: "深梅ワイン" },
    ],
    trait: "やさしさの中に芯の強さを秘めた人",
  },
  {
    family: "若草グリーン",
    theme: "free",
    tones: [
      { hex: "#d6f0d2", name: "芽吹きミント" },
      { hex: "#72c06b", name: "若葉グリーン" },
      { hex: "#2f6b3a", name: "森の深緑" },
    ],
    trait: "まわりを元気にする伸びやかな人",
  },
  {
    family: "花明かりラベンダー",
    theme: "insight",
    tones: [
      { hex: "#e5dcf5", name: "霞ラベンダー" },
      { hex: "#9b7fd4", name: "すみれ色" },
      { hex: "#55388f", name: "宵のバイオレット" },
    ],
    trait: "想像力ゆたかで夢を描くのが得意な人",
  },
  {
    family: "新緑ライム",
    theme: "free",
    tones: [
      { hex: "#eef6c8", name: "そよ風ライム" },
      { hex: "#c3dc4f", name: "レモンライム" },
      { hex: "#6f7f23", name: "オリーブ" },
    ],
    trait: "好奇心のままに軽やかに動ける人",
  },
  {
    family: "紫陽花ブルー",
    theme: "care",
    tones: [
      { hex: "#d8e4f7", name: "雨上がりのブルー" },
      { hex: "#6f8fdc", name: "紫陽花ブルー" },
      { hex: "#2f3f8f", name: "群青の雨" },
    ],
    trait: "空気を読み、場をととのえるのが上手な人",
  },
  {
    family: "ひまわりイエロー",
    theme: "express",
    tones: [
      { hex: "#fdf1c4", name: "陽だまりクリーム" },
      { hex: "#f6c933", name: "ひまわりイエロー" },
      { hex: "#b98a12", name: "夏の黄金" },
    ],
    trait: "笑顔でみんなを照らすムードメーカー",
  },
  {
    family: "夕焼けオレンジ",
    theme: "lead",
    tones: [
      { hex: "#fde0c5", name: "アプリコット" },
      { hex: "#f28a3a", name: "夕焼けオレンジ" },
      { hex: "#a3471c", name: "焼き煉瓦" },
    ],
    trait: "情熱を行動に変えられるエネルギッシュな人",
  },
  {
    family: "月見のゴールド",
    theme: "steady",
    tones: [
      { hex: "#f2e8d0", name: "月光ベージュ" },
      { hex: "#d2ae5c", name: "すすきゴールド" },
      { hex: "#8a6420", name: "琥珀" },
    ],
    trait: "落ち着いた品のよさで信頼される人",
  },
  {
    family: "紅葉レッド",
    theme: "lead",
    tones: [
      { hex: "#f7d3cc", name: "もみじピンク" },
      { hex: "#d9473a", name: "紅葉レッド" },
      { hex: "#8b1f22", name: "深紅" },
    ],
    trait: "ここぞという場面で力を出せる勝負強い人",
  },
  {
    family: "木枯らしブラウン",
    theme: "steady",
    tones: [
      { hex: "#ecdccb", name: "ミルクティー" },
      { hex: "#a9774c", name: "くるみブラウン" },
      { hex: "#5c3a22", name: "こげ茶" },
    ],
    trait: "あたたかく、どっしりと人を支える人",
  },
  {
    family: "星降るネイビー",
    theme: "insight",
    tones: [
      { hex: "#d9dcef", name: "冬の星明かり" },
      { hex: "#4a5aa8", name: "ミッドナイトブルー" },
      { hex: "#1f2757", name: "星夜のネイビー" },
    ],
    trait: "静かな情熱と深い思考をもつ人",
  },
];

/** The birth colour, and the family it comes from. */
export interface BirthColor {
  readonly family: ColorFamily;
  readonly name: string;
  readonly hex: string;
  /** A line to set beside the swatch. */
  readonly message: string;
}

const toneIndexOf = (day: number): number =>
  Number(day > 10) + Number(day > 20);

export const birthColorOf = ({ month, day }: SimpleDate): BirthColor => {
  const family = pick(FAMILIES, month - 1);
  const tone = pick(family.tones, toneIndexOf(day));
  return {
    family,
    hex: tone.hex,
    message: `${family.trait}の色。`,
    name: tone.name,
  };
};

export const birthColorMethod = (date: SimpleDate): MethodResult => {
  const color = birthColorOf(date);
  return {
    headline: color.name,
    id: "birthColor",
    themes: [color.family.theme],
  };
};
