<p align="center">
  <img src="../icons/icon-128.png" width="80" height="80" alt="Tuck icon">
</p>

<h1 align="center">Tuck 折簽 — 側邊書籤列</h1>

<p align="center">
  把 Chrome / Brave / Edge 原生書籤列優雅地移至螢幕側邊。<br>
  零建置相依、100% 離線執行、隱私隔離、1x/2x 清晰渲染、流暢合成層動畫。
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
  <strong>繁體中文</strong> ·
  <a href="README.ja.md">日本語</a> ·
  <a href="README.ko.md">한국어</a> ·
  <a href="README.es.md">Español</a> ·
  <a href="README.fr.md">Français</a>
</p>

---

## 介面截圖

截圖使用英文介面。

| 側邊書籤列 | 新分頁 |
| --- | --- |
| <a href="screenshots/01-sidebar-cascade.png"><img src="screenshots/01-sidebar-cascade.png" width="400" alt="英文側邊書籤列及多層資料夾選單"></a> | <a href="screenshots/02-newtab-home.png"><img src="screenshots/02-newtab-home.png" width="400" alt="顯示捷徑、時鐘與日期的英文新分頁"></a> |
| **自訂首頁** | **設定頁即時預覽** |
| <a href="screenshots/03-newtab-customize.png"><img src="screenshots/03-newtab-customize.png" width="400" alt="英文自訂首頁側邊面板"></a> | <a href="screenshots/04-options-live-preview.png"><img src="screenshots/04-options-live-preview.png" width="400" alt="含互動式側邊預覽的英文設定頁"></a> |

## 核心特色

- **全場景覆蓋**：一般網頁採用關閉式 Shadow DOM 邊緣熱區 + 隔離擴充功能 `iframe`（`use_dynamic_url: true`）；新分頁提供 Chrome 同款極簡離線首頁（支援 `chrome.search.query`、常用網站 / 自訂捷徑拖曳與復原、本機 `IndexedDB` 桌布、統一時鐘與日期、可隨時切換回原生首頁）；受限系統頁可點工具列圖示或按 **`Alt + Shift + B`** 開啟原生 `sidePanel`。
- **完整還原系統原生書籤列語意**：預設顯示第一層書籤列與非空「其他書籤」，點擊展開二/三級級聯選單、自動反向防裁切，支援中鍵/修飾鍵、完整右鍵選單、拖曳排序與鍵盤導覽。
- **即時預覽與高度自訂**：左右切換（自動隱藏模式下於另一側停留 **2 秒**）、貼邊隱藏或常駐細列（`46px` / 圖示+標題）、拖曳調整寬度（**`160–480px`**，連按兩下恢復 `216px`）、系統自適應色彩與自訂底色吸色器。
- **全球多語言（100% 離線）**：內建 **132** 個國家/地區 BCP 47 選項（地區項統一標註所屬國家）、**19** 套完整語言包與 **RTL** 排版，搜尋框內嵌於下拉選單中，初始語言依瀏覽器偏好自動協商。
- **效能與隱私安全**：零框架、零輪詢、背景分頁延遲載入 `iframe`、`transform: none` 保持 `1x` 銳利顯示、CSP `connect-src 'none'`、零 `innerHTML` / `eval`、阻擋 `javascript:` 指令碼書籤直接執行。

<p align="center">
  <img src="icon-preview-sheet.png" width="520" alt="Tuck 圖示預覽">
</p>

## 本機安裝

[GitHub 最新發行版](https://github.com/Ruaridh1014/tuck/releases/latest)提供已簽署的 `.crx`，適用於允許安裝本機 CRX 的瀏覽器。macOS 或 Windows 上的 Chrome 使用者可依下列步驟載入原始碼。

1. 執行 `git clone https://github.com/Ruaridh1014/tuck.git`。
2. 開啟 `chrome://extensions`（或 `brave://extensions` / `edge://extensions`）。
3. 啟用右上角 **開發者模式**，點擊 **載入未封裝項目** 並選擇 包含 `manifest.json` 的資料夾。
4. *（選用）* 按 **`Cmd + Shift + B`**（Windows/Linux 為 `Ctrl + Shift + B`）隱藏瀏覽器頂部書籤列。

## 打包

```bash
bash scripts/package.sh
```

## 隱私與授權

詳見 [隱私政策](privacy.md) 與 [CONTRIBUTING.md](../CONTRIBUTING.md)。以 [MIT](../LICENSE) 授權釋出 © 2027 Ruaridh1014。
