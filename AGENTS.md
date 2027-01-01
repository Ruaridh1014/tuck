# AGENTS.md — Tuck 折签

开始任何修改前，先读 [SPEC.md](SPEC.md)（包含全部已定稿的需求、架构取舍、品牌/图标决策与待办清单）。

## 不可妥协的工程红线

1. **零外部网络**：保持 `manifest.json` 中 `connect-src 'none'`；禁止引入远程字体、CDN 脚本或第三方 favicon 服务。
2. **隐私隔离**：`content.js` 保持哑巴壳子角色（不读宿主页 DOM/Cookie/书签数据）；`_favicon` 严禁出现在 `web_accessible_resources`；保留 `use_dynamic_url: true`。
3. **零 `innerHTML` 与严格 CSP**：禁止 `innerHTML` / `outerHTML` / `document.write` / `eval` / 内联 `<style>` 或 `style="..."` HTML 属性；`javascript:` 书签脚本禁止直接执行。
4. **性能与动效**：零重型框架/无必要不加构建器；空闲态不留全屏透明点击遮挡层；动画仅操作 `transform` / `opacity` 并保留 `prefers-reduced-motion` 支持。
5. **原生书签栏语义**：保持「默认一级（含非空其他书签）+ 点击展开二级级联浮层」的核心交互，不擅自改成与系统书签栏违背的形态，也不要往新标签页塞无关仪表盘组件。
6. **品牌一致性**：项目名 `Tuck 折签`（`Tuck — Edge Bookmarks Bar`），图标母版为 `icons/icon.svg`（C 板岩双层）。
7. **不要用 Brave 无头截图渲染 SVG**：曾在本机挂死进程；需要 SVG→PNG 时用 `qlmanage` + Python alpha 处理或 `rsvg-convert`。
