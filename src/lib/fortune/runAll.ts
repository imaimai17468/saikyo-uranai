/**
 * 1 回の入力から鑑定を作る
 */

import type { SimpleDate } from "@/lib/fortune/core/date";
import {
	birthColorMethod,
	birthColorOf,
} from "@/lib/fortune/methods/birthColor/birthColor";
import { kyuseiMethod } from "@/lib/fortune/methods/kyusei/kyusei";
import { mayaMethod } from "@/lib/fortune/methods/maya/maya";
import {
	lifePathNumber,
	numerologyMethod,
} from "@/lib/fortune/methods/numerology/numerology";
import {
	calcRokusei,
	nextCautionPeriod,
	rokuseiMethod,
} from "@/lib/fortune/methods/rokusei/rokusei";
import { seimeiMethod } from "@/lib/fortune/methods/seimei/seimei";
import type { StrokeOverrides } from "@/lib/fortune/methods/seimei/strokes";
import { calcShichu, shichuMethod } from "@/lib/fortune/methods/shichu/shichu";
import { sukuyoMethod } from "@/lib/fortune/methods/sukuyo/sukuyo";
import { westernMethod } from "@/lib/fortune/methods/western/western";
import { buildReading, type Reading } from "@/lib/fortune/reading";
import { scoreThemes } from "@/lib/fortune/summary";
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
	/** 9 つの占いを統合した鑑定（結果ページの主役） */
	reading: Reading;
	/** 鑑定の材料になった各占術の結果（画面には出さない） */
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
		reading: buildReading({
			themes: scoreThemes(methods),
			elementCounts: calcShichu(date).elementCounts,
			birthdate: date,
			lifePath: lifePathNumber(date),
			birthColor: (({ name, hex, message }) => ({ name, hex, message }))(
				birthColorOf(date),
			),
			caution: nextCautionPeriod(calcRokusei(date), input.today.year),
			today: input.today,
		}),
		methods,
	};
};
