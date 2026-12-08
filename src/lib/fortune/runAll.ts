/**
 * 1 回の入力から全占術をまとめて計算し、総合まとめを作る
 */

import type { SimpleDate } from "@/lib/fortune/core/date";
import { birthColorMethod } from "@/lib/fortune/methods/birthColor/birthColor";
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
	strokeOverrides?: StrokeOverrides;
	/** 「今日」（静養期の計算用。テストで固定できるように外から渡す） */
	today: SimpleDate;
};

export type FortuneReport = {
	sei: string;
	mei: string;
	birthdate: SimpleDate;
	summary: Summary;
	methods: MethodResult[];
};

export const runAllFortunes = (input: FortuneInput): FortuneReport => {
	const date = input.birthdate;
	const methods: MethodResult[] = [
		seimeiMethod({
			sei: input.sei,
			mei: input.mei,
			overrides: input.strokeOverrides,
		}),
		numerologyMethod(date),
		westernMethod(date),
		sukuyoMethod(date),
		kyuseiMethod(date),
		mayaMethod(date),
		shichuMethod(date),
		rokuseiMethod(date, input.today),
		birthColorMethod(date),
	];
	return {
		sei: input.sei,
		mei: input.mei,
		birthdate: date,
		summary: buildSummary(methods),
		methods,
	};
};
