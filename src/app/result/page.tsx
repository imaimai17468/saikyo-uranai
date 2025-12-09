import { Suspense } from "react";
import { ResultPageContent } from "@/components/features/fortune-result/ResultPageContent";
import { ResultPageError } from "@/components/features/fortune-result/ResultPageError";
import { ResultPageLoading } from "@/components/features/fortune-result/ResultPageLoading";

type ResultPageProps = {
	searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
};

/**
 * 占い結果ページ（Server Component）
 * searchParamsから名前と生年月日を取得し、バリデーション後にResultPageContentを表示する
 */
export default async function ResultPage({ searchParams }: ResultPageProps) {
	const params = await searchParams;
	const name = params.name;
	const birthdate = params.birthdate;

	// パラメータのバリデーション
	if (!name || !birthdate) {
		return <ResultPageError error="名前または生年月日が指定されていません" />;
	}

	// 配列の場合は最初の要素を使用
	const nameStr = Array.isArray(name) ? name[0] : name;
	const birthdateStr = Array.isArray(birthdate) ? birthdate[0] : birthdate;

	return (
		<Suspense fallback={<ResultPageLoading />}>
			<ResultPageContent name={nameStr} birthdate={birthdateStr} />
		</Suspense>
	);
}
