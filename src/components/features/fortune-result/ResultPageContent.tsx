import { fetchFortuneResult } from "@/gateways/fortune/fortuneGateway";
import { ResultPageAccordion } from "./ResultPageAccordion";
import { ResultPageSidebar } from "./ResultPageSidebar";

type ResultPageContentProps = {
	name: string;
	birthdate: string;
};

/**
 * 占い結果ページのメインコンテンツ（Server Component）
 * APIを呼び出して占い結果を取得し、表示する
 * @param name - ユーザー名
 * @param birthdate - 生年月日（YYYY-MM-DD形式）
 */
export const ResultPageContent = async ({
	name,
	birthdate,
}: ResultPageContentProps) => {
	// Server Componentで直接データフェッチ
	const data = await fetchFortuneResult({ name, birthdate });

	return (
		<div className="space-y-8 pb-16">
			{/* ヘッダー：劇的な演出 */}
			<div className="relative py-16 text-center">
				{/* 背景グロー */}
				<div className="absolute inset-0 flex items-center justify-center">
					<div className="h-64 w-64 rounded-full bg-purple-500/20 blur-3xl" />
				</div>

				{/* コンテンツ */}
				<div className="relative space-y-4">
					<h1 className="font-bold text-4xl md:text-5xl lg:text-6xl">
						<span className="bg-gradient-to-r from-purple-400 via-pink-400 to-purple-400 bg-clip-text text-transparent">
							{name}さんの占い結果
						</span>
					</h1>
					<p className="text-lg text-purple-200/70">生年月日: {birthdate}</p>
				</div>
			</div>

			{/* 総合結果セクション */}
			<div className="relative mx-auto max-w-4xl">
				<div className="rounded-2xl bg-gradient-to-br from-purple-900/40 to-pink-900/40 p-8 shadow-2xl shadow-purple-500/20 ring-1 ring-white/10 backdrop-blur-xl">
					<div className="mb-4 flex items-center gap-3">
						<span className="text-3xl">🔮</span>
						<h2 className="bg-gradient-to-r from-purple-300 to-pink-300 bg-clip-text font-bold text-2xl text-transparent">
							総合結果
						</h2>
					</div>
					<p className="text-base text-purple-100/90 leading-relaxed">
						{name}
						さんは、多彩な才能と深い洞察力を持つ方です。10種類の占術すべてが、あなたの人生に訪れる素晴らしい可能性を示しています。
						それぞれの占いから得られる知恵を統合することで、より豊かで充実した人生を歩むことができるでしょう。
						以下の各占術の詳細をご覧いただき、あなたの人生の指針としてお役立てください。
					</p>
				</div>
			</div>

			{/* メインコンテンツ */}
			<div className="flex flex-col gap-12 lg:flex-row">
				{/* 左側：目次（Sticky） */}
				<ResultPageSidebar />

				{/* 右側：占い結果（Accordion） */}
				<main className="min-w-0 flex-1">
					<ResultPageAccordion results={data.results} />
				</main>
			</div>
		</div>
	);
};
