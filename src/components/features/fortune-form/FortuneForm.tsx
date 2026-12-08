"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { useForm, useWatch } from "react-hook-form";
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
	strokes: Record<string, string>,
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
	const router = useRouter();

	const form = useForm<FortuneFormValues>({
		resolver: zodResolver(fortuneFormSchema),
		defaultValues: {
			sei: "",
			mei: "",
			birthdate: "",
			seiKana: "",
			meiKana: "",
			strokes: {},
		},
	});

	const [sei, mei] = useWatch({ control: form.control, name: ["sei", "mei"] });
	const unknownChars = findUnknownChars(`${sei}${mei}`);

	const onSubmit = (data: FortuneFormValues) => {
		const overrides = toOverrides(data.strokes, unknownChars);
		const missing = unknownChars.filter((ch) => overrides[ch] === undefined);
		if (missing.length > 0) {
			form.setError("sei", {
				message: `「${missing.join("・")}」の画数を入力してください`,
			});
			return;
		}
		const params = new URLSearchParams({
			sei: data.sei.trim(),
			mei: data.mei.trim(),
			birthdate: data.birthdate,
		});
		if (data.seiKana && data.meiKana) {
			params.set("seiKana", data.seiKana.trim());
			params.set("meiKana", data.meiKana.trim());
		}
		if (Object.keys(overrides).length > 0) {
			params.set("strokes", serializeStrokeOverrides(overrides));
		}
		router.push(`/result?${params.toString()}`);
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
								onSubmit={form.handleSubmit(onSubmit)}
								className="space-y-6"
								noValidate
							>
								<FortuneFormFields form={form} unknownChars={unknownChars} />
								<Button
									type="submit"
									size="lg"
									className="h-14 w-full cursor-pointer bg-purple-600 font-semibold text-lg text-white shadow-lg shadow-purple-500/50 ring-2 ring-purple-400/50 ring-offset-2 ring-offset-slate-900 transition-all duration-300 hover:bg-purple-500 hover:shadow-purple-400/60 hover:shadow-xl active:scale-[0.98]"
								>
									まとめて占う
								</Button>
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
