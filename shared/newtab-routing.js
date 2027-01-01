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

function start() {
  chrome.storage?.onChanged?.addListener((changes, area) => {
    if (area === 'local' && changes[STORAGE_KEY]) {
      customNewtabEnabledCache = changes[STORAGE_KEY].newValue?.enableCustomNewtab !== false;
    }
  });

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
}

async function openNative(tabId) {
  if (typeof tabId === 'number') {
    allowNativeOnceTabs.add(tabId);
    setTimeout(() => allowNativeOnceTabs.delete(tabId), 4000);
    await chrome.tabs.update(tabId, { url: 'chrome://newtab/' });
  }
  return true;
}

export const newTabRouting = { start, prime: isCustomNewtabEnabled, openNative };
