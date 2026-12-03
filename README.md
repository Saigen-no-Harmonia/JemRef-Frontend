# JemRef Frontend

和文文献に特化した文献管理サービス **JemRef** のフロントエンドです（ベータ版）。

書誌情報を登録・検索・整理し、日本の人文系で一般的な出典表記（`著者『書名』出版社、2022年。` など）で表示します。

## 技術スタック

| 分類 | 使用技術 |
|---|---|
| フレームワーク | Next.js 16（App Router / Server Components / Server Actions） |
| UI | React 19, Tailwind CSS 4, [melta-ui](./melta-ui) |
| 認証 | Firebase Authentication（Google ログインのみ） |
| バリデーション | Zod |
| デプロイ | Vercel（GitHub Actions 経由） |

データは別リポジトリの Backend API（デプロイ済み）から取得します。

## セットアップ

### 必要環境

- Node.js 24 系

### 手順

```bash
npm install
npm run dev
```

開発サーバは `--experimental-https` 付きで起動するので、<https://localhost:3000> を開いてください。

## スクリプト

| コマンド | 内容 |
|---|---|
| `npm run dev` | 開発サーバ（HTTPS） |
| `npm run build` | 本番ビルド |
| `npm run start` | ビルド済みアプリの起動 |
| `npm run lint` | ESLint |

## ディレクトリ構成

```
app/          ルーティングのみ。(app)/ 以下が認証必須ページ
features/     機能単位のモジュール（auth / records / maintenance）。外からは index.ts 経由で参照
lib/          外部依存・インフラ層（API クライアント、Firebase、セッション Cookie）
components/   アプリ全体で使う UI 部品
types/        API のスキーマと型
proxy.ts      認証ガード（Cookie の有無だけを見る）
```

## 認証の仕組み（概要）

1. クライアントで Firebase の Google ログイン（`signInWithRedirect`）を行い ID トークンを取得
2. ID トークンはサーバ側で httpOnly Cookie（`__Host-idToken`）に保存し、クライアント JS からは触れない
3. Server Component / Server Action が Cookie を読み、`Authorization: Bearer` で Backend に転送
4. `onIdTokenChanged` で更新されたトークンを `/api/session` に送り、Cookie を常に最新に保つ

設計方針・認証フローの詳細・コーディング規約は [CLAUDE.md](./CLAUDE.md) にまとめています。

## デプロイ

`.github/workflows/deploy.yml` で Vercel にデプロイします。

- `main` への push → Production
- `main` 向けの Pull Request → Preview（URL を PR にコメント）

## ライセンス

© 2026 Saigen-no-Harmonia. All rights reserved.

本リポジトリのコード・画像・文章の複製、改変、再配布は許可していません。ただし `melta-ui/` は同梱の [LICENSE](./melta-ui/LICENSE)（MIT）に従います。
