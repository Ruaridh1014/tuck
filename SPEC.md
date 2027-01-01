# Tuck 折签 — 需求与架构定稿文档（SPEC）

> 本文档完整沉淀了项目立项阶段的全部需求、技术取舍、已排除方案、品牌/图标定稿及上架规范，确保任意新会话打开本仓库都能直接接手，无需重复沟通。

## 1. 品牌与上架信息

- **中文名**：Tuck 折签
- **英文名**：Tuck
- **Chrome 网上应用店标题建议**：
  - 英文：`Tuck — Edge Bookmarks Bar`
  - 中文：`Tuck 折签 — 侧边书签栏`
- **重名排查结论**：已排查 Chrome Web Store，规避了已存在的 `Sidemark`、`Margin`、`Foldmark`、`Index`、`Tabula`、`Spine · 书脊`、`Slipmark`、`Seamark`、`Keepsake`。品牌名不包含 `Chrome` / `Brave` 商标词。
- **图标定稿**：**C · 板岩双层（Slate Cascade）** — 冷调板岩蓝灰底 + 雾白一级竖栏（顶部负空间书签缺口）+ 钢蓝磨砂二级浮层。
  - 母版与全尺寸真透明 RGBA PNG 位于 [`icons/`](icons/)（`icon.svg`、`icon-16/32/48/128/1024.png`）。
  - 多尺寸深浅工具栏预览图：[`docs/icon-preview-sheet.png`](docs/icon-preview-sheet.png)。
  - 上架打包时排除 `.git/`、`.DS_Store`、`docs/`、`SPEC.md`、`AGENTS.md`、`icons/icon-1024.png`（保留 `icon-16/32/48/128.png`）。

## 2. 核心需求（来自立项沟通的 5 条硬要求）

1. **注重性能**：零重型框架、零构建依赖、空闲态零轮询/零定时器/零全屏遮挡层；二级及更深菜单点击/悬停时才懒加载；`chrome.bookmarks` 事件增量同步（防抖 40ms）；动画只动合成层（`transform` / `opacity`）。
2. **注重隐私与安全**：100% 离线、零外部网络请求（CSP 硬性 `connect-src 'none'`）；网站图标只走 Chromium 本地 `_favicon` 缓存（不暴露给宿主页）；不收集任何数据、无埋点；严禁 `innerHTML` / `eval`；拦截 `javascript:` 脚本书签直接执行。
3. **动画流畅、高级**：统一阻尼曲线 `cubic-bezier(0.22, 1, 0.36, 1)`，兼顾 60/120Hz 高刷屏，并完整遵守 `prefers-reduced-motion: reduce`。
4. **无论是不是新标签页/首页都能触发**：解决市面上侧边书签插件在 `brave://newtab` 失效的痛点。
5. **默认展示一级书签，点击才展示二级**：且**整套书签栏交互逻辑与 Brave/Chromium 原生书签栏一致**（包括「其他书签」），只是搬到侧边，加上更好看的原生质感与动画。

## 3. 架构决策与已放弃路线

### 选定路线：**路线 C（悬浮抽屉 + 接管新标签页 + 原生 SidePanel 兜底）**

| 场景 | 实现方式 | 说明 |
| --- | --- | --- |
| 普通网页 (`http/https`) | `content.js` 关闭式 Shadow DOM 边缘热区 + 隔离扩展页 `iframe` (`sidebar.html`) | `content.js` 不读正文/Cookie/书签数据；`web_accessible_resources` 仅暴露 `sidebar.html` 且开启 `use_dynamic_url: true` 防指纹探测；`_favicon` 不暴露给宿主页。 |
| 新标签页 / 首页 | `background.js` `tabs.onCreated` / `onUpdated` 条件跳转 → `newtab.html` | 替代 `chrome_url_overrides.newtab`：用户可随时真开关「启用 Tuck 主页」（关闭立即恢复原生 `brave://newtab`），且**不会触发** Chromium 强制的 `chrome://newtab-footer/` 底部白条。 |
| 受限内置页（`brave://settings`、扩展管理页、商店） | `chrome.sidePanel` (`sidepanel.html`) | 点击工具栏图标或按 `Alt + Shift + B` 呼出原生停靠侧栏兜底（因框体被浏览器裁剪，该兜底模式下文件夹采用内联手风琴展开）。 |

### 为什么放弃其他路线？

- **放弃纯路线 A（仅 `chrome.sidePanel`）**：Chromium 将 sidePanel 裁剪在固定矩形内，无法让窄栏的二级/三级浮层溢出到网页上方；且不支持贴边悬停自动滑出，外框动画由浏览器接管。
- **放弃纯路线 B（无 sidePanel 兜底）**：在 `brave://settings` / 商店等内置页完全无入口。
- **接受的已知代价**：
  1. 必须声明网页注入权限，安装时会提示「可读取和更改所有网站的数据」（代码本地可控、零联网、零 DOM 读取）。
  2. 接管新标签页后，无法嵌入真实 `brave://newtab`，也**无法读取 Brave 原生 Shields 实时拦截统计数字或官方背景图库**。

## 4. 交互与视觉定稿

- **位置**：默认 **左侧**，设置与底部快捷按钮支持一键切换 **左 / 右**（多标签页实时同步）；二/三级菜单默认向屏幕内侧展开，靠近窗口另一侧边缘自动反向弹出防裁切。
- **显示模式**：默认 **贴边隐藏，鼠标靠边滑出**（含防误触延迟 90ms、热区宽 6px，均可调）；同时支持 **常驻极细栏**（`46px` 仅图标 / 可切换图标 + 标题），侧栏顶栏图钉按钮随时切换 Pin。
- **书签栏逻辑（对齐系统原生）**：
  - 主列表 =「书签栏」顶层（单条书签 + 文件夹），兼容多语言与 `folderType`。
  - 若 **「其他书签」非空**，按系统逻辑以细分割线隔开放在最末尾。
  - 点击文件夹弹出二级浮层；子菜单内悬停文件夹（~125ms）自动级联展开三级/多级；点空白处或 `Esc` 收起。
  - 左键当前页打开、中键 / `Cmd+左键` 后台新标签、`Cmd+Shift+左键` 前台新标签、`Shift+左键` 新窗口；中键/`Cmd+点击` 文件夹打开全部直属书签（超过 15 个弹窗确认）。
  - 完整右键菜单（新标签/新窗口/无痕打开、添加当前页面、新建书签/文件夹、编辑/重命名、复制网址、删除、打开书签管理器、切换左右/模式/设置）。
  - 拖拽排序与拖入文件夹（含「其他书签」）。
  - 键盘导航：`↑` / `↓` / `→` / `←` / `Enter` / `Esc`。
- **新标签页**：**Chrome 原生同款极简排版与交互**（纯离线，默认跟随系统浅色/深色与 `Canvas` 背景）— 居中 Tuck 标识、居中搜索框（`chrome.search.query` 调用浏览器默认搜索引擎，智能区分网址/搜索词，零联网）、圆形快捷方式网格（最多 10 个，支持「常用网站（移除可撤销 + 一键恢复）」与「我的快捷方式（添加 / 修改 / 移除可撤销 / 拖拽排序）」双模式）、右侧「自定义主页」抽屉（含「使用 Tuck 主页」真开关、7 套离线背景预设、本地 `IndexedDB` 壁纸上传与元素开关），无新闻/广告/加密货币/多余仪表盘组件。
- **视觉风格**：**和系统原生一致** — 默认使用 CSS 系统色（`Canvas` / `CanvasText` / `AccentColor` + `color-mix()`，零写死底色，自动跟随浅色/深色与系统强调色，并在设置页提供可选「自定义侧栏背景色」用于对齐自定义浏览器主题）；静止态不留 `transform`/`will-change`/`backdrop-filter` 合成层（`1x` 非 Retina 屏同样保持子像素锐利文字渲染），按 DPR 请求 1:1 `16px`/`32px` 本地图标；系统字体（SF Pro / 苹方），克制的圆角、细描边与阴影。
- **配套使用习惯**：按 `Cmd + Shift + B` 关闭 Brave 顶部原生书签栏，避免重复显示。

## 5. 当前进度与验证状态

### 已完成（初始提交 `17e4ffc` + 本轮修复与实机验证）
- 全部扩展文件已搭建完毕（MV3、双语 `_locales`、背景服务、隔离 `content.js` + `sidebar`、高仿 `newtab`、`sidepanel` 兜底、`options` 设置页、`shared/tuck-ui.js` 复用引擎）。
- 本轮已修复的关键缺陷与加固：
  - **跨源 `iframe` 展开自触发 `resize` 竞态**：此前在普通网页打开二级浮层时，`iframe` 自身从窄栏扩到 `100vw` 触发的 `resize` 会立即关掉刚打开的浮层；改为由 `content.js` 仅在真实宿主窗口尺寸变化时转发 `tuck:host-resize`。
  - **深色主题透明 `iframe` 黑屏 bug**：Chromium 在 `iframe` 根元素 `color-scheme: dark` 与浅色宿主页不一致时会绘制不透明深色底；已将 `html.tuck-frame-html` 固定为 `color-scheme: normal`，将 `color-scheme: var(--tuck-scheme)` 下沉至具体卡片/菜单/面板容器。
  - **常驻细栏零死区 & 浮层精准间距**：常驻模式 `iframe` 精确等于 `railWidth`（不再在网页边缘留 16px 不可点击透明条），改用 1px 原生细边框；级联浮层改为锚定父容器外框，保持精确 `4px` 呼吸间距；切换 `displayMode` / `pinnedStyle` / `drawerWidth` 自动收起失配浮层。
  - **浮层与弹窗一致性**：`openModal()` 展开前先 `await ensureFullViewport()` 并引入 `overlayOpeningCount` 消除首帧挤压/闪烁；书签变更刷新（`reloadBookmarks`）会重定位新节点并保持已展开的多级浮层不关闭；二级以上浮层继承父级方向；移除 `dragState` 对 `needsFullViewport` 的触发以避免拖拽中 `iframe` 改尺寸。
  - **交互与安全细节**：`content.js` 通过 `chrome-extension://${chrome.runtime.id}` 锁定 `postMessage` 来源与目标（实测 `use_dynamic_url: true` 下 `sidebar.html` 的 `location.origin` 为静态扩展源）；新增点击宿主页/新标签页空白处与 `iframe` 离焦关闭自动隐藏抽屉；`hover` 切换同级文件夹仅在已有浮层展开时生效；修复 `sidepanel` 方向键遍历展开项；处理 `OPEN_URL`/`OPEN_URLS` 返回 `ok: false`（如无痕权限未开启提示）；收紧 `isNavigableUrl`（拦截控制字符与空 host）并避免 `otherNode` 误匹配 `mobile`；新标签页补齐 `isNavigableUrl` 过滤、壁纸加载/写入失败兜底、`visibilitychange` 时钟同步、`Esc` 关自定义弹层与亮图 scrim 对比度增强。
  - **上架打包脚本与隐私政策**：新增 [`scripts/package.sh`](scripts/package.sh)（排除开发文件与 `icon-1024.png`）与 [`docs/privacy.md`](docs/privacy.md)。
- 已通过：
  - `manifest.json` / `_locales` / 全部路径引用与 CSP 校验。
  - 静态安全扫描（剔除注释后零 `innerHTML` / `outerHTML` / `document.write` / `eval` / `new Function` / `fetch` / `XMLHttpRequest` / `WebSocket` / 内联脚本与样式）。
  - Node `v26.15.1` 下全部 9 个 JS 模块语法检查与纯函数单测。
  - **Brave `159.1.101.68` 端到端实测**（独立临时 profile，零控制台错误、零未捕获异常）：
    - `options.html`、`newtab.html`（深浅预设、多级级联、模式切换收起浮层）正常。
    - 普通 HTTP 页面注入：`use_dynamic_url: true` 下 `sidebar.html` 隔离 `iframe` 正常握手与渲染，`_favicon` 正常加载（`32×32`）；自动隐藏悬停滑出与点击空白收起、顶栏 `+` 弹窗全屏居中无挤压、右侧 `46px` 常驻图标栏展开向左级联浮层（精确 `4px` 间距、深色浮层透明底不黑屏）、浮层内实时新增书签保持展开、右侧右键菜单边界定位、左侧 `46px` 常驻栏旁 6px 页面按钮可点击（零死区）、栏内拖拽排序不扩框均通过。
    - `sidepanel.html` 内联手风琴展开正常。
    - `scripts/package.sh` 打包产物校验通过（27 个文件，不含 `.git` / `docs` / `scripts` / `SPEC.md` / `AGENTS.md` / `icon-1024.png`）。

### 待人工确认与上架准备
- Chrome 网上应用店版使用 `bash scripts/package.sh --chrome-web-store` 单独打包。该发行包不含自动新标签页跳转逻辑，在 Tuck 设置中可手动打开独立的 Tuck 主页。GitHub 版沿用可开关的自动跳转。
- 商店版标题与短描述使用 Chromium 的 `_locales` 机制，商店后台长介绍见 [store/listing.md](store/listing.md)。
- [ ] 在个人日常 Brave profile（`brave://extensions` 开发者模式）加载本目录，人工体验真实书签库下的触控板/鼠标悬停手感、个人常用网站 `_favicon`、上传本地壁纸效果及 `brave://settings` 下工具栏图标 / `Alt + Shift + B` 原生 `sidePanel` 唤起。
- [ ] Chrome Web Store 上架前素材：商店宣传图/截图（1280×800）、将 [`docs/privacy.md`](docs/privacy.md) 部署为可访问的隐私政策页面 URL。
