// Tuck 折签 — Bookmarks & Local Favicon Client (100% offline, zero innerHTML)

const UNSAFE_PROTOCOLS = /^(?:javascript|vbscript|data):/i;
const ALLOWED_NAV_PROTOCOLS = /^(?:https?|file|chrome|brave|edge|about|chrome-extension|ftp):/i;
const CONTROL_CHARS = /[\u0000-\u001f\u007f]/;

export function isNavigableUrl(url) {
  if (typeof url !== 'string') return false;
  const trimmed = url.trim();
  if (!trimmed || CONTROL_CHARS.test(trimmed)) return false;
  if (UNSAFE_PROTOCOLS.test(trimmed)) return false;
  if (!ALLOWED_NAV_PROTOCOLS.test(trimmed)) return false;
  try {
    const parsed = new URL(trimmed);
    if (!ALLOWED_NAV_PROTOCOLS.test(parsed.protocol)) return false;
    if ((parsed.protocol === 'http:' || parsed.protocol === 'https:' || parsed.protocol === 'ftp:') && !parsed.hostname) {
      return false;
    }
    return true;
  } catch {
    return false;
  }
}

export function isBookmarklet(url) {
  return typeof url === 'string' && /^javascript:/i.test(url.trim());
}

export function getFaviconUrl(pageUrl, size = 32) {
  if (!pageUrl || !/^https?:/i.test(pageUrl)) return '';
  try {
    const u = new URL(chrome.runtime.getURL('/_favicon/'));
    u.searchParams.set('pageUrl', pageUrl);
    u.searchParams.set('size', String(size));
    return u.toString();
  } catch {
    return '';
  }
}

export function displayTitle(node, untitledLabel = '未命名') {
  if (!node) return '';
  if (node.title && node.title.trim()) return node.title.trim();
  if (node.url) {
    try {
      return new URL(node.url).hostname.replace(/^www\./, '') || node.url;
    } catch {
      return node.url;
    }
  }
  return untitledLabel;
}

export async function fetchBookmarkStructure() {
  const tree = await chrome.bookmarks.getTree();
  const root = tree?.[0];
  const children = root?.children || [];

  // Robustly locate Bookmarks Bar & Other Bookmarks across locales/Chromium forks
  let barNode = children.find((n) => n.folderType === 'bookmarks-bar')
    || children.find((n) => n.id === '1')
    || children[0]
    || null;

  let otherNode = children.find((n) => n.folderType === 'other')
    || children.find((n) => n.id === '2' && n !== barNode)
    || children.find((n) => n !== barNode && n.folderType !== 'mobile')
    || null;

  return {
    barId: barNode?.id || '1',
    barChildren: barNode?.children || [],
    otherNode: otherNode && (otherNode.children?.length || 0) > 0 ? otherNode : null
  };
}

export async function getFolderChildren(folderId) {
  const nodes = await chrome.bookmarks.getChildren(folderId);
  return nodes || [];
}

export async function createBookmark({ parentId, title, url, index }) {
  return chrome.bookmarks.create({
    parentId,
    title: (title || '').trim(),
    url: url ? url.trim() : undefined,
    ...(typeof index === 'number' ? { index } : {})
  });
}

export async function updateBookmark(id, changes) {
  const payload = {};
  if (typeof changes.title === 'string') payload.title = changes.title.trim();
  if (typeof changes.url === 'string') payload.url = changes.url.trim();
  return chrome.bookmarks.update(id, payload);
}

export async function moveBookmark(id, parentId, index) {
  const dest = { parentId };
  if (typeof index === 'number') dest.index = index;
  return chrome.bookmarks.move(id, dest);
}

export async function removeBookmarkNode(node) {
  if (!node) return;
  if (!node.url) {
    return chrome.bookmarks.removeTree(node.id);
  }
  return chrome.bookmarks.remove(node.id);
}

export function subscribeBookmarkEvents(onChange) {
  const events = [
    chrome.bookmarks.onCreated,
    chrome.bookmarks.onRemoved,
    chrome.bookmarks.onChanged,
    chrome.bookmarks.onMoved,
    chrome.bookmarks.onChildrenReordered,
    chrome.bookmarks.onImportEnded
  ];
  for (const ev of events) ev?.addListener(onChange);
  return () => {
    for (const ev of events) ev?.removeListener(onChange);
  };
}

export function collectDirectBookmarkUrls(children = []) {
  return children
    .filter((n) => typeof n.url === 'string' && isNavigableUrl(n.url))
    .map((n) => n.url);
}
