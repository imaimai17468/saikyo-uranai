"use client";

import { useState } from "react";
import type { UseFormReturn } from "react-hook-form";
import { DatePicker } from "@/components/ui/date-picker";
import {
	FormControl,
	FormField,
	FormItem,
	FormLabel,
	FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import type { FortuneFormValues } from "@/entities/fortune/fortuneTypes";

type FortuneFormFieldsProps = {
	form: UseFormReturn<FortuneFormValues>;
	/** 画数辞書にない字 */
	unknownChars: string[];
};

const inputClass =
	"h-12 border-0 bg-slate-800/50 text-base text-purple-50 ring-1 ring-white/10 placeholder:text-purple-300/40 focus-visible:ring-2 focus-visible:ring-purple-400/50";

/** Date をローカル日付のまま YYYY-MM-DD にする */
const toIso = (date: Date): string =>
	`${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;

/**
 * 占いフォームの入力欄
 * 姓・名・生年月日と、辞書にない字の画数入力
 */
export const FortuneFormFields = ({
	form,
	unknownChars,
}: FortuneFormFieldsProps) => {
	const [selectedDate, setSelectedDate] = useState<Date | undefined>();

	const handleDateChange = (date: Date | undefined) => {
		// 選択中の日をもう一度押すと undefined が来る（選択解除）。生年月日は消さずに残す
		if (!date) return;
		setSelectedDate(date);
		form.setValue("birthdate", toIso(date), { shouldValidate: true });
	};

	return (
		<>
			<div className="grid grid-cols-2 gap-3">
				<FormField
					control={form.control}
					name="sei"
					render={({ field }) => (
						<FormItem>
							<FormLabel className="text-purple-200">姓</FormLabel>
							<FormControl>
								<Input
									placeholder="山田"
									autoComplete="family-name"
									className={inputClass}
									{...field}
								/>
							</FormControl>
							<FormMessage />
						</FormItem>
					)}
				/>
				<FormField
					control={form.control}
					name="mei"
					render={({ field }) => (
						<FormItem>
							<FormLabel className="text-purple-200">名</FormLabel>
							<FormControl>
								<Input
									placeholder="花子"
									autoComplete="given-name"
									className={inputClass}
									{...field}
								/>
							</FormControl>
							<FormMessage />
						</FormItem>
					)}
				/>
			</div>

			{unknownChars.length > 0 && (
				<div className="space-y-3 rounded-xl bg-amber-500/10 p-4 ring-1 ring-amber-300/30">
					<p className="text-amber-100 text-sm leading-relaxed">
						画数辞書にない字があります。姓名判断のために画数を入力してください。
					</p>
					<div className="flex flex-wrap gap-3">
						{unknownChars.map((ch) => (
							<FormField
								key={ch}
								control={form.control}
								name={`strokes.${ch}`}
								render={({ field }) => (
									<FormItem className="flex items-center gap-2 space-y-0">
										<FormLabel className="font-bold text-2xl text-amber-50">
											{ch}
										</FormLabel>
										<FormControl>
											<Input
												type="number"
												inputMode="numeric"
												min={1}
												max={64}
												placeholder="画数"
												aria-label={`「${ch}」の画数`}
												className={`${inputClass} w-24`}
												{...field}
												value={field.value ?? ""}
											/>
										</FormControl>
									</FormItem>
								)}
							/>
						))}
					</div>
				</div>
			)}

			<FormField
				control={form.control}
				name="birthdate"
				render={() => (
					<FormItem>
						<FormLabel className="text-purple-200">生年月日</FormLabel>
						<DatePicker
							date={selectedDate}
							onDateChange={handleDateChange}
							placeholder="カレンダーから選択"
						/>
						<FormMessage />
					</FormItem>
				)}
			/>
		</>
	);
};
