---
layout: policy
permalink: /privacy/
---
# Tuck — Privacy Policy / 隐私政策

Effective Date / 生效日期: 2027-01-01

## English

**Tuck handles your data locally in the browser. The extension does not send your bookmarks, browsing data, preferences, shortcuts, or wallpapers to the developer. It does not sell data or use analytics or advertising.**

- Tuck reads and edits browser bookmarks to show and manage your sidebar. It uses the current tab’s address and title when you bookmark that tab, and reads the browser’s list of most-visited sites when you show those shortcuts in Tuck Home.
- On regular websites, the content script mounts an edge trigger and an isolated extension frame. The script does not read page content, forms, or cookies. Site icons come from the browser’s local favicon cache.
- Preferences and custom shortcuts are saved in local extension storage. Wallpaper files are saved in browser-local IndexedDB. You can remove shortcuts or wallpaper from Tuck Home, reset preferences in Settings, or uninstall Tuck to clear its local extension storage. Bookmarks remain in the browser’s bookmark manager.
- Opening a bookmark or shortcut navigates to its site. When you submit a search in Tuck Home, the browser sends the query to the default search engine you configured. Tuck has no background network requests and does not relay that search through its own server.
- Tuck’s use of information received from Chrome APIs adheres to the [Chrome Web Store User Data Policy](https://developer.chrome.com/docs/webstore/program-policies/limited-use), including its Limited Use requirements.

For privacy questions, use the [project support page](https://github.com/Ruaridh1014/tuck/issues). The showcase site is hosted by GitHub Pages and is subject to [GitHub’s privacy statement](https://docs.github.com/en/site-policy/privacy-policies/github-general-privacy-statement).

### Permissions

| Permission | Purpose |
| --- | --- |
| `bookmarks` | Read, create, edit, reorder, and delete local bookmarks |
| `favicon` | Read cached site icons locally via Chromium's `/_favicon/` API |
| `search` | Invoke your browser's default search engine from the Home search box |
| `storage` | Persist preferences and custom shortcuts in `chrome.storage.local` |
| `sidePanel` | Native Side Panel fallback on restricted browser pages |
| `topSites` | Display local most-visited shortcuts on the New Tab page |
| `tabs` | Bookmark the active page and navigate between bookmarks. The GitHub edition also uses this permission for its optional new-tab redirect. |
| `http://*/*`, `https://*/*` | Mount the minimal edge trigger and isolated `iframe` sidebar |

---

## 简体中文

**Tuck 折签只在浏览器本地处理数据。扩展不会向开发者发送书签、浏览数据、偏好、快捷方式或壁纸，也不出售数据或使用统计和广告。**

- Tuck 读取和编辑浏览器书签，用于显示及管理侧边栏。收藏当前页面时会读取该标签页的地址和标题。显示「常用网站」快捷方式时，Tuck 读取浏览器提供的常访问网站列表。
- 在普通网页上，内容脚本只挂载边缘触发区和隔离的扩展框架，不读取网页正文、表单或 Cookie。图标从浏览器本地缓存加载。
- 偏好和自定义快捷方式保存在扩展的本地存储，壁纸保存在浏览器本地 IndexedDB。可在 Tuck 主页移除快捷方式或壁纸，在设置中重置偏好，或卸载 Tuck 清除扩展的本地存储。书签保留在浏览器书签管理器中。
- 打开书签或快捷方式时，浏览器会访问对应网站。通过 Tuck 主页提交搜索时，浏览器会将查询交给您设置的默认搜索引擎。Tuck 无后台网络请求，也不通过自己的服务器中转搜索。
- Tuck 使用 Chrome API 提供的信息时遵守 [Chrome 网上应用店用户数据政策](https://developer.chrome.com/docs/webstore/program-policies/limited-use)，包括有限使用要求。

有关隐私的问题可通过[项目支持页面](https://github.com/Ruaridh1014/tuck/issues)联系。展示站托管在 GitHub Pages，适用 [GitHub 隐私声明](https://docs.github.com/en/site-policy/privacy-policies/github-general-privacy-statement)。
