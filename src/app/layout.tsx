import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
	title: "いまいまい占い",
	description: "姓名と生年月日から、あなたの本質や運気の流れを鑑定します。",
	openGraph: {
		title: "いまいまい占い",
		description: "姓名と生年月日から、あなたの本質や運気の流れを鑑定します。",
		type: "website",
		locale: "ja_JP",
	},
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
