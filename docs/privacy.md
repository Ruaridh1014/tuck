# Tuck — Privacy Policy / 隐私政策

Effective Date / 生效日期: 2027-01-01

## English

**Tuck — Edge Bookmarks Bar does not collect, store, transmit, or sell any personal or browsing data to any external server.**

Everything runs 100% locally and offline in your browser:

1. **Zero network requests**: `manifest.json` enforces `connect-src 'none'` in its Content Security Policy, blocking all outbound network traffic at the browser engine level.
2. **No analytics or telemetry**: No tracking SDKs, ads, remote fonts, CDNs, or third-party scripts.
3. **Host page & bookmark isolation**:
   - `content.js` only mounts a closed Shadow DOM edge trigger strip and an isolated extension-origin `iframe` (`use_dynamic_url: true`). It never reads host page DOM, forms, cookies, or browsing history.
   - Bookmarks are accessed solely inside the extension context via `chrome.bookmarks` to render your sidebar.
4. **Local favicons**: Site icons come exclusively from Chromium's built-in `/_favicon/` local cache and are never exposed to host pages or fetched from third-party icon servers.
5. **Local settings & wallpapers**: Preferences and custom shortcuts live only in `chrome.storage.local`; uploaded wallpapers live only in local `IndexedDB`.
6. **Search & New Tab**: The Home search box delegates solely to your browser's configured default search engine via `chrome.search.query`. New Tab override uses conditional tab redirection (easily disabled to restore your default New Tab page).
7. **Open-source auditability**: All source files are plain, readable HTML / CSS / JavaScript with no bundling or obfuscation.

### Permissions

| Permission | Purpose |
| --- | --- |
| `bookmarks` | Read, create, edit, reorder, and delete local bookmarks |
| `favicon` | Read cached site icons locally via Chromium's `/_favicon/` API |
| `search` | Invoke your browser's default search engine from the Home search box |
| `storage` | Persist preferences and custom shortcuts in `chrome.storage.local` |
| `sidePanel` | Native Side Panel fallback on restricted browser pages |
| `topSites` | Display local most-visited shortcuts on the New Tab page |
| `tabs` | Open bookmarks, conditionally redirect new tabs, and bookmark the active page |
| `http://*/*`, `https://*/*` | Mount the minimal edge trigger and isolated `iframe` sidebar |

---

## 简体中文

**Tuck 折签（Tuck — Edge Bookmarks Bar）不收集、不存储、不传输任何个人数据或浏览数据到任何外部服务器。**

所有功能 100% 在您的浏览器本地离线运行：

1. **零网络请求**：`manifest.json` 强制启用 `connect-src 'none'`，从浏览器引擎层面阻断一切对外联网。
2. **无分析与埋点**：不包含任何统计 SDK、广告、远程字体、CDN 或第三方脚本。
3. **数据与宿主页隔离**：`content.js` 仅挂载关闭式 Shadow DOM 边缘热区与隔离扩展源 `iframe`（启用 `use_dynamic_url: true`），绝不读取网页正文、表单、Cookie 或浏览历史。
4. **本地图标缓存**：网站图标仅来自 Chromium 内置 `/_favicon/` 本地缓存，不向第三方服务器发请求且不暴露给宿主页。
5. **本地设置与壁纸**：偏好与快捷方式仅保存于本机 `chrome.storage.local`；自定义壁纸仅保存于本机 `IndexedDB`。
6. **搜索与动态主页**：主页搜索框仅通过官方 `chrome.search.query` 调用默认搜索引擎；新标签页采用可开关的条件跳转。
7. **源码可审计**：全部为原生可读 HTML / CSS / JavaScript，零打包混淆。
