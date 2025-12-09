"use client";

import { useSearchParams } from "next/navigation";
import { Suspense } from "react";
import { ResultPageContent } from "./ResultPageContent";
import { ResultPageError } from "./ResultPageError";
import { ResultPageLoading } from "./ResultPageLoading";

/**
 * 占い結果ページのラッパーコンポーネント（Client Component）
 * クエリパラメータを取得してResultPageContentに渡す
 */
const ResultPageWrapperContent = () => {
	const searchParams = useSearchParams();
	const name = searchParams.get("name");
	const birthdate = searchParams.get("birthdate");

	// パラメータのバリデーション
	if (!name || !birthdate) {
		return <ResultPageError error="名前または生年月日が指定されていません" />;
	}

	return (
		<Suspense fallback={<ResultPageLoading />}>
			<ResultPageContent name={name} birthdate={birthdate} />
		</Suspense>
	);
};

/**
 * useSearchParams()をSuspenseで囲んだラッパー
 */
export const ResultPageWrapper = () => {
	return (
		<Suspense fallback={<ResultPageLoading />}>
			<ResultPageWrapperContent />
		</Suspense>
	);
};
