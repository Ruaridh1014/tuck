<p align="center">
  <img src="../icons/icon-128.png" width="80" height="80" alt="Tuck icon">
</p>

<h1 align="center">Tuck — サイドブックマークバー</h1>

<p align="center">
  Chrome / Brave / Edge の標準ブックマークバーを画面の端へスマートに移動。<br>
  ビルド不要・100% オフライン・プライバシー隔離・1x/2x くっきり表示・滑らかな合成レイヤーアニメーション。
</p>

<p align="center">
  <a href="../LICENSE"><img src="https://img.shields.io/badge/license-MIT-blue.svg" alt="MIT License"></a>
  <img src="https://img.shields.io/badge/Manifest-V3-informational.svg" alt="Manifest V3">
  <img src="https://img.shields.io/badge/network-0%20requests%20(offline)-success.svg" alt="100% Offline">
  <img src="https://img.shields.io/badge/locales-132%20regions%20%7C%2019%20packs-slate.svg" alt="132 Locales">
</p>

<p align="center">
  <a href="../README.md">English</a> ·
  <a href="README.zh-CN.md">简体中文</a> ·
  <a href="README.zh-Hant.md">繁體中文</a> ·
  <strong>日本語</strong> ·
  <a href="README.ko.md">한국어</a> ·
  <a href="README.es.md">Español</a> ·
  <a href="README.fr.md">Français</a>
</p>

---

## スクリーンショット

スクリーンショットは英語表示です。

| サイドブックマークバー | 新しいタブ |
| --- | --- |
| <a href="screenshots/01-sidebar-cascade.png"><img src="screenshots/01-sidebar-cascade.png" width="400" alt="英語表示のサイドバーと階層型ブックマークメニュー"></a> | <a href="screenshots/02-newtab-home.png"><img src="screenshots/02-newtab-home.png" width="400" alt="ショートカットと時計、日付がある英語表示の新しいタブ"></a> |
| **ホームのカスタマイズ** | **設定のリアルタイムプレビュー** |
| <a href="screenshots/03-newtab-customize.png"><img src="screenshots/03-newtab-customize.png" width="400" alt="英語表示のホームカスタマイズパネル"></a> | <a href="screenshots/04-options-live-preview.png"><img src="screenshots/04-options-live-preview.png" width="400" alt="操作できるサイドバーのプレビュー付き英語設定画面"></a> |

## 主な機能

- **全画面対応**：通常のウェブページは閉じた Shadow DOM のエッジトリガー＋隔離拡張 `iframe`（`use_dynamic_url: true`）で動作。新しいタブは Chrome 風のミニマルなオフラインホーム（`chrome.search.query` 既定検索、よく使うサイト / カスタムショートカット、ローカル `IndexedDB` 壁紙、統合時計＆日付、標準タブへ戻せるスイッチ付き）。設定画面などの制限ページではツールバーアイコンまたは **`Alt + Shift + B`** で標準 `sidePanel` を表示します。
- **標準ブックマークバーと同じ操作感**：第 1 階層と空でない「その他のブックマーク」を表示し、クリックで 2/3 階層カスケードメニューを展開。中クリック／修飾キー、右クリックメニュー、ドラッグ並べ替え、キーボード操作に完全対応。
- **リアルタイムプレビューとカスタマイズ**：左右切替（自動非表示時は切替先に **2 秒間** 留まります）、自動非表示／常時固定（`46px` アイコンのみ・アイコン＋タイトル）、ドラッグ幅調整（**`160–480px`**・ダブルクリックで `216px`）、システム色連動＋カスタム背景色。
- **世界 132 地域・19 言語パック（完全オフライン）**：国名プレフィックス付きの地域表記、RTL 対応、検索内蔵ドロップダウン、初回起動時の BCP 47 自動判定。
- **高速・高精細・高プライバシー**：フレームワーク不要、バックグラウンドタブの遅延ロード、`backdrop-filter`・常駐 `will-change` なし、CSP `connect-src 'none'`、ゼロ `innerHTML` / `eval`、`javascript:` ブックマークレットの直接実行をブロック。

<p align="center">
  <img src="icon-preview-sheet.png" width="520" alt="Tuck icon preview">
</p>

## インストール

[GitHub の最新リリース](https://github.com/Ruaridh1014/tuck/releases/latest)には、ローカルの CRX をインストールできるブラウザ向けの署名済み `.crx` が含まれています。macOS または Windows の Chrome では、以下の手順でソースを読み込んでください。

1. `git clone https://github.com/Ruaridh1014/tuck.git` を実行します。
2. `chrome://extensions`（または `brave://extensions`）を開き、**デベロッパーモード** を有効化。
3. **パッケージ化されていない拡張機能を読み込む** から `manifest.json` が入っているフォルダを選択。
4. *（任意）* **`Cmd + Shift + B`**（Windows/Linux は `Ctrl + Shift + B`）で上部の標準ブックマークバーを非表示にできます。

## パッケージ作成

```bash
bash scripts/package.sh
```

## プライバシーとライセンス

[プライバシーポリシー](privacy.md) · [CONTRIBUTING.md](../CONTRIBUTING.md) · [MIT License](../LICENSE) © 2027 Ruaridh1014
