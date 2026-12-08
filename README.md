# いまいまい占い

姓（漢字）・名（漢字）・生年月日だけを入力すると、あなたの本質や運気の流れを鑑定する Web アプリです。
裏側では9つの占いを計算し、それを1本の鑑定にまとめています（画面には、占いを組み合わせていることは出しません）。
AI は使わず、すべての結果を計算で出しています（`src/lib/fortune/`）。

### 統合鑑定

結果ページには、9つの占いを1本にまとめた鑑定だけを出します（`src/lib/fortune/reading.ts`）。
名前のすぐ下に「あなたの誕生日カラー」を色見本つきで出し、続けて「あなたの本質」「強み」「気をつけたいこと」「仕事」「恋愛・人間関係」「お金」「今年と来年の運気」「ラッキー（カラー・ナンバー・アイテム）」を出します。

- 各占いの結果を6つのテーマ（先頭に立つ・寄りそう・見抜く・表現する・積み上げる・変化を楽しむ）に寄せて集計し、多くの占いが重なって示すテーマを本質の軸にします。最も示されなかったテーマは「気をつけたいこと」に使います。
- 生年月日の干支に出る五行（木火土金水）の多い気・少ない気で、本質と注意点に厚みを足し、少ない気を補う色とアイテムをラッキーにします。
- 年の流れは、数秘術の個人年数と、六つ星の静養期（一般に大殺界と呼ばれる3年）から出します。
- 乱数は使わないので、同じ入力なら同じ鑑定になります。本文には占いの名前を並べず、占いごとの結果も画面には出しません（各占術の結果は `runAllFortunes` の `methods` に残っています）。時刻がないことによる簡略化（境目の日は正午で判定するなど）は、画面ではなく各占術のコードのコメントに書いています。

### 使っている占い

| 占術 | 出すもの | 簡略化・注意 |
|---|---|---|
| 姓名判断 | 五格（天・人・地・外・総）と吉凶 | 新字体の実画数で数える熊崎式五格（霊数あり） |
| 数秘術 | ライフパス数・バースデー数 | マスターナンバー11/22/33。名前の読みは入力しないため、名前から出す数（ディスティニー数など）は出さない |
| 西洋占星術 | 太陽星座・月星座（おおよそ） | 時刻なしなので正午で判定。境目の日と月星座の候補を明記 |
| 宿曜占星術 | 本命宿（二十七宿） | 旧暦は天保暦方式。閏月は同じ月名の通常月の配当 |
| 九星気学 | 本命星 | 立春区切り。立春当日は正午で判定し、注意書きを出す |
| マヤ暦 | KIN・太陽の紋章・銀河の音 | ドリームスペル方式（2/29は2/28と同じKIN） |
| 四柱推命 | 年柱・月柱・日柱、日干、通変星、中心星、五行 | 時柱なし。大運は性別が要るため出さない。節入りで月柱を切り替える |
| 六つ星の運命星 | 土・金・火・天王・木・水星、±、静養期（一般に大殺界と呼ばれる3年） | 「六星占術」は登録商標のため名称・独自用語は使わない |
| 干支と誕生日カラー | 生まれ年・日の干支、オリジナル36色 | 色の表と文言はオリジナル |

性別・生まれた時刻・出生地は入力しません。

### データの出典とライセンス

- 漢字の画数: [KANJIDIC2](https://www.edrdg.org/wiki/index.php/KANJIDIC_Project)（© The Electronic Dictionary Research and Development Group）を使用。ライセンスは [CC BY-SA 4.0](https://www.edrdg.org/edrdg/licence.html)。派生データ `src/lib/fortune/data/kanji-strokes.json` も CC BY-SA 4.0 です（生成: `scripts/build-kanji-strokes.py`）。辞書にない字は入力画面で画数を手入力できます。
- 太陽・月の位置、節気、朔: [astronomy-engine](https://github.com/cosinekitty/astronomy)（MIT License）
- 宿曜の朔日の宿の配当: 国立天文台 暦Wiki「二十八宿」
- 占いの解説文と誕生日カラーの内容は、すべてこのリポジトリ用に書き下ろしたものです。

### スクリーンショット

| スマホ | デスクトップ |
|---|---|
| ![](docs/screenshots/chrome-phone-result.png) | ![](docs/screenshots/chrome-desktop-result.png) |

---

## テンプレートについて（元の README）


Next.js 15 + TypeScript + Tailwind CSS + shadcn/ui を使用したモダンなWebアプリケーションテンプレートです。

## 技術スタック

- **Framework**: Next.js 15 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS v4
- **UI Components**: shadcn/ui (Radix UI primitives)
- **Authentication**: Supabase Auth
- **Database**: PostgreSQL (Supabase) + Drizzle ORM
- **Code Quality**: Biome (linting & formatting)
- **Testing**: Vitest + Testing Library
- **Storybook**: Component development & documentation
- **Package Manager**: Bun
- **Git Hooks**: Lefthook

## 開発環境のセットアップ

### 前提条件

- Node.js 18.0.0 以上
- Bun (推奨) または npm/yarn/pnpm
- Supabaseアカウント
- GitHubアカウント（OAuth認証用）
- Googleアカウント（OAuth認証用）

### クイックスタート

```bash
# リポジトリをクローンまたはテンプレートから作成
git clone <your-repo-url>
cd <your-repo-name>

# 依存関係をインストール
bun install

# 環境変数の設定
cp .env.example .env.local
```

### Supabaseのセットアップ

このテンプレートはSupabaseを使用した認証とデータ管理を実装しています。

#### 📖 ドキュメント

- **[データベースセットアップガイド](./docs/DATABASE_SETUP.md)** - Supabase + Drizzle ORMの設定手順
- **[Supabaseを使わない場合](./docs/WITHOUT_SUPABASE.md)** - 認証機能が不要な場合

#### 必要な設定

Supabaseを使用する場合は、以下の設定が必要です：

1. Supabaseプロジェクトの作成
2. OAuth認証の設定（GitHub/Google）
3. 環境変数の設定
4. データベースとストレージのセットアップ

### 開発サーバーの起動

```bash
bun run dev
```

http://localhost:3000 でアプリケーションにアクセスできます。

## 利用可能なコマンド

### 開発

```bash
bun run dev          # 開発サーバーを起動
bun run build        # プロダクション用ビルド
bun run start        # プロダクションサーバーを起動
bun run typecheck    # TypeScript型チェック
```

### コード品質

```bash
bun run check        # Biome linter/formatter チェック
bun run check:fix    # Biome 自動修正（unsafe修正含む）
bun run format       # Biome フォーマットチェック
bun run format:fix   # Biome 自動フォーマット
```

### テスト

```bash
bun run test         # Vitestでテスト実行
```

### Storybook

```bash
bun run storybook        # Storybook開発サーバーを起動 (http://localhost:6006)
bun run build-storybook  # Storybookをビルド
```

## プロジェクト構成

```
src/
├── app/                    # Next.js App Router
│   ├── globals.css        # グローバルスタイル
│   ├── layout.tsx         # ルートレイアウト
│   └── page.tsx           # ホームページ
├── components/
│   ├── ui/                # shadcn/ui コンポーネント
│   ├── shared/            # 共有コンポーネント
│   └── features/          # 機能別コンポーネント
└── lib/
    └── utils.ts           # ユーティリティ関数
```

## コーディング規約

このプロジェクトは厳密なコーディング規約に従っています：

- **コンポーネント命名**: ディレクトリ名（kebab-case）とTSXファイル名（PascalCase）の対応
- **インポート**: `@/` エイリアスを使用した絶対パス
- **コード品質**: Biomeによる自動linting/formatting
- **Git Hooks**: コミット前の自動品質チェック

詳細は `CLAUDE.md` を参照してください。

## Git Hooks

Lefthookにより以下のフックが自動実行されます：

- **Pre-commit**: `bun run check:fix` による自動修正
- **Pre-push**: `bun run check` と `bun run typecheck` による品質チェック

## shadcn/ui

shadcn/uiコンポーネントは `src/components/ui/` に配置されています。新しいコンポーネントを追加する場合：

```bash
bunx shadcn@latest add [component-name]
```

## 認証機能

このテンプレートには、Supabase Authを使用した認証機能が実装されています：

- GitHub OAuth認証
- Google OAuth認証
- ログイン/ログアウト機能
- 認証状態に応じたUIの出し分け
- プロフィールアバターの表示

### 認証フロー

1. ユーザーが「Sign In」ボタンをクリック
2. `/login`ページでGitHub/Googleログインボタンをクリック
3. 選択したプロバイダーの認証画面にリダイレクト
4. 認証成功後、`/auth/callback`でセッションを作成
5. ホームページにリダイレクト

## プロフィール機能

ユーザーは自分のプロフィール情報を管理できます：

### 機能一覧

- **プロフィール表示**: `/profile`ページでユーザー情報を表示
- **名前の編集**: 表示名を自由に変更可能
- **アバター画像のアップロード**: 
  - 最大5MBまでの画像ファイルをアップロード
  - アップロード中のプログレス表示
  - 即時プレビュー機能
  - Supabase Storageに安全に保存

### プロフィール編集フロー

1. ヘッダーのユーザーメニューから「Profile」を選択
2. `/profile`ページでプロフィール情報を確認
3. アバター画像をクリックして新しい画像を選択
4. 名前フィールドを編集
5. 「Update Profile」ボタンで保存

### 技術的な実装

- **データ管理**: `public.users`テーブルでユーザー情報を管理
- **画像保存**: Supabase Storageの`avatars`バケットに保存
- **リアルタイムバリデーション**: Zodスキーマによる入力検証
- **アクセシビリティ**: shadcn/uiのFormコンポーネントでWCAG準拠

## 参考リンク

- [Next.js Documentation](https://nextjs.org/docs)
- [Tailwind CSS](https://tailwindcss.com/docs)
- [shadcn/ui](https://ui.shadcn.com/)
- [Supabase Auth](https://supabase.com/docs/guides/auth)
- [Biome](https://biomejs.dev/)
- [Vitest](https://vitest.dev/)
- [Storybook](https://storybook.js.org/)
