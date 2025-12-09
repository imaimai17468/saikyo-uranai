import { Suspense } from "react";
import { ResultPageContent } from "@/components/features/fortune-result/ResultPageContent";
import { ResultPageLoading } from "@/components/features/fortune-result/ResultPageLoading";

export default function ResultPage() {
	return (
		<Suspense fallback={<ResultPageLoading />}>
			<ResultPageContent />
		</Suspense>
	);
}
