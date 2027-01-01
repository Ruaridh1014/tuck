// Tuck 折签 — MV3 Service Worker
// Minimal, 100% offline, zero external network requests.

import { isNavigableUrl } from './shared/bookmarks-client.js';

const STORAGE_KEY = 'tuck_settings_v1';
const DEFAULT_NEWTAB_URLS = new Set([
  'chrome://newtab/',
  'chrome://newtab',
  'chrome://new-tab-page/',
  'chrome://new-tab-page',
  'brave://newtab/',
  'brave://newtab',
  'edge://newtab/',
  'edge://newtab',
  'about:newtab'
]);

let customNewtabEnabledCache = null;
const allowNativeOnceTabs = new Set();

function isDefaultNewTabUrl(url) {
  return typeof url === 'string' && DEFAULT_NEWTAB_URLS.has(url.trim().toLowerCase());
}

async function isCustomNewtabEnabled() {
  if (typeof customNewtabEnabledCache === 'boolean') return customNewtabEnabledCache;
  try {
    const res = await chrome.storage.local.get(STORAGE_KEY);
    const raw = res?.[STORAGE_KEY];
    customNewtabEnabledCache = raw?.enableCustomNewtab !== false;
  } catch {
    customNewtabEnabledCache = true;
  }
  return customNewtabEnabledCache;
}

chrome.storage?.onChanged?.addListener((changes, area) => {
  if (area === 'local' && changes[STORAGE_KEY]) {
    customNewtabEnabledCache = changes[STORAGE_KEY].newValue?.enableCustomNewtab !== false;
  }
});

// Conditional New Tab redirect (replaces chrome_url_overrides so users get a real ON/OFF switch
// and avoid Chromium's forced chrome://newtab-footer bar)
async function maybeRedirectToTuckNewtab(tabId, candidateUrl) {
  if (typeof tabId !== 'number' || !isDefaultNewTabUrl(candidateUrl)) return;
  if (allowNativeOnceTabs.has(tabId)) {
    allowNativeOnceTabs.delete(tabId);
    return;
  }
  if (!(await isCustomNewtabEnabled())) return;
  const targetUrl = chrome.runtime.getURL('newtab.html');
  try {
    await chrome.tabs.update(tabId, { url: targetUrl });
  } catch {
    // Tab may have closed or navigated away
  }
}

chrome.tabs?.onCreated?.addListener((tab) => {
  const candidate = tab.pendingUrl || tab.url;
  if (isDefaultNewTabUrl(candidate)) {
    maybeRedirectToTuckNewtab(tab.id, candidate);
  }
});

chrome.tabs?.onUpdated?.addListener((tabId, changeInfo) => {
  if (changeInfo.url && isDefaultNewTabUrl(changeInfo.url)) {
    maybeRedirectToTuckNewtab(tabId, changeInfo.url);
  }
});

chrome.tabs?.onRemoved?.addListener((tabId) => {
  allowNativeOnceTabs.delete(tabId);
});

// Toolbar icon opens the native Side Panel (used as fallback on brave://settings, Web Store, etc.)
chrome.runtime.onInstalled.addListener(() => {
  chrome.sidePanel?.setPanelBehavior?.({ openPanelOnActionClick: true }).catch(() => {});
  isCustomNewtabEnabled();
});
chrome.runtime.onStartup?.addListener(() => {
  chrome.sidePanel?.setPanelBehavior?.({ openPanelOnActionClick: true }).catch(() => {});
  isCustomNewtabEnabled();
});

// Keyboard shortcut fallback (Alt+Shift+B) to open native Side Panel on any tab
chrome.commands?.onCommand?.addListener(async (command) => {
  if (command !== 'toggle-sidepanel') return;
  try {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    if (tab?.windowId !== undefined && chrome.sidePanel?.open) {
      await chrome.sidePanel.open({ windowId: tab.windowId });
    }
  } catch {
    // Ignore when called in unsupported contexts
  }
});

// Central message handler for tab/window navigation & active-tab bookmarking
chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
  if (!msg || typeof msg !== 'object') return false;

  handleMessage(msg, sender)
    .then((result) => sendResponse({ ok: true, result }))
    .catch((err) => sendResponse({ ok: false, error: err?.message || 'Unknown error' }));

  return true; // keep channel open for async response
});

async function handleMessage(msg, sender) {
  switch (msg.type) {
    case 'OPEN_URL':
      return openUrl(msg.url, msg.mode || 'current', sender);
    case 'OPEN_URLS':
      return openUrls(msg.urls, msg.mode || 'new-tab-bg', sender);
    case 'OPEN_BOOKMARK_MANAGER':
      return openUrl('chrome://bookmarks/', 'new-tab-fg', sender);
    case 'OPEN_OPTIONS':
      await chrome.runtime.openOptionsPage();
      return true;
    case 'GET_ACTIVE_TAB':
      return getActiveTab(sender);
    case 'SEARCH_QUERY': {
      const text = typeof msg.text === 'string' ? msg.text.trim() : '';
      if (!text) return false;
      if (!chrome.search?.query) throw new Error('Search API unavailable');
      await chrome.search.query({
        text,
        disposition: msg.disposition === 'NEW_TAB' ? 'NEW_TAB' : 'CURRENT_TAB'
      });
      return true;
    }
    case 'OPEN_NATIVE_NEWTAB': {
      const tabId = sender?.tab?.id;
      if (typeof tabId === 'number') {
        allowNativeOnceTabs.add(tabId);
        setTimeout(() => allowNativeOnceTabs.delete(tabId), 4000);
        await chrome.tabs.update(tabId, { url: 'chrome://newtab/' });
      }
      return true;
    }
    default:
      return false;
  }
}

async function getActiveTab(sender) {
  if (sender?.tab?.url) {
    return {
      id: sender.tab.id,
      windowId: sender.tab.windowId,
      title: sender.tab.title || sender.tab.url,
      url: sender.tab.url
    };
  }
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  if (!tab?.url) return null;
  return {
    id: tab.id,
    windowId: tab.windowId,
    title: tab.title || tab.url,
    url: tab.url
  };
}

async function openUrl(url, mode, sender) {
  if (!isNavigableUrl(url)) {
    throw new Error('Blocked unsafe or unsupported URL scheme');
  }
  const targetWindowId = sender?.tab?.windowId;
  const targetTabId = sender?.tab?.id;

  switch (mode) {
    case 'current': {
      if (typeof targetTabId === 'number') {
        await chrome.tabs.update(targetTabId, { url });
      } else {
        const [active] = await chrome.tabs.query({ active: true, currentWindow: true });
        if (active?.id !== undefined) {
          await chrome.tabs.update(active.id, { url });
        } else {
          await chrome.tabs.create({ url, active: true });
        }
      }
      return true;
    }
    case 'new-tab-fg':
      await chrome.tabs.create({
        url,
        active: true,
        ...(typeof targetWindowId === 'number' ? { windowId: targetWindowId } : {})
      });
      return true;
    case 'new-tab-bg':
      await chrome.tabs.create({
        url,
        active: false,
        ...(typeof targetWindowId === 'number' ? { windowId: targetWindowId } : {})
      });
      return true;
    case 'new-window':
      await chrome.windows.create({ url, focused: true });
      return true;
    case 'incognito':
      await chrome.windows.create({ url, incognito: true, focused: true });
      return true;
    default:
      await chrome.tabs.create({ url, active: true });
      return true;
  }
}

async function openUrls(urls, mode, sender) {
  if (!Array.isArray(urls) || urls.length === 0) return 0;
  const safeUrls = urls.filter((u) => isNavigableUrl(u));
  if (safeUrls.length === 0) return 0;

  if (mode === 'new-window') {
    await chrome.windows.create({ url: safeUrls, focused: true });
    return safeUrls.length;
  }
  if (mode === 'incognito') {
    await chrome.windows.create({ url: safeUrls, incognito: true, focused: true });
    return safeUrls.length;
  }

  const windowId = sender?.tab?.windowId;
  for (let i = 0; i < safeUrls.length; i += 1) {
    await chrome.tabs.create({
      url: safeUrls[i],
      active: mode === 'new-tab-fg' && i === 0,
      ...(typeof windowId === 'number' ? { windowId } : {})
    });
  }
  return safeUrls.length;
}
