"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { Form } from "@/components/ui/form";
import { fortuneFormSchema } from "@/entities/fortune/fortuneSchema";
import type { FortuneFormValues } from "@/entities/fortune/fortuneTypes";
import { FortuneFormFields } from "./FortuneFormFields";

/**
 * 占いフォームコンポーネント
 * 名前と生年月日を入力して占い結果ページに遷移する
 */
export const FortuneForm = () => {
	const router = useRouter();

	const form = useForm<FortuneFormValues>({
		resolver: zodResolver(fortuneFormSchema),
		defaultValues: {
			name: "",
			birthYear: "",
			birthMonth: "",
			birthDay: "",
		},
	});

	const onSubmit = (data: FortuneFormValues) => {
		// 生年月日を結合
		const birthdate = `${data.birthYear}-${data.birthMonth.padStart(2, "0")}-${data.birthDay.padStart(2, "0")}`;

		// 結果ページへ遷移
		const params = new URLSearchParams({
			name: data.name,
			birthdate: birthdate,
		});
		router.push(`/result?${params.toString()}`);
	};

	return (
		<div className="relative flex min-h-[70vh] items-center justify-center overflow-hidden bg-gradient-to-br from-purple-950 via-slate-900 to-indigo-950">
			{/* グラデーションオーバーレイ */}
			<div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-purple-600/20 via-transparent to-transparent" />

			{/* 星のような装飾ドット */}
			<div className="absolute inset-0 opacity-30">
				<div className="absolute top-20 left-20 h-1 w-1 animate-pulse rounded-full bg-purple-300 blur-sm" />
				<div className="absolute top-40 right-40 h-1.5 w-1.5 animate-pulse rounded-full bg-blue-300 blur-sm delay-700" />
				<div className="absolute bottom-32 left-1/4 h-1 w-1 animate-pulse rounded-full bg-pink-300 blur-sm delay-1000" />
				<div className="absolute top-1/3 right-1/4 h-1.5 w-1.5 animate-pulse rounded-full bg-purple-400 blur-sm delay-500" />
				<div className="absolute right-20 bottom-20 h-1 w-1 animate-pulse rounded-full bg-indigo-300 blur-sm delay-300" />
			</div>

			{/* コンテンツ */}
			<div className="relative z-10 w-full max-w-lg space-y-12 px-4">
				<div className="space-y-4 text-center">
					<h1 className="font-bold text-5xl tracking-tight md:text-6xl lg:text-7xl">
						<span className="bg-gradient-to-r from-purple-400 via-pink-400 to-purple-400 bg-clip-text text-transparent">
							最強占い
						</span>
					</h1>
					<p className="mx-auto mt-6 max-w-lg text-lg text-purple-200/80 leading-relaxed md:text-xl">
						あなたの名前と生年月日から、10種類の占いで運勢を診断します
					</p>
				</div>

				{/* フォームカード */}
				<div className="relative">
					{/* 内側のグロー効果 */}
					<div className="pointer-events-none absolute inset-0 rounded-2xl bg-gradient-to-br from-purple-500/10 via-transparent to-blue-500/10" />

					<div className="relative z-10 rounded-2xl bg-slate-900/60 p-8 shadow-2xl ring-1 ring-white/10 backdrop-blur-xl md:p-10">
						<Form {...form}>
							<form
								onSubmit={form.handleSubmit(onSubmit)}
								className="space-y-8"
							>
								<FortuneFormFields form={form} />
								<Button
									type="submit"
									size="lg"
									className="h-14 w-full bg-gradient-to-r from-purple-600 via-purple-500 to-pink-500 font-semibold text-lg text-white shadow-lg shadow-purple-500/50 ring-2 ring-purple-400/50 ring-offset-2 ring-offset-slate-900 transition-all duration-300 hover:from-purple-500 hover:via-purple-400 hover:to-pink-400 hover:shadow-purple-400/60 hover:shadow-xl active:scale-[0.98]"
								>
									占いを始める
								</Button>
							</form>
						</Form>
					</div>
				</div>
			</div>
		</div>
	);
};
