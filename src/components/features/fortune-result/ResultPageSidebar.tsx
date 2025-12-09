"use client";

import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { fortuneItems } from "@/entities/fortune/fortuneTypes";

/**
 * Sticky目次コンポーネント
 * 占い項目へのジャンプリンクを提供する
 */
export const ResultPageSidebar = () => {
	const router = useRouter();

	return (
		<aside className="lg:w-64 lg:shrink-0">
			<nav className="space-y-2 rounded-lg border bg-card p-4 lg:sticky lg:top-24">
				<h2 className="mb-4 font-semibold text-sm">目次</h2>
				<ul className="space-y-1">
					{fortuneItems.map((item) => (
						<li key={item.key}>
							<a
								href={`#${item.key}`}
								className="flex items-center gap-2 rounded-md px-2 py-1.5 text-sm transition-colors hover:bg-accent"
							>
								<span>{item.emoji}</span>
								<span>{item.label}</span>
							</a>
						</li>
					))}
				</ul>
				<div className="mt-4 border-t pt-4">
					<Button
						variant="outline"
						size="sm"
						onClick={() => router.push("/")}
						className="w-full"
					>
						最初に戻る
					</Button>
				</div>
			</nav>
		</aside>
	);
};
