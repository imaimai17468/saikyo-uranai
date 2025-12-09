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
		<div className="flex min-h-[70vh] items-center justify-center">
			<div className="w-full max-w-md space-y-8">
				<div className="text-center">
					<h1 className="font-bold text-4xl">最強の占い</h1>
					<p className="mt-2 text-muted-foreground">
						あなたの名前と生年月日から、10種類の占いで運勢を診断します
					</p>
				</div>

				<Form {...form}>
					<form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
						<FortuneFormFields form={form} />
						<Button type="submit" className="w-full" size="lg">
							占いを始める
						</Button>
					</form>
				</Form>
			</div>
		</div>
	);
};
