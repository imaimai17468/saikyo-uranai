# いまいまい占い

姓・名・生年月日の 3 つから、9 種類の占いを重ね合わせた 1 本の鑑定（本質、強みと気をつけたいこと、仕事、恋愛・人間関係、お金、今年と来年の運気、ラッキー）を出す Web アプリです。Void Pages で作り、Cloudflare Workers で動きます。

計算はすべてサーバーで行い、同じ入力からはいつも同じ鑑定が出ます。結果の URL（`/result?sei=…&mei=…&birthdate=YYYY-MM-DD`）を開き直せば、同じ鑑定をもう一度読めます。

## はじめる

```bash
mise install    # Node / Bun などを mise.toml の版で入れる
bun run setup   # 依存、git hooks、生成ファイル、.env を用意する
bun run dev     # http://saikyo-uranai.localhost:1355 で開く
```

`bun run dev` は Worker をローカルで動かすので、Cloudflare のアカウントは要りません。このアプリはシークレットを読まないので、`.env` は空のままで動きます。

## よく使うコマンド

| コマンド | すること |
| --- | --- |
| `bun run dev` | 開発サーバーを起動する |
| `bun run check` | format・lint・型を検査する（`bun run check:fix` で直す） |
| `bun run test` | テストを実行する（ファイルごとにブランチカバレッジ 100%） |
| `bun run build` | デプロイと同じビルドを、デプロイせずに作る |
| `bun run smoke` | 開発サーバーを起動して、各ルートが答えるかを確かめる |
| `bunx shadcn@latest add <name>` | shadcn/ui の部品を足す |

## コードの置き場所

`src/` は FVSA（[Functional Vertical Slice Architecture](https://zenn.dev/imaimai17468/articles/c786a7991bc272)）の形で分けます。モジュールはまず使う機能のディレクトリに置き、2 つ目の機能が使うことになったときに、何を知っているかで `src/domain/`・`src/data/`・`src/shared/` のどれかへ移します。機能どうしは import し合わず、機能を組み合わせるのはページです。この向きは自作の lint（`tools/oxlint-plugins/arch-rules/`）が確かめます。

```
src/
├── pages/        # URL ごとのページ（Void Pages のファイルベースルーティング）。機能を組み合わせるだけ
│   ├── _components/  # ルートのレイアウト、ヘッダー、テーマ
│   ├── (home)/       # 入力フォーム。loader が今日の日付（日本時間）を渡す
│   └── result/       # 鑑定結果。loader がクエリを読んで鑑定する
├── routes/       # SNS で共有したときのプレビュー画像を返す /og
├── middleware/   # すべてのリクエストに掛けるミドルウェア
├── features/     # 機能ごとの平らなディレクトリ。テストはモジュールの隣に置く
│   ├── fortune-form/    # 姓・名・生年月日のフォーム、辞書にない字の画数入力、送信前の検証
│   ├── fortune-reading/ # 結果ページ。クエリの検証と鑑定を呼ぶサーバーモジュール、表示の部品
│   ├── site-metadata/   # サイトの名前と説明、それを載せる head のタグと /og のプレビュー画像
│   └── theme-toggle/    # テーマの切り替え
├── domain/fortune/  # 占いの計算。入出力をしない純粋な関数だけ
│   ├── core/        # 日付、天文計算（太陽・月の黄経、新月、節入り）、旧暦、干支
│   ├── methods/     # 9 種類の占術（姓名判断、数秘術、西洋占星術、宿曜、九星、マヤ暦、四柱推命、六つ星、誕生日カラー）
│   ├── themes.ts    # 占術が示すテーマの集計
│   ├── reading.ts   # 集計から 1 本の鑑定文を組み立てる
│   ├── run-all.ts   # 全占術を実行して鑑定を作る
│   └── input.ts     # フォームと結果ページが共有する入力の検証
├── data/         # どの機能にも属さない読み取り（今日の日付を Effect の Clock から読む）
└── shared/       # 業務を知らないもの
    ├── ui/              # shadcn/ui の部品（直下）と、自分で書いた共通の部品（page-title/）
    ├── lib/             # 業務を知らない小さな処理（レスポンスヘッダー、クラス名の結合）
    ├── infrastructure/  # リクエストの実行環境（makeRunHandler）とエラーの報告
    └── testing/         # どこか 1 か所に属さないテスト用の道具
```

機能の中はディレクトリで分けず、ファイル名で役割を分けます。

- `*.server.ts`：サーバーだけで動くモジュール。Effect のプログラムを `makeRunHandler` で実行して loader に渡す
- `*.tsx`：画面の部品
- それ以外の `.ts`：部品とサーバーモジュールの両方が読むモジュール

どこに何を置くかの決まりは、[AGENTS.md](./AGENTS.md) の Rules と `.claude/hooks/guidance/data-fetching.md` の Layers にあります。

## 占いの計算について

- 日付は日本時間の暦日として扱い、実行する環境のタイムゾーンに左右されません。出生時刻は入力しないので、節入りや星座の境目は「その日の 0 時〜24 時のどこかで境界をまたぐか」で判定します。
- 天文計算（太陽・月の位置、新月、節気）は [astronomy-engine](https://github.com/cosinekitty/astronomy)（MIT License）を使います。
- 漢字の画数は [KANJIDIC2](https://www.edrdg.org/wiki/index.php/KANJIDIC_Project)（© EDRDG、CC BY-SA 4.0）から作った `src/domain/fortune/data/kanji-strokes.json` を引きます。作り直すときは `python3 scripts/build-kanji-strokes.py <kanjidic2.xml.gz> src/domain/fortune/data/kanji-strokes.json` を実行します。辞書にない字は、フォームで画数を入力してもらいます。
- 対応する生年月日は 1900 年 1 月 1 日から今日までです。
- 姓と名は漢字（々を含む）だけを受け付けます。ひらがな・カタカナ・英字・数字・記号・空白は入力エラーになります。

## 次に読むもの

| 知りたいこと | 読むもの |
| --- | --- |
| デプロイ、ロールバック、シークレット | [docs/DEPLOYMENT.md](./docs/DEPLOYMENT.md) |
| このリポジトリの元になったテンプレートとの関係 | [docs/FORKING.md](./docs/FORKING.md) |
| AI エージェントで開発するときの決まり | [AGENTS.md](./AGENTS.md) と `.claude/` |

## 困ったとき

- `bun run dev` を起動していない間にページやルート（`src/pages/`・`src/routes/` のファイル）を足したり消したりしたときは、`bun run check` の前に `bun run generate-void` を実行してください。`.void/` にある URL の型を作り直します。
- portless を通さずに起動するときは `PORTLESS=0 bun run dev` を使います。`http://localhost:5173` で開きます。
- HTTPS で開くときは `bun run dev:https` を使います（443 番を使うので管理者権限が要ります）。HTTP と HTTPS を切り替える前に `bunx portless proxy stop` を実行してください。
- worktree では URL にブランチ名の末尾が付きます（ブランチ `fix-ui` なら `http://fix-ui.saikyo-uranai.localhost:1355`）。
- mise を使わないときは、`package.json` の `engines.node` を満たす Node と、`mise.toml` の版の Bun を入れてください。

## 技術スタック

- フレームワーク: [Void](https://void.cloud) の Void Pages と `@void/react`（React 19）。データはページの loader が読む
- サーバー側の処理: [Effect](https://effect.website) v4（機能の `*.server.ts` と `src/data/`）
- 言語: TypeScript 7.1（beta）。型を使う lint と型検査は [tsrs](https://github.com/oxc-project/tsrs) が受け持つ
- スタイル: Tailwind CSS v4、shadcn/ui
- ホスティング: Cloudflare Workers（[Void](https://void.cloud) でデプロイ）
- 検査とテスト: Vite+（oxlint・oxfmt）、Vitest（ファイルごとにブランチカバレッジ 100%）、Mootant（ミューテーションテスト）、fallow（使われていないコードと重複の検出）、React Doctor
- パッケージマネージャー: Bun
