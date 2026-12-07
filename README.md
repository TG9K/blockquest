# BlockQuest — ブロックプログラミング学習教材（モックアップ）

**▶ デモ： https://tg9k.github.io/blockquest/**

Code.org のようなブロックプログラミング学習プラットフォームの画面モックアップです。
すべて静的な HTML / CSS / JavaScript で、ビルド不要です。問題ページは
[Blockly](https://developers.google.com/blockly) を CDN から読み込んで動作します。

> [!IMPORTANT]
> **これはデザイン検証用のモックアップです。実在するサービスではありません。**
>
> - 画面に出てくる学校名・先生・児童・メールアドレス・クラスコードは、すべて架空のサンプルです。
> - サーバーはありません。ログインフォームは認証を行わず、入力した内容はブラウザの
>   `localStorage` に保存されるだけで、どこにも送信されません。
> - 本物のパスワードや個人情報は入力しないでください。

## 動かし方

### 1. ファイルを直接開く（いちばん簡単）

`index.html` をダブルクリックしてブラウザで開くだけで動きます。
Blockly を CDN から読み込むため、インターネット接続が必要です。

### 2. ローカルサーバーを起動する

このフォルダ（`blockquest/`）の中で実行する場合：

```bash
python -m http.server 8123
```

親フォルダ（`Claudo_made/`）から実行する場合：

```bash
python -m http.server 8123 --directory blockquest
```

Node.js を使う場合（`Claudo_made/` で実行）：

```bash
npx serve blockquest -l 8123
```

起動したらブラウザで `http://localhost:8123/` を開きます。
サーバーを止めるときは、起動したターミナルで `Ctrl + C` を押してください。

ポート 8123 がすでに使われている場合は、別の番号（例：8124）に変えて実行します。

### 3. Claude Code のプレビュー機能から起動する

`Claudo_made/.claude/launch.json` に `blockquest` という設定を用意してあります。
プレビューを開くと上記のサーバーが自動で起動します。

## 画面構成

| ファイル | 役割 |
| --- | --- |
| `index.html` | ホームページ。ヒーロー、特徴、人気コース、先生向け訴求、CTA |
| `login.html` | ログイン／サインアップ。児童生徒（クラスコード＋絵文字パスワード）と先生（メール／SSO）を切り替え |
| `courses.html` | コース選択。学年・レベルでの絞り込み、「つづきから」 |
| `course.html` | コース詳細。レッスンとステージ一覧、進捗、先生向け資料 |
| `puzzle.html` | **問題ページ（Blockly）**。迷路パズル、実行・一歩ずつ・コード表示、★判定 |
| `classes.html` | クラスの編成と管理。名簿、進捗マトリクス、クラス設定、CSV取り込み |
| `teacher.html` | 教師アカウント。ダッシュボード、課題の割り当て、プロフィール／通知／セキュリティ |
| `admin.html` | 学校の管理ページ。先生アカウント、クラス一覧、ライセンス、データ／プライバシー設定 |

共通ファイル：

- `assets/css/style.css` — デザインシステム（色・タイポ・ボタン・カード・テーブル等）
- `assets/js/data.js` — コース／ステージ定義、クラス・児童生徒・教職員のダミーデータ
- `assets/js/common.js` — ヘッダー／フッター描画、擬似ログイン、進捗の保存
- `assets/js/puzzle.js` — Blockly のブロック定義、コード生成、迷路シミュレーター

## 問題ページのしくみ

1. `data.js` の `LEVELS` にステージを定義します。

   ```js
   'maze:l1': [{
     title: 'まっすぐ すすもう',
     desc: '説明文',
     grid: ['#######', '#S...G#', '#######'],  // # 壁 / . 道 / S 開始 / G ゴール / * ジェム
     dir: 'E',                                  // 開始時の向き E S W N
     blocks: ['bq_move', 'bq_turn'],            // 使えるブロック
     maxBlocks: 6,                              // 使用上限（Blockly が自動で制限）
     ideal: 4                                   // ★3 の目安ブロック数
   }]
   ```

2. Blockly のワークスペースから JavaScript を生成し、`move()` `turn()` `collect()`
   `path()` `notGoal()` `gemHere()` を差し替えた関数として実行します。
   実行中の状態をフレームとして記録し、あとからアニメーション再生します。
   無限ループは 600 ステップで打ち切ります。

3. 生成コードには `STATEMENT_PREFIX` でハイライト命令を差し込んでいるため、
   「一歩ずつ」実行すると動作中のブロックが光ります。

### カスタムブロック

| ブロック | 表示 | 生成コード |
| --- | --- | --- |
| `bq_move` | まえに すすむ | `move()` |
| `bq_turn` | 右／左に まがる | `turn('right')` |
| `bq_collect` | ジェムを あつめる | `collect()` |
| `bq_repeat` | N かい くりかえす | `for (...)` |
| `bq_while_goal` | ゴールに つくまで くりかえす | `while (notGoal())` |
| `bq_if_path` | もし 前／左／右 に みちが あるなら | `if (path('ahead'))` |
| `bq_if_else` | もし〜なら／でなければ | `if ... else` |
| `bq_if_gem` | もし ジェムが あるなら | `if (gemHere())` |

新しいブロックを足すときは `puzzle.js` の `BLOCK_DEFS`、`CATEGORY_OF`、
`registerGenerators()` の3か所に追記し、シミュレーターの `api` に実装を足します。

## データの保存について

モックアップのため、バックエンドはありません。以下はブラウザの `localStorage` に保存されます。

- `bq_user` — 擬似ログイン中のユーザー
- `bq_progress` — ステージごとの獲得★
- `bq_ws_<コース>_<レッスン>_<ステージ>` — 作りかけのブロック
- `bq_classes` — クラスと名簿（クラス管理での追加・削除が反映されます）

ログインフォームや招待メールなどは実際には送信されません。

## 今後の実装で必要になるもの

- 認証（学校アカウント、Google Classroom / Microsoft 365 連携）と権限管理
- 学習ログの保存 API と、クラス進捗の集計
- 児童生徒の個人情報の取り扱い（保存期間、書き出し、卒業時のアーカイブ）
- 迷路以外のコース（アーティスト、ゲーム、データ、Web、AI）のステージ実装

## 公開（GitHub Pages）

`main` ブランチの内容がそのまま公開されます。ファイルを変更して push すれば、
1〜2分後にデモサイトへ反映されます。

```bash
git add -A
git commit -m "ステージを追加"
git push
```

Jekyll の処理を通さないため、リポジトリ直下に空の `.nojekyll` を置いています。

## 使用しているもの

- **[Blockly](https://developers.google.com/blockly)** 13.2.1 — Google, Apache License 2.0。
  CDN（unpkg）から読み込み、バージョンを固定しています。
- **[M PLUS Rounded 1c](https://fonts.google.com/specimen/M+PLUS+Rounded+1c)** — SIL Open Font License。
  Google Fonts から読み込んでいます。

CSS フレームワークや UI テンプレートは使っていません。
Code.org の教材・カリキュラム・画像は一切使用しておらず、画面構成を参考にした独自実装です。
