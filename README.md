<p align="center">
  <img src="icons/icon-128.png" width="80" height="80" alt="Tuck icon">
</p>

<h1 align="center">Tuck — Edge Bookmarks Bar</h1>

<p align="center">
  Move your native Chrome / Brave / Edge bookmarks bar to the screen edge.<br>
  Zero-build, 100% offline, privacy-isolated, crisp at 1x/2x, smooth compositor-only animations.
</p>

<p align="center">
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT-blue.svg" alt="MIT License"></a>
  <img src="https://img.shields.io/badge/Manifest-V3-informational.svg" alt="Manifest V3">
  <img src="https://img.shields.io/badge/network-0%20requests%20(offline)-success.svg" alt="100% Offline">
  <img src="https://img.shields.io/badge/locales-132%20regions%20%7C%2019%20packs-slate.svg" alt="132 Locales">
</p>

<p align="center">
  <strong>English</strong> ·
  <a href="docs/README.zh-CN.md">简体中文</a> ·
  <a href="docs/README.zh-Hant.md">繁體中文</a> ·
  <a href="docs/README.ja.md">日本語</a> ·
  <a href="docs/README.ko.md">한국어</a> ·
  <a href="docs/README.es.md">Español</a> ·
  <a href="docs/README.fr.md">Français</a>
</p>

---

**[Visit the Tuck website](https://ruaridh1014.github.io/tuck/)** · **[Download the signed CRX](https://github.com/Ruaridh1014/tuck/releases/latest)**

## Screenshots

| Edge bookmarks bar | New Tab |
| --- | --- |
| <a href="docs/screenshots/01-sidebar-cascade.png"><img src="docs/screenshots/01-sidebar-cascade.png" width="400" alt="English sidebar with open cascading bookmark folders"></a> | <a href="docs/screenshots/02-newtab-home.png"><img src="docs/screenshots/02-newtab-home.png" width="400" alt="English New Tab with shortcuts, clock, and date"></a> |
| **Customize Home** | **Settings live preview** |
| <a href="docs/screenshots/03-newtab-customize.png"><img src="docs/screenshots/03-newtab-customize.png" width="400" alt="English Customize Home drawer"></a> | <a href="docs/screenshots/04-options-live-preview.png"><img src="docs/screenshots/04-options-live-preview.png" width="400" alt="English Settings page with an interactive sidebar preview"></a> |

## Features

- **Works everywhere — including New Tab & restricted pages**
  - **Web pages (`http/https`)**: Minimal closed Shadow DOM edge trigger + isolated extension-origin `iframe` (`use_dynamic_url: true`). Slides smoothly over the page without shifting host layouts; level 2+ cascading menus float freely above page content.
  - **New Tab page**: Chrome-native minimal offline Home featuring your default search engine (`chrome.search.query`), circular shortcuts (*Most visited* or *My shortcuts* with drag reorder & undo), custom local wallpapers (`IndexedDB`), unified Clock & Date block (size, 6 positions, color, global formats), and a real ON/OFF switch via conditional tab redirect (no forced `chrome://newtab-footer` bar).
  - **Restricted pages** (`chrome://settings`, `brave://settings`, extensions, Web Store): Click the toolbar icon or press **`Alt + Shift + B`** to open the native `chrome.sidePanel` fallback.
- **Native Bookmarks Bar semantics**
  - Displays level-1 Bookmarks Bar items by default, plus *Other Bookmarks* separated by a hairline divider when non-empty.
  - Click a folder for cascading level-2 flyouts; hover subfolders inside open menus for level 3+ with automatic inward/flip positioning.
  - Full mouse & modifier parity (left click, middle / `Cmd/Ctrl + click`, `Shift + click`, open-all confirmation for >15 tabs), complete context menus, drag-and-drop reordering & moving into folders, and keyboard navigation (`↑` / `↓` / `→` / `←` / `Enter` / `Esc`).
- **Customizable layout & live preview**
  - Dock **Left** or **Right** (in auto-hide mode, swapping sides holds open for **2 seconds** before collapsing).
  - **Auto-hide** slide-out drawer or **Pinned slim rail** (`46px` icons-only or icons + titles).
  - Drag the inner edge to resize (**`160–480px`**), double-click to reset (**`216px`**).
  - Adaptive system colors (`Canvas` / `CanvasText` / `AccentColor`) plus optional custom sidebar color picker.
  - The Settings page mounts a **live interactive sidebar** right on the edge so every tweak updates instantly.
- **Global i18n (100% offline)**
  - **132** country & region BCP 47 entries (regional entries always prefixed with country name, e.g. `China · Taiwan`, `Canada · Quebec`, `Spain · Catalonia`) with **19** complete hand-crafted UI message packs and full **RTL** layout support (Arabic, Hebrew, Persian, Urdu).
  - Integrated **searchable language dropdown** with keyboard navigation and big-tech BCP 47 auto-negotiation on first install.
- **Performance, sharpness & strict privacy**
  - Zero frameworks, zero build step, zero background polling, zero idle full-screen blockers.
  - Lazy background-tab iframe loading (only preloads on visible tabs).
  - Crisp `1x` & `2x` rendering (`transform: none` at rest, no `backdrop-filter`, no permanent `will-change`, DPR-aware local `_favicon`).
  - Smooth compositor-only animations (`transform` / `opacity`) honoring `prefers-reduced-motion: reduce`.
  - Strict CSP `connect-src 'none'`, zero `innerHTML` / `eval`, and `javascript:` bookmarklets blocked from direct execution.

<p align="center">
  <img src="docs/icon-preview-sheet.png" width="520" alt="Tuck icon preview sheet">
</p>

## Installation

The [latest release](https://github.com/Ruaridh1014/tuck/releases/latest) includes a signed `.crx` for browsers that permit local CRX installation. On desktop Chrome for macOS or Windows, use the unpacked installation below for this GitHub release.

1. Clone the repository:
   ```bash
   git clone https://github.com/Ruaridh1014/tuck.git
   ```
2. Open `chrome://extensions` (or `brave://extensions` / `edge://extensions`).
3. Enable **Developer mode**.
4. Click **Load unpacked** and select the folder containing `manifest.json`.
5. *(Optional)* Press **`Cmd + Shift + B`** (`Ctrl + Shift + B` on Windows/Linux) to hide the browser's top bookmarks bar.
6. *(Optional)* Customize the **`Alt + Shift + B`** Side Panel shortcut at `chrome://extensions/shortcuts`.

## Packaging for Chrome Web Store

```bash
bash scripts/package.sh --chrome-web-store
```

The Chrome Web Store package keeps the browser’s native New Tab page and opens Tuck Home from Settings. It includes the extension files, localized names and summaries, and the MIT license. The [store copy](store/listing.md) contains the detailed descriptions for the dashboard.

Run `bash scripts/package.sh` to package the GitHub edition with its optional automatic New Tab routing.

## Permissions

| Permission | Purpose |
| --- | --- |
| `bookmarks` | Read, create, edit, reorder, and delete local bookmarks |
| `favicon` | Read cached site icons locally via Chromium's `/_favicon/` API (no network) |
| `search` | Delegate the centered New Tab search box to your browser's default search engine |
| `storage` | Store preferences and custom shortcuts locally in `chrome.storage.local` |
| `sidePanel` | Native Side Panel fallback on restricted browser pages |
| `topSites` | Show local most-visited shortcuts on the New Tab page |
| `tabs` | Open bookmarks, conditionally redirect new tabs, and bookmark the active page |
| `http://*/*`, `https://*/*` | Mount the minimal edge trigger and isolated `iframe` sidebar on regular pages |

## Privacy & Security

Read the full **[Privacy Policy](docs/privacy.md)**.
In short: Tuck makes **zero external network requests**, contains no analytics/telemetry, never reads host page DOM or cookies, and keeps all source code readable without bundling or obfuscation.

## Known Limitations

- Chromium extensions cannot read Brave's native Shields counter or fetch browser themes (`chrome.theme` is Firefox-only); use the optional *Custom Sidebar Color* picker in Settings if you use a custom browser theme.
- If a white browser footer bar appears at the bottom of a New Tab page, right-click the bar to hide it (or toggle *Use Tuck Home* off in Customize / Settings to restore the browser's default New Tab page).
- `javascript:` bookmarklets are blocked from running directly for security (right-click to copy the URL).
- Restricted internal pages (`chrome://settings`, Web Store, etc.) disallow content scripts; use the toolbar icon or `Alt + Shift + B` instead.

## Documentation

- [SPEC.md](SPEC.md) — Architecture & product decisions
- [AGENTS.md](AGENTS.md) — Engineering constraints
- [CONTRIBUTING.md](CONTRIBUTING.md) — How to contribute
- [docs/privacy.md](docs/privacy.md) — Privacy policy (English / 中文)

## License

[MIT](LICENSE) © 2027 Ruaridh1014
