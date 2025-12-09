"use client";

import { format } from "date-fns";
import { ja } from "date-fns/locale";
import { CalendarIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import {
	Popover,
	PopoverContent,
	PopoverTrigger,
} from "@/components/ui/popover";
import { cn } from "@/lib/utils";

type DatePickerProps = {
	date?: Date;
	onDateChange?: (date: Date | undefined) => void;
	placeholder?: string;
};

/**
 * カレンダーから日付を選択するコンポーネント
 */
export function DatePicker({
	date,
	onDateChange,
	placeholder = "日付を選択",
}: DatePickerProps) {
	return (
		<Popover>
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
					onSelect={onDateChange}
					disabled={(date) =>
						date > new Date() || date < new Date("1900-01-01")
					}
					initialFocus
					locale={ja}
					captionLayout="dropdown"
					fromYear={1900}
					toYear={new Date().getFullYear()}
					classNames={{
						months: "text-purple-100",
						month_caption: "text-purple-100",
						button_previous: "text-purple-300 hover:text-purple-100",
						button_next: "text-purple-300 hover:text-purple-100",
						weekday: "text-purple-300/60",
						day: "text-purple-100",
						today: "bg-purple-500/20 text-purple-100",
						dropdown_root: "text-purple-100",
						dropdown: "text-purple-100",
						caption_label: "text-purple-100",
					}}
				/>
			</PopoverContent>
		</Popover>
	);
}
