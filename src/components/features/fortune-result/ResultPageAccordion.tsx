"use client";

import {
	Accordion,
	AccordionContent,
	AccordionItem,
	AccordionTrigger,
} from "@/components/ui/accordion";
import type { FortuneResponse } from "@/entities/fortune/fortuneTypes";
import { fortuneItems } from "@/entities/fortune/fortuneTypes";

type ResultPageAccordionProps = {
	results: FortuneResponse["results"];
};

/**
 * 占い結果のアコーディオン表示コンポーネント
 * 各占い項目をアコーディオン形式で表示する
 */
export const ResultPageAccordion = ({ results }: ResultPageAccordionProps) => {
	return (
		<Accordion type="single" collapsible className="space-y-2">
			{fortuneItems.map((item) => {
				const result = results[item.key];
				return (
					<AccordionItem
						key={item.key}
						value={item.key}
						id={item.key}
						className="scroll-mt-24 rounded-lg border bg-card px-4"
					>
						<AccordionTrigger className="hover:no-underline">
							<div className="flex items-center gap-3">
								<span className="text-2xl">{item.emoji}</span>
								<span className="font-semibold">{result.title}</span>
							</div>
						</AccordionTrigger>
						<AccordionContent>
							<div className="whitespace-pre-wrap pt-2 pb-4 text-sm leading-relaxed">
								{result.content}
							</div>
						</AccordionContent>
					</AccordionItem>
				);
			})}
		</Accordion>
	);
};
