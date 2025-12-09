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

	const handleClick = (e: React.MouseEvent<HTMLAnchorElement>, id: string) => {
		e.preventDefault();
		const element = document.getElementById(id);
		if (element) {
			element.scrollIntoView({ behavior: "smooth", block: "start" });
		}
	};

	return (
		<aside className="lg:w-64 lg:shrink-0">
			<nav className="space-y-4 rounded-xl bg-slate-900/60 p-6 shadow-2xl ring-1 ring-white/10 backdrop-blur-xl lg:sticky lg:top-24">
				<h2 className="mb-4 bg-gradient-to-r from-purple-400 via-pink-400 to-purple-400 bg-clip-text font-semibold text-sm text-transparent">
					目次
				</h2>
				<ul className="space-y-2">
					{fortuneItems.map((item) => (
						<li key={item.key}>
							<a
								href={`#${item.key}`}
								onClick={(e) => handleClick(e, item.key)}
								className="flex items-center gap-2 rounded-lg px-3 py-2 text-purple-200 text-sm transition-all duration-200 hover:bg-purple-900/30 hover:text-purple-100 hover:shadow-lg hover:shadow-purple-500/20 hover:ring-1 hover:ring-purple-400/30"
							>
								<span className="text-lg">{item.emoji}</span>
								<span>{item.label}</span>
							</a>
						</li>
					))}
				</ul>
				<div className="mt-6 border-white/10 border-t pt-6">
					<Button
						onClick={() => router.push("/")}
						className="h-11 w-full bg-gradient-to-r from-purple-600 via-purple-500 to-pink-500 font-semibold text-white shadow-lg shadow-purple-500/30 ring-1 ring-purple-400/50 transition-all duration-300 hover:from-purple-500 hover:via-purple-400 hover:to-pink-400 hover:shadow-purple-400/40 hover:shadow-xl active:scale-[0.97]"
					>
						最初に戻る
					</Button>
				</div>
			</nav>
		</aside>
	);
};
