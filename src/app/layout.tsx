import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
	title: "いまいまい最強占い",
	description:
		"姓名と生年月日だけで、姓名判断・数秘術・四柱推命など9つの占いをまとめて鑑定します。",
	// 日本語だけのアプリなので、ブラウザの自動翻訳を止める（翻訳が DOM を書き換えると React の更新が壊れることがある）
	other: { google: "notranslate" },
};

export default function RootLayout({
	children,
}: Readonly<{
	children: React.ReactNode;
}>) {
	return (
		<html lang="ja" translate="no">
			<body
				className="bg-gradient-to-br from-purple-950 via-slate-900 to-indigo-950 antialiased"
				style={{
					fontFamily:
						'"Hiragino Kaku Gothic ProN", "ヒラギノ角ゴ ProN W3", "Hiragino Kaku Gothic Pro", "ヒラギノ角ゴ Pro W3", "メイリオ", Meiryo, "游ゴシック", YuGothic, sans-serif',
				}}
			>
				<div className="flex min-h-dvh flex-col">
					<div className="flex w-full flex-1 justify-center">{children}</div>
				</div>
			</body>
		</html>
	);
}
