/**
 * 1 回の入力から全占術をまとめて計算し、総合まとめを作る
 */

import type { SimpleDate } from "@/lib/fortune/core/date";
import { kanaToRomaji } from "@/lib/fortune/core/romaji";
import { birthColorMethod } from "@/lib/fortune/methods/birthColor/birthColor";
import { animalMethod } from "@/lib/fortune/methods/imaimai/animal";
import { chara3Method } from "@/lib/fortune/methods/imaimai/chara3";
import { kyuseiMethod } from "@/lib/fortune/methods/kyusei/kyusei";
import { mayaMethod } from "@/lib/fortune/methods/maya/maya";
import { numerologyMethod } from "@/lib/fortune/methods/numerology/numerology";
import { rokuseiMethod } from "@/lib/fortune/methods/rokusei/rokusei";
import { seimeiMethod } from "@/lib/fortune/methods/seimei/seimei";
import type { StrokeOverrides } from "@/lib/fortune/methods/seimei/strokes";
import { shichuMethod } from "@/lib/fortune/methods/shichu/shichu";
import { sukuyoMethod } from "@/lib/fortune/methods/sukuyo/sukuyo";
import { westernMethod } from "@/lib/fortune/methods/western/western";
import { buildSummary, type Summary } from "@/lib/fortune/summary";
import type { MethodResult } from "@/lib/fortune/types";

export type FortuneInput = {
	sei: string;
	mei: string;
	birthdate: SimpleDate;
	/** ふりがな（かな or ローマ字、任意） */
	seiKana?: string;
	meiKana?: string;
	strokeOverrides?: StrokeOverrides;
	/** 「今日」（静養期の計算用。テストで固定できるように外から渡す） */
	today: SimpleDate;
};

export type FortuneReport = {
	sei: string;
	mei: string;
	birthdate: SimpleDate;
	romaji: string | null;
	summary: Summary;
	methods: MethodResult[];
};

/** 姓・名のふりがなからローマ字（「SEI MEI」）を作る。どちらかが不正なら null */
export const toFullRomaji = (
	seiKana?: string,
	meiKana?: string,
): string | null => {
	if (!seiKana || !meiKana) return null;
	const s = kanaToRomaji(seiKana);
	const m = kanaToRomaji(meiKana);
	return s && m ? `${s} ${m}` : null;
};

export const runAllFortunes = (input: FortuneInput): FortuneReport => {
	const date = input.birthdate;
	const romaji = toFullRomaji(input.seiKana, input.meiKana);
	const methods: MethodResult[] = [
		seimeiMethod({
			sei: input.sei,
			mei: input.mei,
			overrides: input.strokeOverrides,
		}),
		numerologyMethod({ date, romaji }),
		westernMethod(date),
		sukuyoMethod(date),
		kyuseiMethod(date),
		mayaMethod(date),
		shichuMethod(date),
		rokuseiMethod(date, input.today),
		birthColorMethod(date),
		chara3Method(date),
		animalMethod(date),
	];
	return {
		sei: input.sei,
		mei: input.mei,
		birthdate: date,
		romaji,
		summary: buildSummary(methods),
		methods,
	};
};
