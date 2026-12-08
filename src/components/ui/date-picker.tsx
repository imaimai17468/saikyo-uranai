"use client";

import { format } from "date-fns";
import { ja } from "date-fns/locale";
import { CalendarIcon } from "lucide-react";
import { type ChangeEvent, useState } from "react";
import type { DropdownProps } from "react-day-picker";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import {
	Popover,
	PopoverContent,
	PopoverTrigger,
} from "@/components/ui/popover";
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";

type DatePickerProps = {
	date?: Date;
	onDateChange?: (date: Date | undefined) => void;
	placeholder?: string;
};

/**
 * カスタムセレクトドロップダウンコンポーネント（濃い紫背景）
 */
function CustomSelectDropdown(props: DropdownProps) {
	const { options, value, onChange } = props;

	const handleValueChange = (newValue: string) => {
		if (onChange) {
			const syntheticEvent = {
				target: {
					value: newValue,
				},
			} as ChangeEvent<HTMLSelectElement>;

			onChange(syntheticEvent);
		}
	};

	return (
		<Select value={value?.toString()} onValueChange={handleValueChange}>
			<SelectTrigger className="border-purple-500/20 bg-slate-800/80 text-purple-100 hover:bg-slate-700/80 focus:ring-purple-400/50">
				<SelectValue />
			</SelectTrigger>
			<SelectContent className="border-purple-500/20 bg-slate-900/95 backdrop-blur-xl">
				{options?.map((option) => (
					<SelectItem
						key={option.value}
						value={option.value.toString()}
						disabled={option.disabled}
						className="text-purple-100 focus:bg-purple-500/20 focus:text-purple-50"
					>
						{option.label}
					</SelectItem>
				))}
			</SelectContent>
		</Select>
	);
}

/**
 * カレンダーから日付を選択するコンポーネント
 */
export function DatePicker({
	date,
	onDateChange,
	placeholder = "日付を選択",
}: DatePickerProps) {
	// 日付を選んだらカレンダーを閉じる。開いたままだと下の送信ボタンを覆ってしまい、
	// ボタンを押したつもりがカレンダーの日付を押していた（＝送信されない）ことがあった
	const [open, setOpen] = useState(false);

	const handleSelect = (selected: Date | undefined) => {
		onDateChange?.(selected);
		if (selected) setOpen(false);
	};

	return (
		<Popover open={open} onOpenChange={setOpen}>
			<PopoverTrigger asChild>
				<Button
					variant="outline"
					className={cn(
						"flex h-12 w-full justify-start border-0 bg-slate-800/50 text-left font-normal text-purple-50 ring-1 ring-white/10 hover:bg-slate-700/50 focus-visible:ring-2 focus-visible:ring-purple-400/50",
						!date && "text-purple-300/40",
					)}
				>
					<CalendarIcon className="mr-2 size-4" />
					{date ? (
						format(date, "yyyy年M月d日", { locale: ja })
					) : (
						<span>{placeholder}</span>
					)}
				</Button>
			</PopoverTrigger>
			<PopoverContent
				className="w-auto border-purple-500/20 bg-slate-900/95 p-0 backdrop-blur-xl"
				align="start"
			>
				<Calendar
					mode="single"
					selected={date}
					onSelect={handleSelect}
					disabled={(date) =>
						date > new Date() || date < new Date("1900-01-01")
					}
					locale={ja}
					// 月名・曜日はブラウザの言語設定に左右されないよう日本語で固定する
					// （calendar.tsx の既定は toLocaleString("default") でブラウザの言語に従う）
					formatters={{
						formatMonthDropdown: (month) => `${month.getMonth() + 1}月`,
						formatYearDropdown: (year) => `${year.getFullYear()}年`,
						formatCaption: (month) =>
							`${month.getFullYear()}年${month.getMonth() + 1}月`,
						formatWeekdayName: (day) => "日月火水木金土"[day.getDay()],
					}}
					captionLayout="dropdown"
					startMonth={new Date(1900, 0)}
					endMonth={new Date()}
					defaultMonth={date || new Date(1990, 0)}
					components={{
						Dropdown: CustomSelectDropdown,
					}}
					classNames={{
						months: "text-purple-100",
						month_caption: "text-purple-100",
						button_previous: "hidden",
						button_next: "hidden",
						weekday:
							"flex flex-1 items-center justify-center text-purple-300/60 text-xs",
						day: "text-purple-100",
						today: "bg-purple-500/20 text-purple-100",
						caption_label: "hidden",
					}}
				/>
			</PopoverContent>
		</Popover>
	);
}
