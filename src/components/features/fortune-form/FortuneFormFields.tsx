"use client";

import type { UseFormReturn } from "react-hook-form";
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
	return (
		<>
			<FormField
				control={form.control}
				name="name"
				render={({ field }) => (
					<FormItem>
						<FormLabel>お名前</FormLabel>
						<FormControl>
							<Input placeholder="山田 太郎" {...field} />
						</FormControl>
						<FormDescription>
							フルネームまたはニックネームを入力してください
						</FormDescription>
						<FormMessage />
					</FormItem>
				)}
			/>

			<div className="space-y-2">
				<FormLabel>生年月日</FormLabel>
				<div className="grid grid-cols-3 gap-2">
					<FormField
						control={form.control}
						name="birthYear"
						render={({ field }) => (
							<FormItem>
								<FormControl>
									<Input
										placeholder="1990"
										type="text"
										inputMode="numeric"
										{...field}
									/>
								</FormControl>
								<FormDescription className="text-center">年</FormDescription>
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
									<Input
										placeholder="1"
										type="text"
										inputMode="numeric"
										{...field}
									/>
								</FormControl>
								<FormDescription className="text-center">月</FormDescription>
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
									<Input
										placeholder="1"
										type="text"
										inputMode="numeric"
										{...field}
									/>
								</FormControl>
								<FormDescription className="text-center">日</FormDescription>
								<FormMessage />
							</FormItem>
						)}
					/>
				</div>
			</div>
		</>
	);
};
