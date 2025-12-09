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
		<Accordion
			type="single"
			collapsible
			defaultValue="westernAstrology"
			className="space-y-4"
		>
			{fortuneItems.map((item) => {
				const result = results[item.key];
				return (
					<AccordionItem
						key={item.key}
						value={item.key}
						id={item.key}
						className="scroll-mt-24 rounded-xl bg-slate-900/40 px-6 py-2 shadow-2xl ring-1 ring-white/10 backdrop-blur-xl transition-all duration-300 hover:shadow-lg hover:shadow-purple-500/20 hover:ring-purple-400/30"
					>
						<AccordionTrigger className="hover:no-underline">
							<div className="flex items-center gap-4">
								<span className="text-3xl">{item.emoji}</span>
								<span className="bg-gradient-to-r from-purple-400 via-pink-400 to-purple-400 bg-clip-text font-semibold text-transparent">
									{result.title}
								</span>
							</div>
						</AccordionTrigger>
						<AccordionContent>
							<div className="max-w-prose whitespace-pre-wrap break-words pt-4 pb-6 text-base text-slate-200 leading-relaxed">
								{result.content}
							</div>
						</AccordionContent>
					</AccordionItem>
				);
			})}
		</Accordion>
	);
};
