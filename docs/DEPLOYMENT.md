# デプロイ・ロールバック・シークレット運用

Cloudflare **Workers** へのデプロイと、その後の切り戻し・秘密情報の更新手順。
デプロイは [Void](https://void.cloud) が受け持つ。Worker の名前と互換性の設定は
`void.config.ts` に書いてある。このアプリはデータベースもストレージも使わないので、
Void がコードの import から推測するリソースは無い。初回のデプロイが Worker を作り、
その情報を `void.lock.json` に書く。

本番は Custom Domain の https://uranai.imaim.ai で公開している。ドメインは
`void.config.ts` の `cloudflare.routes` に書いてあり、`imaim.ai` のゾーンは
デプロイ先と同じ Cloudflare アカウントにある。

## デプロイ

```bash
bunx void connect --platform cloudflare   # チェックアウトごとに一度。デプロイ先を Cloudflare に決めてログインする
bun run deploy                            # void deploy --platform cloudflare を実行する
```

デプロイ先は Cloudflare に直接と決めてあり、`package.json` の `deploy` が
`--platform cloudflare` を付ける。Worker の名前とアカウントは `void.config.ts` と
`void.lock.json` から決まる。`void.lock.json` はコミットしてあり、別のマシンや CI から
デプロイするときも同じ Worker に届く。ただし `void.lock.json` はデプロイ先を引き継がない。

`void connect` が選んだデプロイ先は `.void/project.json` に保存される。`void secret` と
`void project logs` はデプロイ先をこのファイルから読み、`--platform` を受け付けない。
`.void/` は gitignore の対象なので、初回のデプロイをしたチェックアウトの外（別のマシン、
CI、新しい worktree）にはこのファイルが無い。`bun run deploy` はこのファイルが無くても
動くが、`void secret` と `void project logs` を使う前には `void connect --platform cloudflare`
を実行する。CI など非対話のシェルでは、`CLOUDFLARE_API_TOKEN` と、トークンが複数の
アカウントに届くときは `CLOUDFLARE_ACCOUNT_ID` を置いてから実行する
（`node_modules/void/docs/reference/cli/auth.md`、`reference/cli/secrets.md`）。

デプロイ前に確認すること:

- `bun run check` と `bun run test` が通っている
- `src/env.ts` を足して秘密情報を宣言したときは、本番の値が `void secret put` で
  登録してある（下記）。`void deploy` は `src/env.ts` が必須とする値がデプロイ先に無いと止まる

Void に移る前のデプロイ方法で作った Worker は引き継がない。Void は新しい
Worker を作り、古いものはアカウントに残る。消すときは `cf` で消す。

```bash
bunx cf workers delete <Worker の名前>
```

アカウントに届くので、モデルは実行しない。

## ログ

`void project logs` がデプロイ済み Worker のログを読む。

```bash
bunx void project logs --level error
```

Void のプラットフォームにデプロイしたときは `--range 12h` のように過去の範囲を
選べる（最大 `7d`）。Cloudflare に直接デプロイしたときは、`void.config.ts` の名前の
Worker を流し続けるだけで履歴は読めない。このコマンドはアカウントに届くので、
モデルは実行しない。ログからローカルで再現するまでの手順は
`.claude/skills/prod-logs/SKILL.md` にある。

【要確認】Void が Worker の Workers Logs（`observability`）を有効にするかは
確かめていない。有効なら、`cf` の `bunx cf observability tail`（流れてくるイベント）と
`bunx cf o11y telemetry query`（問い合わせ）か、プロジェクト MCP `cloudflare-observability` からも読める。

- Cursor: `.cursor/mcp.json`。初回は Cloudflare の OAuth。ツールは
  `query_worker_observability`、`observability_keys`、`observability_values`
- Claude Code: 同じ URL を `.mcp.json` に `type: http` で置いてある。初回は
  セッションでプロジェクト MCP を承認する

`bun run dev` では同じ `console.error` が開発サーバのターミナルに出る。クライアントへ
返す失敗メッセージは固定文のままで、スタックはログ側にだけ残る。

## ロールバック

```bash
bunx void project rollback             # 直前のデプロイへ戻す
bunx void project rollback <deployId>  # 指定したデプロイへ戻す
```

Cloudflare に直接デプロイしたときで、保存したデプロイ先と違う場合は
`--platform cloudflare` を付ける。【要確認】このリポジトリではまだ一度も実行していない。

ロールバックが戻すのは Worker のコードと設定だけで、このアプリはそれ以外の状態を
持たない。

## 秘密の渡し方

このアプリは今のところ秘密情報を読まないので、`src/env.ts` は無い。Worker が読む
秘密情報を足すときは `src/env.ts` に名前を宣言し、本番の値は名前だけを渡して登録して、
値は伏せ字のプロンプトに入力する。

```bash
bunx void secret put <名前>
bunx void secret list   # 登録済みの名前だけを表示する。値は表示しない
```

`void secret put` は `src/env.ts` が宣言していない名前を
`secret: <名前> is not declared in env.ts.` で断る。

**値をコマンドラインに書かないこと。** `void secret put NAME=値` の形は、既定の
シェルでは実値がヒストリファイルに残る。秘密は一時的にもファイルへ書かない。

`void deploy` はローカルの `.env` の値をアップロードせず、ビルドは `.env` の `VITE_*` を使わない（`node_modules/void/docs/guide/env-vars.md`）。ただし `bun run deploy` は Bun を通すので、`.env` の値はデプロイのプロセスの環境変数に入る。Void はビルド時の `VITE_*` をその環境変数から読むので、開発だけで使う `VITE_*` は `.env` に置かないこと。この経路で値がビルドに入るかは確かめていない【要確認】。

## シークレットのローテーション

`src/env.ts` が宣言している値は、`void secret put <名前>` で新しい値を登録して替える。
新しい値は登録した時点で Worker に反映される【要確認】。手順は「新しい値を登録
→ 動作確認 → 発行元で旧い値を失効」の順にする。逆順にすると、失効から反映までの間、
その値を読む処理が失敗する。

ローカル開発用の値はルートの `.env`（gitignore 済み・エージェントからの読み取りも
拒否設定）に置く。本番の値をローカルに置く運用にはしない。

## 互換性の日付

`void.config.ts` の `worker.compatibility_date` は**Void が同梱する `workerd` が対応する
日付以下**に固定する。今日の日付に更新しない。`workerd` は `void` の依存として
入るので、`void` を上げるときに一緒に上がる。上限は日付を設定して `bun run dev` を
走らせ、対応日付を名指しするエラーを読んで確かめる。
