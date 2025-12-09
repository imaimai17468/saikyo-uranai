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
		<div className="space-y-8">
			{/* ヘッダー */}
			<div className="space-y-2 text-center">
				<h1 className="font-bold text-3xl md:text-4xl">{name}さんの占い結果</h1>
				<p className="text-muted-foreground">生年月日: {birthdate}</p>
			</div>

			{/* メインコンテンツ */}
			<div className="flex flex-col gap-8 lg:flex-row">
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
