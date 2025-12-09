"use client";

import { useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import type { FortuneResponse } from "@/entities/fortune/fortuneTypes";
import { fetchFortuneResult } from "@/gateways/fortune/fortuneGateway";
import { ResultPageAccordion } from "./ResultPageAccordion";
import { ResultPageError } from "./ResultPageError";
import { ResultPageLoading } from "./ResultPageLoading";
import { ResultPageSidebar } from "./ResultPageSidebar";

/**
 * 占い結果ページのメインコンテンツ
 * API呼び出しと状態管理を担当する
 */
export const ResultPageContent = () => {
	const searchParams = useSearchParams();
	const name = searchParams.get("name");
	const birthdate = searchParams.get("birthdate");

	// 初期状態を計算（useEffect内でのsetStateを避ける）
	const hasValidParams = !!(name && birthdate);
	const [loading, setLoading] = useState<boolean>(hasValidParams);
	const [error, setError] = useState<string | null>(
		hasValidParams ? null : "名前または生年月日が指定されていません",
	);
	const [results, setResults] = useState<FortuneResponse["results"] | null>(
		null,
	);

	useEffect(() => {
		if (!hasValidParams) {
			return;
		}

		fetchFortuneResult({ name, birthdate })
			.then((data) => {
				setResults(data.results);
			})
			.catch((err) => {
				console.error("Fortune fetch error:", err);
				setError(
					err instanceof Error ? err.message : "占い結果の取得に失敗しました",
				);
			})
			.finally(() => {
				setLoading(false);
			});
	}, [name, birthdate, hasValidParams]);

	// エラー表示
	if (error) {
		return <ResultPageError error={error} />;
	}

	// ローディング表示
	if (loading) {
		return <ResultPageLoading name={name ?? undefined} />;
	}

	// 結果表示
	if (!results) {
		return <ResultPageError error="占い結果が見つかりません" />;
	}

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
					<ResultPageAccordion results={results} />
				</main>
			</div>
		</div>
	);
};
