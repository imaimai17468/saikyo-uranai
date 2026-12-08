"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useRef, useState } from "react";
import { type FieldErrors, useForm, useWatch } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { Form } from "@/components/ui/form";
import { fortuneFormSchema } from "@/entities/fortune/fortuneSchema";
import type { FortuneFormValues } from "@/entities/fortune/fortuneTypes";
import {
	findUnknownChars,
	type StrokeOverrides,
	serializeStrokeOverrides,
} from "@/lib/fortune/methods/seimei/strokes";
import { FortuneFormFields } from "./FortuneFormFields";

/** 入力された画数のうち、正しい数値だけを取り出す */
const toOverrides = (
	strokes: Record<string, string | undefined>,
	chars: string[],
): StrokeOverrides => {
	const result: StrokeOverrides = {};
	for (const ch of chars) {
		const n = Number(strokes[ch]);
		if (Number.isInteger(n) && n > 0 && n < 80) result[ch] = n;
	}
	return result;
};

/**
 * 占いフォーム
 * 姓・名・生年月日を入力して結果ページへ遷移する
 */
export const FortuneForm = () => {
	const formRef = useRef<HTMLFormElement>(null);
	const strokesRef = useRef<HTMLInputElement>(null);

	const form = useForm<FortuneFormValues>({
		resolver: zodResolver(fortuneFormSchema),
		defaultValues: {
			sei: "",
			mei: "",
			birthdate: "",
			strokes: {},
		},
	});

	const [sei, mei, birthdate] = useWatch({
		control: form.control,
		name: ["sei", "mei", "birthdate"],
	});
	const liveUnknownChars = findUnknownChars(`${sei}${mei}`);
	// IME で変換している間は「いm」のような途中の文字が入るので、辞書にない字の判定を止めておく。
	// 変換が始まった時点の結果を表示し続け、確定したら最新の文字で判定し直す。
	const [frozenUnknownChars, setFrozenUnknownChars] = useState<string[] | null>(
		null,
	);
	const unknownChars = frozenUnknownChars ?? liveUnknownChars;
	const [formError, setFormError] = useState<string | null>(null);

	const onSubmit = (data: FortuneFormValues) => {
		setFormError(null);
		const overrides = toOverrides(data.strokes, unknownChars);
		const missing = unknownChars.filter((ch) => overrides[ch] === undefined);
		if (missing.length > 0) {
			form.setError("sei", {
				message: `「${missing.join("・")}」の画数を入力してください`,
			});
			return;
		}
		// 結果ページへの移動はクライアントの画面遷移（router.push）に頼らず、
		// ブラウザ標準のフォーム送信（GET /result）で行う。遷移の途中で何かが失敗しても、ふつうのページ移動で結果が出る。
		if (strokesRef.current) {
			strokesRef.current.value = serializeStrokeOverrides(overrides);
			strokesRef.current.disabled = Object.keys(overrides).length === 0;
		}
		formRef.current?.submit();
	};

	/** 検証に落ちたとき。各欄の下に出ないエラーでも、何も起きないように見えないよう必ず知らせる */
	const onInvalid = (errors: FieldErrors<FortuneFormValues>) => {
		const visible = ["sei", "mei", "birthdate"] as const;
		if (visible.some((key) => errors[key])) {
			setFormError(null);
			return;
		}
		setFormError("入力内容を確認できませんでした。もう一度お試しください。");
	};

	return (
		<div className="relative flex min-h-dvh w-full items-center justify-center overflow-hidden py-10">
			{/* グラデーションオーバーレイ */}
			<div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-purple-600/20 via-transparent to-transparent" />

			<div className="relative z-10 w-full max-w-lg space-y-10 px-4">
				<div className="space-y-4 text-center">
					<p className="text-purple-300/80 text-sm tracking-[0.3em]">
						IMAIMAI SAIKYO URANAI
					</p>
					<h1 className="font-bold text-4xl tracking-tight sm:text-5xl md:text-6xl">
						<span className="bg-gradient-to-r from-purple-200 via-pink-200 to-purple-200 bg-clip-text text-transparent">
							<span className="inline-block">いまいまい</span>
							<span className="inline-block">最強占い</span>
						</span>
					</h1>
					<p className="mx-auto max-w-md text-base text-purple-200/80 leading-relaxed md:text-lg">
						姓名と生年月日だけで、
						<br />
						9つの占いをまとめて鑑定します
					</p>
				</div>

				<div className="relative">
					<div className="pointer-events-none absolute inset-0 rounded-2xl bg-gradient-to-br from-purple-500/10 via-transparent to-blue-500/10" />
					<div className="relative z-10 rounded-2xl bg-slate-900/60 p-6 shadow-2xl ring-1 ring-white/10 backdrop-blur-xl md:p-10">
						<Form {...form}>
							<form
								ref={formRef}
								action="/result"
								method="get"
								onSubmit={form.handleSubmit(onSubmit, onInvalid)}
								onCompositionStart={() =>
									setFrozenUnknownChars(liveUnknownChars)
								}
								onCompositionEnd={() => setFrozenUnknownChars(null)}
								className="space-y-6"
								noValidate
							>
								<FortuneFormFields form={form} unknownChars={unknownChars} />
								{/* 送信用の値（姓・名は各入力欄の name で送る） */}
								<input type="hidden" name="birthdate" value={birthdate} />
								<input ref={strokesRef} type="hidden" name="strokes" disabled />
								<Button
									type="submit"
									size="lg"
									className="h-14 w-full cursor-pointer bg-purple-600 font-semibold text-lg text-white shadow-lg shadow-purple-500/50 ring-2 ring-purple-400/50 ring-offset-2 ring-offset-slate-900 transition-all duration-300 hover:bg-purple-500 hover:shadow-purple-400/60 hover:shadow-xl active:scale-[0.98]"
								>
									まとめて占う
								</Button>
								{formError && (
									<p role="alert" className="text-center text-red-300 text-sm">
										{formError}
									</p>
								)}
								<p className="text-center text-purple-300/50 text-xs leading-relaxed">
									性別・生まれた時刻・出生地は使いません。
									<br />
									入力内容はサーバーに保存されません。
								</p>
							</form>
						</Form>
					</div>
				</div>
			</div>
		</div>
	);
};
