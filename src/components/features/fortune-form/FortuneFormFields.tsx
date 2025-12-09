"use client";

import { useEffect, useState } from "react";
import type { UseFormReturn } from "react-hook-form";
import { DatePicker } from "@/components/ui/date-picker";
import {
	FormControl,
	FormDescription,
	FormField,
	FormItem,
	FormLabel,
	FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import type { FortuneFormValues } from "@/entities/fortune/fortuneTypes";

type FortuneFormFieldsProps = {
	form: UseFormReturn<FortuneFormValues>;
};

/**
 * 占いフォームのフィールドコンポーネント
 * 名前と生年月日の入力フィールドを提供する
 */
export const FortuneFormFields = ({ form }: FortuneFormFieldsProps) => {
	const [selectedDate, setSelectedDate] = useState<Date | undefined>();

	// フォームの値が変更されたら日付を同期
	useEffect(() => {
		const { birthYear, birthMonth, birthDay } = form.getValues();
		if (birthYear && birthMonth && birthDay) {
			try {
				const year = Number.parseInt(birthYear);
				const month = Number.parseInt(birthMonth) - 1; // 月は0始まり
				const day = Number.parseInt(birthDay);
				const date = new Date(year, month, day);
				if (!Number.isNaN(date.getTime())) {
					setSelectedDate(date);
				}
			} catch {
				// 無効な日付の場合は無視
			}
		}
	}, [form]);

	// 日付が選択されたらフォームの値を更新
	const handleDateChange = (date: Date | undefined) => {
		setSelectedDate(date);
		if (date) {
			form.setValue("birthYear", date.getFullYear().toString(), {
				shouldValidate: true,
			});
			form.setValue("birthMonth", (date.getMonth() + 1).toString(), {
				shouldValidate: true,
			});
			form.setValue("birthDay", date.getDate().toString(), {
				shouldValidate: true,
			});
		}
	};

	return (
		<>
			<FormField
				control={form.control}
				name="name"
				render={({ field }) => (
					<FormItem>
						<FormLabel className="text-purple-200">お名前</FormLabel>
						<FormControl>
							<Input placeholder="山田 太郎" {...field} />
						</FormControl>
						<FormDescription className="text-purple-300/60">
							フルネームまたはニックネームを入力してください
						</FormDescription>
						<FormMessage />
					</FormItem>
				)}
			/>

			<div className="space-y-2">
				<FormLabel className="text-purple-200">生年月日</FormLabel>
				<DatePicker
					date={selectedDate}
					onDateChange={handleDateChange}
					placeholder="カレンダーから選択"
				/>
				<FormDescription className="text-center text-purple-300/60">
					カレンダーから生年月日を選択してください
				</FormDescription>
				{/* 隠しフィールドでバリデーションを維持 */}
				<div className="hidden">
					<FormField
						control={form.control}
						name="birthYear"
						render={({ field }) => (
							<FormItem>
								<FormControl>
									<Input {...field} />
								</FormControl>
								<FormMessage />
							</FormItem>
						)}
					/>
					<FormField
						control={form.control}
						name="birthMonth"
						render={({ field }) => (
							<FormItem>
								<FormControl>
									<Input {...field} />
								</FormControl>
								<FormMessage />
							</FormItem>
						)}
					/>
					<FormField
						control={form.control}
						name="birthDay"
						render={({ field }) => (
							<FormItem>
								<FormControl>
									<Input {...field} />
								</FormControl>
								<FormMessage />
							</FormItem>
						)}
					/>
				</div>
			</div>
		</>
	);
};
