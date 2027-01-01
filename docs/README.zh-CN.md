<p align="center">
  <img src="../icons/icon-128.png" width="80" height="80" alt="Tuck icon">
</p>

<h1 align="center">Tuck 折签 — 侧边书签栏</h1>

<p align="center">
  把 Chrome / Brave / Edge 原生书签栏优雅地搬到屏幕侧边。<br>
  零构建依赖、100% 离线运行、隐私隔离、1x/2x 清晰渲染、丝滑合成层动画。
</p>

<p align="center">
  <a href="../LICENSE"><img src="https://img.shields.io/badge/license-MIT-blue.svg" alt="MIT License"></a>
  <img src="https://img.shields.io/badge/Manifest-V3-informational.svg" alt="Manifest V3">
  <img src="https://img.shields.io/badge/network-0%20requests%20(offline)-success.svg" alt="100% Offline">
  <img src="https://img.shields.io/badge/locales-132%20regions%20%7C%2019%20packs-slate.svg" alt="132 Locales">
</p>

<p align="center">
  <a href="../README.md">English</a> ·
  <strong>简体中文</strong> ·
  <a href="README.zh-Hant.md">繁體中文</a> ·
  <a href="README.ja.md">日本語</a> ·
  <a href="README.ko.md">한국어</a> ·
  <a href="README.es.md">Español</a> ·
  <a href="README.fr.md">Français</a>
</p>

---

## 界面截图

截图使用英文界面。

| 侧边书签栏 | 新标签页 |
| --- | --- |
| <a href="screenshots/01-sidebar-cascade.png"><img src="screenshots/01-sidebar-cascade.png" width="400" alt="英文侧边书签栏及多级文件夹菜单"></a> | <a href="screenshots/02-newtab-home.png"><img src="screenshots/02-newtab-home.png" width="400" alt="带快捷方式、时钟与日期的英文新标签页"></a> |
| **自定义主页** | **设置页实时预览** |
| <a href="screenshots/03-newtab-customize.png"><img src="screenshots/03-newtab-customize.png" width="400" alt="英文自定义主页抽屉"></a> | <a href="screenshots/04-options-live-preview.png"><img src="screenshots/04-options-live-preview.png" width="400" alt="带交互式侧栏预览的英文设置页"></a> |

## 核心特性

- **全场景覆盖（含新标签页与受限内置页）**
  - **普通网页（`http/https`）**：极小关闭式 Shadow DOM 边缘热区 + 隔离扩展源 `iframe`（`use_dynamic_url: true`），贴边滑出不挤动排版，二/三级菜单自由浮出网页上方。
  - **新标签页**：Chrome 原生同款极简离线主页（`chrome.search.query` 默认搜索引擎、常用网站 / 我的快捷方式拖拽排序与撤销、本地 `IndexedDB` 壁纸上传、统一时钟与日期组件、支持真开关恢复原生主页且不触发 `chrome://newtab-footer` 白条）。
  - **受限系统页**（`chrome://settings`、`brave://settings`、扩展管理页、商店）：点击工具栏图标或按 **`Alt + Shift + B`** 呼出原生 `chrome.sidePanel` 兜底。
- **100% 对齐系统原生书签栏逻辑**
  - 默认展示一级书签栏，非空「其他书签」以细分割线隔开置于末尾。
  - 点击展开二级级联浮层，子菜单内悬停自动级联三级/多级，靠近边缘自动反向弹出。
  - 完整鼠标/修饰键行为（左键、中键 / `Cmd/Ctrl + 左键`、`Shift + 左键`、>15 个标签确认）、完整右键菜单、拖拽排序与移入文件夹、键盘导航（`↑` / `↓` / `→` / `←` / `Enter` / `Esc`）。
- **外观实时预览与高度自定义**
  - 左右停靠一键切换（贴边隐藏模式下切换后在新一侧停留 **2 秒**供移入，未移入自动收起）。
  - **贴边隐藏**抽屉或**常驻极细栏**（`46px` 仅图标 / 图标 + 标题）。
  - 直接拖动侧栏内侧边缘调宽（**`160–480px`**），双击恢复 **`216px`**。
  - 自适应系统背景色（`Canvas` / `CanvasText` / `AccentColor`），并提供可选自定义底色吸色器。
  - 设置页内置**真实侧边栏实时预览**，修改即见效果。
- **全球多语言（100% 离线）**
  - 内置 **132** 个国家/地区 BCP 47 选项（地区项统一标注国家前缀，如 `中国 · 台湾（繁体中文）`、`加拿大 · 魁北克（Français）`）、**19** 套完整手写语言包及 **RTL** 布局支持（阿拉伯语等）。
  - 语言搜索集成在下拉框浮层内，支持键盘筛选及大厂同款 BCP 47 自动协商初始化。
- **极致性能、清晰度与隐私安全**
  - 零框架、零构建、零轮询、后台标签页延迟挂载 `iframe`。
  - `1x` / `2x` 锐利文字与按 DPR 匹配的本地图标（静止态 `transform: none`，无 `backdrop-filter`、无常驻 `will-change`）。
  - 合成层平滑动画（`transform` / `opacity`），完整支持 `prefers-reduced-motion: reduce`。
  - CSP 硬性 `connect-src 'none'`，零 `innerHTML` / `eval`，拦截 `javascript:` 脚本书签直接执行。

<p align="center">
  <img src="icon-preview-sheet.png" width="520" alt="Tuck 图标预览">
</p>

## 本地安装

[GitHub 最新发行版](https://github.com/Ruaridh1014/tuck/releases/latest)提供已签名的 `.crx`，适用于允许安装本地 CRX 的浏览器。macOS 或 Windows 上的 Chrome 用户可按下方步骤加载源码。

1. 克隆本仓库：
   ```bash
   git clone https://github.com/Ruaridh1014/tuck.git
   ```
2. 打开 `brave://extensions`（或 `chrome://extensions` / `edge://extensions`）。
3. 开启右上角 **开发者模式**。
4. 点击 **加载已解压的扩展程序**，选择包含 `manifest.json` 的目录。
5. *（可选）* 按 **`Cmd + Shift + B`**（Windows/Linux 为 `Ctrl + Shift + B`）隐藏顶部原生书签栏。
6. *（可选）* 前往 `chrome://extensions/shortcuts` 自定义 **`Alt + Shift + B`** 兜底快捷键。

## 打包

```bash
bash scripts/package.sh
```

输出 `dist/tuck-v<version>.zip`（自动排除 `.git/`、`docs/`、`scripts/`、`SPEC.md`、`AGENTS.md` 与 `icons/icon-1024.png`）。

## 隐私与安全

完整说明见 **[隐私政策](privacy.md)**。零外部联网、零统计埋点、零宿主页 DOM/Cookie 读取，全部源码可读无混淆。

## 相关文档

- [SPEC.md](../SPEC.md) — 需求与架构定稿
- [AGENTS.md](../AGENTS.md) — 工程红线
- [CONTRIBUTING.md](../CONTRIBUTING.md) — 贡献指南

## 开源协议

[MIT](../LICENSE) © 2027 Ruaridh1014
