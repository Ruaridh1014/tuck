// Tuck 折签 — Reusable Native-Logic Vertical Bookmarks Bar Engine
// Strictly zero innerHTML, zero external network calls, compositor-only animations.

import {
  loadSettings,
  updateSettings,
  onSettingsChanged,
  applyThemeAttribute,
  watchSystemTheme
} from './settings.js';
import {
  fetchBookmarkStructure,
  getFolderChildren,
  createBookmark,
  updateBookmark,
  moveBookmark,
  removeBookmarkNode,
  subscribeBookmarkEvents,
  getFaviconUrl,
  displayTitle,
  isNavigableUrl,
  isBookmarklet,
  collectDirectBookmarkUrls
} from './bookmarks-client.js';
import { createTranslator, applyDocumentLocale } from './i18n.js';

const OPEN_ALL_CONFIRM_THRESHOLD = 15;
const SVG_NS = 'http://www.w3.org/2000/svg';

function svgEl(paths, viewBox = '0 0 16 16', fill = 'none') {
  const svg = document.createElementNS(SVG_NS, 'svg');
  svg.setAttribute('viewBox', viewBox);
  svg.setAttribute('fill', fill);
  svg.setAttribute('aria-hidden', 'true');
  for (const def of paths) {
    const el = document.createElementNS(SVG_NS, def.tag || 'path');
    for (const [k, v] of Object.entries(def)) {
      if (k !== 'tag') el.setAttribute(k, v);
    }
    svg.appendChild(el);
  }
  return svg;
}

const ICONS = {
  folder: () => svgEl([
    {
      d: 'M1.75 4.25c0-.69.56-1.25 1.25-1.25h2.7c.36 0 .7.16.94.43l.96 1.07h5.4c.69 0 1.25.56 1.25 1.25v6c0 .69-.56 1.25-1.25 1.25h-10c-.69 0-1.25-.56-1.25-1.25v-7.5Z',
      stroke: 'currentColor',
      'stroke-width': '1.2',
      'stroke-linejoin': 'round',
      fill: 'none'
    }
  ]),
  globe: () => svgEl([
    { tag: 'circle', cx: '8', cy: '8', r: '5.5', stroke: 'currentColor', 'stroke-width': '1.2' },
    { d: 'M2.7 8h10.6M8 2.5c1.5 1.5 2.2 3.4 2.2 5.5S9.5 12 8 13.5M8 2.5C6.5 4 5.8 5.9 5.8 8S6.5 12 8 13.5', stroke: 'currentColor', 'stroke-width': '1.15' }
  ]),
  chevron: () => svgEl([
    { d: 'M6 4l4 4-4 4', stroke: 'currentColor', 'stroke-width': '1.45', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }
  ]),
  pin: () => svgEl([
    { d: 'M9.6 2.6l3.8 3.8-1.4 1.4-1.3-.3-2.9 2.9.4 2.1-1.2 1.2-2.2-2.2-2.4 2.4L1.7 13l2.4-2.4L1.9 8.4l1.2-1.2 2.1.4 2.9-2.9-.3-1.3 1.8-.8Z', stroke: 'currentColor', 'stroke-width': '1.25', 'stroke-linejoin': 'round' }
  ]),
  swap: () => svgEl([
    { d: 'M3 5.5h10M10.5 3l2.5 2.5L10.5 8M13 10.5H3M5.5 8L3 10.5 5.5 13', stroke: 'currentColor', 'stroke-width': '1.3', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }
  ]),
  plus: () => svgEl([
    { d: 'M8 3.2v9.6M3.2 8h9.6', stroke: 'currentColor', 'stroke-width': '1.4', 'stroke-linecap': 'round' }
  ]),
  settings: () => svgEl([
    {
      d: 'M9.594 3.94c.09-.542.56-.94 1.11-.94h2.593c.55 0 1.02.398 1.11.94l.213 1.281c.063.374.313.686.645.87.074.04.147.083.22.127.324.196.72.257 1.075.124l1.217-.456a1.125 1.125 0 0 1 1.37.49l1.296 2.247a1.125 1.125 0 0 1-.26 1.431l-1.003.827c-.293.24-.438.613-.431.992a6.759 6.759 0 0 1 0 .255c-.007.378.138.75.43.99l1.005.828c.424.35.534.954.26 1.43l-1.298 2.247a1.125 1.125 0 0 1-1.369.491l-1.217-.456c-.355-.133-.75-.072-1.076.124a6.57 6.57 0 0 1-.22.128c-.331.183-.581.495-.644.869l-.213 1.28c-.09.543-.56.941-1.11.941h-2.594c-.55 0-1.02-.398-1.11-.94l-.213-1.281c-.062-.374-.312-.686-.644-.87a6.52 6.52 0 0 1-.22-.127c-.325-.196-.72-.257-1.076-.124l-1.217.456a1.125 1.125 0 0 1-1.369-.49l-1.297-2.247a1.125 1.125 0 0 1 .26-1.431l1.004-.827c.292-.24.437-.613.43-.992a6.932 6.932 0 0 1 0-.255c.007-.378-.138-.75-.43-.99l-1.004-.828a1.125 1.125 0 0 1-.26-1.43l1.297-2.247a1.125 1.125 0 0 1 1.37-.491l1.216.456c.356.133.751.072 1.076-.124.072-.044.146-.087.22-.128.332-.183.582-.495.644-.869l.214-1.281Z',
      stroke: 'currentColor',
      'stroke-width': '1.9',
      'stroke-linejoin': 'round'
    },
    { tag: 'circle', cx: '12', cy: '12', r: '3', stroke: 'currentColor', 'stroke-width': '1.9' }
  ], '0 0 24 24'),
  columns: () => svgEl([
    { tag: 'rect', x: '2.5', y: '3', width: '11', height: '10', rx: '1.8', stroke: 'currentColor', 'stroke-width': '1.25' },
    { d: 'M6 3.5v9', stroke: 'currentColor', 'stroke-width': '1.25' }
  ])
};

function createFaviconNode(node) {
  const wrap = document.createElement('span');
  wrap.className = 'tuck-item-icon' + (node.url ? '' : ' is-folder');
  if (!node.url) {
    wrap.appendChild(ICONS.folder());
    return wrap;
  }
  const iconSize = (window.devicePixelRatio || 1) >= 1.5 ? 32 : 16;
  const src = getFaviconUrl(node.url, iconSize);
  if (!src) {
    wrap.appendChild(ICONS.globe());
    return wrap;
  }
  const img = document.createElement('img');
  img.alt = '';
  img.width = 16;
  img.height = 16;
  img.decoding = 'async';
  img.loading = 'lazy';
  img.src = src;
  img.addEventListener('error', () => {
    wrap.textContent = '';
    wrap.appendChild(ICONS.globe());
  }, { once: true });
  wrap.appendChild(img);
  return wrap;
}

export async function mountTuckSidebar(options = {}) {
  const hostMode = options.hostMode || 'newtab'; // 'iframe' | 'newtab' | 'sidepanel'
  const container = options.container || document.body;
  const onLayoutState = typeof options.onLayoutState === 'function' ? options.onLayoutState : () => {};
  const ensureFullViewport = typeof options.ensureFullViewport === 'function'
    ? options.ensureFullViewport
    : async () => {};
  let keepOpen = Boolean(options.keepOpenInAutoHide);

  let settings = await loadSettings();
  let t = createTranslator(settings.language);
  applyDocumentLocale(settings.language);
  let structure = { barId: '1', barChildren: [], otherNode: null };
  let isOpen = hostMode === 'sidepanel' || settings.displayMode === 'pinned' || keepOpen;
  let hoverOpenTimer = null;
  let hoverCloseTimer = null;
  let swapHoldTimer = null;
  let submenuHoverTimer = null;
  let toastTimer = null;
  let reloadDebounce = null;
  let dragState = null;
  let resizing = false;

  // Cascading open flyout stack: [{ level, folderId, anchorEl, el }]
  const openFlyouts = [];
  // Expanded accordion folder IDs used exclusively in sidepanel fallback mode
  const expandedInline = new Set();

  let ctxMenuEl = null;
  let modalEl = null;
  let overlayOpeningCount = 0;
  let modalSeq = 0;
  let flyoutSeq = 0;
  let ctxMenuSeq = 0;

  applyThemeAttribute(settings.theme, document.documentElement, settings.customBgColor);
  const stopThemeWatch = watchSystemTheme(() => settings.theme, document.documentElement, () => settings.customBgColor);

  // ---------- Build Root DOM ----------
  const root = document.createElement('div');
  root.className = 'tuck-root';
  if (hostMode === 'sidepanel') root.classList.add('is-sidepanel');
  if (hostMode === 'iframe') root.classList.add('is-iframe');

  const backdrop = document.createElement('div');
  backdrop.className = 'tuck-backdrop';
  backdrop.addEventListener('pointerdown', (e) => {
    if (e.button === 0 || e.button === 2) {
      closeContextMenu();
      closeAllFlyouts();
      if (settings.displayMode === 'auto-hide' && hostMode !== 'sidepanel') {
        setDrawerOpen(false);
      }
    }
  });
  backdrop.addEventListener('contextmenu', (e) => e.preventDefault());

  // Edge hotspot for direct host pages (e.g. newtab.html)
  const localHotspot = document.createElement('div');
  localHotspot.className = 'tuck-local-hotspot';
  localHotspot.addEventListener('pointerenter', () => {
    if (settings.displayMode !== 'auto-hide' || hostMode === 'sidepanel') return;
    clearTimeout(hoverCloseTimer);
    clearTimeout(hoverOpenTimer);
    hoverOpenTimer = setTimeout(() => setDrawerOpen(true), settings.hoverDelayMs);
  });
  localHotspot.addEventListener('pointerleave', () => {
    clearTimeout(hoverOpenTimer);
  });

  const rail = document.createElement('aside');
  rail.className = 'tuck-rail';
  rail.setAttribute('role', 'navigation');
  rail.setAttribute('aria-label', t('barAria'));

  rail.addEventListener('pointerenter', () => {
    clearTimeout(hoverCloseTimer);
    clearTimeout(swapHoldTimer);
    swapHoldTimer = null;
  });
  rail.addEventListener('pointerleave', () => {
    if (hostMode === 'sidepanel' || settings.displayMode === 'pinned') return;
    scheduleAutoClose();
  });

  // Header
  const header = document.createElement('div');
  header.className = 'tuck-rail-header';

  const brand = document.createElement('div');
  brand.className = 'tuck-brand';
  const brandImg = document.createElement('img');
  brandImg.className = 'tuck-brand-icon';
  brandImg.width = 16;
  brandImg.height = 16;
  brandImg.src = chrome.runtime.getURL((window.devicePixelRatio || 1) >= 1.5 ? 'icons/icon-32.png' : 'icons/icon-16.png');
  brandImg.alt = '';
  const brandText = document.createElement('span');
  brandText.textContent = 'Tuck';
  brand.append(brandImg, brandText);

  const headerActions = document.createElement('div');
  headerActions.className = 'tuck-header-actions';

  const addBtn = makeIconButton(ICONS.plus(), t('addCurrentPage'), async () => {
    await promptAddCurrentPage(structure.barId);
  });

  const pinBtn = makeIconButton(ICONS.pin(), t('pin'), async () => {
    const nextMode = settings.displayMode === 'pinned' ? 'auto-hide' : 'pinned';
    await updateSettings({ displayMode: nextMode });
    showToast(nextMode === 'pinned' ? t('pinnedToast') : t('autoHideToast'));
  });

  headerActions.append(addBtn);
  if (hostMode !== 'sidepanel') {
    headerActions.append(pinBtn);
  }
  header.append(brand, headerActions);

  // Scrollable Level-1 Bookmark List
  const list = document.createElement('div');
  list.className = 'tuck-list tuck-rail-list';
  list.setAttribute('role', 'tree');
  list.addEventListener('contextmenu', (e) => {
    if (e.target === list) {
      e.preventDefault();
      openEmptyContextMenu(e.clientX, e.clientY);
    }
  });
  // Allow dropping at the very end of the rail
  attachListTailDrop(list, () => structure.barId);

  // Footer
  const footer = document.createElement('div');
  footer.className = 'tuck-rail-footer';

  const footerLeft = document.createElement('div');
  footerLeft.className = 'tuck-footer-group';
  const footerRight = document.createElement('div');
  footerRight.className = 'tuck-footer-group';

  const styleToggleBtn = makeIconButton(ICONS.columns(), t('switchToIconText'), async () => {
    const nextStyle = settings.pinnedStyle === 'icon' ? 'icon-text' : 'icon';
    await updateSettings({ pinnedStyle: nextStyle });
  });

  const swapBtn = makeIconButton(ICONS.swap(), t('swapSide'), async () => {
    const nextSide = settings.side === 'left' ? 'right' : 'left';
    clearTimeout(hoverCloseTimer);
    clearTimeout(swapHoldTimer);
    swapHoldTimer = null;
    closeAllFlyouts();
    if (hostMode !== 'sidepanel' && settings.displayMode === 'auto-hide') {
      isOpen = true;
      if (!keepOpen) {
        swapHoldTimer = setTimeout(() => {
          swapHoldTimer = null;
          if (
            settings.displayMode === 'auto-hide'
            && hostMode !== 'sidepanel'
            && !keepOpen
            && !rail.matches(':hover')
            && !needsFullViewport()
            && !resizing
          ) {
            setDrawerOpen(false);
          }
        }, 2000);
      }
    }
    await updateSettings({ side: nextSide });
    showToast(nextSide === 'left' ? t('movedLeft') : t('movedRight'));
  });

  const settingsBtn = makeIconButton(ICONS.settings(), t('openSettings'), () => {
    chrome.runtime.sendMessage({ type: 'OPEN_OPTIONS' }).catch(() => {});
  });

  if (hostMode !== 'sidepanel') {
    footerLeft.append(styleToggleBtn, swapBtn);
  } else {
    footerLeft.append(swapBtn);
  }
  footerRight.append(settingsBtn);
  footer.append(footerLeft, footerRight);

  // Edge drag-to-resize handle (160–480px; double-click resets to 216px)
  const resizeHandle = document.createElement('div');
  resizeHandle.className = 'tuck-resize-handle';
  resizeHandle.title = t('resizeHint');
  resizeHandle.setAttribute('role', 'separator');
  resizeHandle.setAttribute('aria-orientation', 'vertical');
  resizeHandle.setAttribute('aria-label', t('resizeAria'));

  resizeHandle.addEventListener('pointerdown', (e) => {
    if (e.button !== 0 || hostMode === 'sidepanel') return;
    if (settings.displayMode === 'pinned' && settings.pinnedStyle === 'icon') return;
    e.preventDefault();
    e.stopPropagation();
    closeAllFlyouts();
    closeContextMenu();
    clearTimeout(hoverCloseTimer);
    clearTimeout(swapHoldTimer);
    swapHoldTimer = null;

    const startScreenX = e.screenX;
    const startWidth = settings.drawerWidth;
    let latestWidth = startWidth;
    resizing = true;
    root.classList.add('is-resizing');
    resizeHandle.classList.add('is-resizing');
    resizeHandle.setPointerCapture(e.pointerId);
    emitLayoutState();

    const onMove = (ev) => {
      const delta = settings.side === 'left' ? (ev.screenX - startScreenX) : (startScreenX - ev.screenX);
      latestWidth = Math.max(160, Math.min(480, Math.round(startWidth + delta)));
      root.style.setProperty('--tuck-rail-width', `${latestWidth}px`);
    };
    const finish = async (ev) => {
      resizeHandle.removeEventListener('pointermove', onMove);
      resizeHandle.removeEventListener('pointerup', finish);
      resizeHandle.removeEventListener('pointercancel', finish);
      try { resizeHandle.releasePointerCapture(ev.pointerId); } catch {}
      resizing = false;
      root.classList.remove('is-resizing');
      resizeHandle.classList.remove('is-resizing');
      if (latestWidth !== startWidth) {
        await updateSettings({ drawerWidth: latestWidth });
      }
      emitLayoutState();
    };
    resizeHandle.addEventListener('pointermove', onMove);
    resizeHandle.addEventListener('pointerup', finish);
    resizeHandle.addEventListener('pointercancel', finish);
  });

  resizeHandle.addEventListener('dblclick', async (e) => {
    if (hostMode === 'sidepanel') return;
    if (settings.displayMode === 'pinned' && settings.pinnedStyle === 'icon') return;
    e.preventDefault();
    e.stopPropagation();
    await updateSettings({ drawerWidth: 216 });
    showToast(t('resetWidthToast'));
  });

  rail.append(header, list, footer);
  if (hostMode !== 'sidepanel') rail.append(resizeHandle);

  // Toast
  const toastEl = document.createElement('div');
  toastEl.className = 'tuck-toast';
  toastEl.setAttribute('role', 'status');

  root.append(backdrop);
  if (hostMode === 'newtab') root.append(localHotspot);
  root.append(rail, toastEl);
  container.appendChild(root);

  // Global keyboard shortcuts & outside click close for direct hosts (e.g. newtab)
  const onDocPointerDown = (e) => {
    if (hostMode !== 'newtab' || settings.displayMode !== 'auto-hide' || !isOpen || keepOpen) return;
    if (needsFullViewport()) return;
    if (!root.contains(e.target)) {
      setDrawerOpen(false);
    }
  };
  const onResize = () => {
    if (hostMode !== 'iframe') closeAllFlyouts();
  };
  window.addEventListener('keydown', onKeyDown, true);
  window.addEventListener('resize', onResize);
  document.addEventListener('pointerdown', onDocPointerDown);

  // ---------- Helpers ----------
  function makeIconButton(iconNode, title, onClick) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'tuck-icon-btn';
    btn.title = title;
    btn.setAttribute('aria-label', title);
    btn.appendChild(iconNode);
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      onClick();
    });
    return btn;
  }

  function showToast(text) {
    toastEl.textContent = text;
    toastEl.classList.add('is-visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove('is-visible'), 1800);
  }

  function getActiveRailWidth() {
    if (hostMode === 'sidepanel') return 0;
    if (settings.displayMode === 'pinned' && settings.pinnedStyle === 'icon') return 46;
    return settings.drawerWidth;
  }

  function needsFullViewport() {
    return openFlyouts.length > 0 || Boolean(ctxMenuEl) || Boolean(modalEl) || overlayOpeningCount > 0 || resizing;
  }

  function emitLayoutState() {
    const overlayActive = needsFullViewport();
    root.classList.toggle('has-overlay', overlayActive);
    onLayoutState({
      side: settings.side,
      displayMode: settings.displayMode,
      pinnedStyle: settings.pinnedStyle,
      hotspotWidth: settings.hotspotWidth,
      hoverDelayMs: settings.hoverDelayMs,
      railOpen: hostMode === 'sidepanel' || settings.displayMode === 'pinned' || isOpen,
      railWidth: getActiveRailWidth(),
      needsFullViewport: overlayActive
    });
  }

  function setBtnLabel(btn, label) {
    btn.title = label;
    btn.setAttribute('aria-label', label);
  }

  function refreshLocaleLabels() {
    rail.setAttribute('aria-label', t('barAria'));
    setBtnLabel(addBtn, t('addCurrentPage'));
    setBtnLabel(swapBtn, t('swapSide'));
    setBtnLabel(settingsBtn, t('openSettings'));
    resizeHandle.title = t('resizeHint');
    resizeHandle.setAttribute('aria-label', t('resizeAria'));
  }

  function syncVisualState() {
    root.dataset.side = settings.side;
    const isPinned = hostMode !== 'sidepanel' && settings.displayMode === 'pinned';
    const isIconOnly = isPinned && settings.pinnedStyle === 'icon';

    root.classList.toggle('is-pinned', isPinned);
    root.classList.toggle('is-open', isOpen || isPinned || hostMode === 'sidepanel');
    root.classList.toggle('is-icon-only', isIconOnly);
    root.style.setProperty('--tuck-rail-width', `${settings.drawerWidth}px`);
    localHotspot.style.width = `${settings.hotspotWidth}px`;

    refreshLocaleLabels();
    pinBtn.classList.toggle('is-active', isPinned);
    setBtnLabel(pinBtn, isPinned ? t('unpin') : t('pin'));
    styleToggleBtn.style.display = isPinned ? '' : 'none';
    styleToggleBtn.classList.toggle('is-active', isIconOnly);
    setBtnLabel(styleToggleBtn, isIconOnly ? t('switchToIconText') : t('switchToIcon'));
    addBtn.style.display = isIconOnly ? 'none' : '';

    applyThemeAttribute(settings.theme, document.documentElement, settings.customBgColor);
    emitLayoutState();
  }

  function setDrawerOpen(nextOpen) {
    if (hostMode === 'sidepanel' || settings.displayMode === 'pinned') return;
    if (!nextOpen) {
      clearTimeout(swapHoldTimer);
      swapHoldTimer = null;
    }
    if (isOpen === nextOpen) return;
    isOpen = nextOpen;
    if (!nextOpen) {
      closeContextMenu();
      closeAllFlyouts();
    }
    syncVisualState();
  }

  function scheduleAutoClose() {
    clearTimeout(hoverCloseTimer);
    if (keepOpen || needsFullViewport() || dragState || swapHoldTimer !== null) return;
    hoverCloseTimer = setTimeout(() => {
      if (!keepOpen && !needsFullViewport() && !dragState && swapHoldTimer === null && settings.displayMode === 'auto-hide' && hostMode !== 'sidepanel') {
        setDrawerOpen(false);
      }
    }, 220);
  }

  // ---------- Render Bookmarks ----------
  function findFolderRowIn(parentContainer, folderId) {
    if (!parentContainer) return null;
    for (const el of parentContainer.querySelectorAll('.tuck-item')) {
      if (el.dataset.id === folderId && el.dataset.isFolder === '1') {
        return el;
      }
    }
    return null;
  }

  async function reloadBookmarks() {
    try {
      structure = await fetchBookmarkStructure();
    } catch {
      return;
    }
    const snapshot = openFlyouts.map((f) => ({ folderId: f.folderId, level: f.level }));
    renderRail();
    // Refresh any open cascading flyouts cleanly by re-locating rebuilt anchor nodes
    if (snapshot.length > 0) {
      overlayOpeningCount += 1;
      try {
        closeAllFlyouts({ silent: true });
        for (const s of snapshot) {
          const parentContainer = s.level === 0 ? list : openFlyouts[s.level - 1]?.el;
          const newAnchor = findFolderRowIn(parentContainer, s.folderId);
          if (newAnchor) {
            await openFlyoutForFolder({ id: s.folderId }, newAnchor, s.level, { suppressEmit: true });
          } else {
            break;
          }
        }
      } finally {
        overlayOpeningCount = Math.max(0, overlayOpeningCount - 1);
        emitLayoutState();
      }
    }
  }

  function scheduleReload() {
    clearTimeout(reloadDebounce);
    reloadDebounce = setTimeout(reloadBookmarks, 40);
  }

  function renderRail() {
    list.textContent = '';
    const barItems = structure.barChildren || [];
    if (barItems.length === 0 && !structure.otherNode) {
      const empty = document.createElement('div');
      empty.className = 'tuck-empty';
      empty.textContent = t('emptyBar');
      list.appendChild(empty);
      return;
    }

    for (const node of barItems) {
      list.appendChild(createRow(node, { level: 0, parentId: structure.barId, isOtherRoot: false }));
      if (hostMode === 'sidepanel' && !node.url && expandedInline.has(node.id)) {
        list.appendChild(createInlineChildrenContainer(node));
      }
    }

    if (structure.otherNode) {
      const sep = document.createElement('div');
      sep.className = 'tuck-separator';
      list.appendChild(sep);
      list.appendChild(createRow(structure.otherNode, { level: 0, parentId: structure.otherNode.parentId || '0', isOtherRoot: true }));
      if (hostMode === 'sidepanel' && expandedInline.has(structure.otherNode.id)) {
        list.appendChild(createInlineChildrenContainer(structure.otherNode));
      }
    }
  }

  function createInlineChildrenContainer(folderNode) {
    const wrap = document.createElement('div');
    wrap.className = 'tuck-inline-children';
    const children = folderNode.children || [];
    if (children.length === 0) {
      const empty = document.createElement('div');
      empty.className = 'tuck-empty';
      empty.textContent = t('emptyFolder');
      wrap.appendChild(empty);
      return wrap;
    }
    for (const child of children) {
      wrap.appendChild(createRow(child, { level: 1, parentId: folderNode.id, isOtherRoot: false }));
      if (!child.url && expandedInline.has(child.id)) {
        wrap.appendChild(createInlineChildrenContainer(child));
      }
    }
    return wrap;
  }

  function createRow(node, meta) {
    const isFolder = !node.url;
    const row = document.createElement('button');
    row.type = 'button';
    row.className = 'tuck-item';
    row.dataset.id = node.id;
    row.dataset.parentId = meta.parentId;
    row.dataset.isFolder = isFolder ? '1' : '0';
    row.setAttribute('role', 'treeitem');

    const title = displayTitle(node, t('untitled'));
    row.title = node.url ? `${title}\n${node.url}` : title;

    if (isFolder && hostMode === 'sidepanel' && expandedInline.has(node.id)) {
      row.classList.add('is-active-folder');
    }
    if (isFolder && openFlyouts.some((f) => f.folderId === node.id)) {
      row.classList.add('is-active-folder');
    }

    row.appendChild(createFaviconNode(node));

    const label = document.createElement('span');
    label.className = 'tuck-item-label';
    label.textContent = title;
    row.appendChild(label);

    if (isFolder) {
      const chev = document.createElement('span');
      chev.className = 'tuck-item-chevron';
      chev.appendChild(ICONS.chevron());
      row.appendChild(chev);
    }

    // Left / modifier clicks — exact native Bookmarks Bar behavior
    row.addEventListener('click', (e) => {
      e.stopPropagation();
      clearTimeout(submenuHoverTimer);
      closeContextMenu();
      const mod = e.metaKey || e.ctrlKey;
      if (isFolder) {
        if (mod) {
          openFolderAll(node, 'new-tab-bg');
          return;
        }
        if (hostMode === 'sidepanel') {
          if (expandedInline.has(node.id)) expandedInline.delete(node.id);
          else expandedInline.add(node.id);
          renderRail();
          return;
        }
        const alreadyOpen = openFlyouts[meta.level];
        if (alreadyOpen && alreadyOpen.folderId === node.id) {
          closeFlyoutsFrom(meta.level);
        } else {
          openFlyoutForFolder(node, row, meta.level);
        }
        return;
      }

      if (isBookmarklet(node.url)) {
        showToast(t('bookmarkletBlocked'));
        return;
      }
      const mode = mod ? (e.shiftKey ? 'new-tab-fg' : 'new-tab-bg') : (e.shiftKey ? 'new-window' : 'current');
      navigateUrl(node.url, mode);
    });

    // Middle click -> background new tab / open all in folder
    row.addEventListener('auxclick', (e) => {
      if (e.button !== 1) return;
      e.preventDefault();
      e.stopPropagation();
      if (isFolder) {
        openFolderAll(node, 'new-tab-bg');
      } else if (isBookmarklet(node.url)) {
        showToast(t('bookmarkletShort'));
      } else {
        navigateUrl(node.url, 'new-tab-bg');
      }
    });

    // Native hover cascade:
    // - Inside an open flyout (level > 0), hovering a subfolder opens level N+1 smoothly.
    // - On the rail (level === 0), hover only switches when a flyout menu is already open (click still required from idle).
    row.addEventListener('pointerenter', () => {
      if (hostMode === 'sidepanel' || dragState) return;
      if (meta.level > 0) {
        clearTimeout(submenuHoverTimer);
        submenuHoverTimer = setTimeout(() => {
          if (isFolder) {
            const current = openFlyouts[meta.level];
            if (!current || current.folderId !== node.id) {
              openFlyoutForFolder(node, row, meta.level);
            }
          } else {
            closeFlyoutsFrom(meta.level);
          }
        }, 125);
      } else if (isFolder && openFlyouts.length > 0) {
        clearTimeout(submenuHoverTimer);
        submenuHoverTimer = setTimeout(() => {
          if (openFlyouts.length === 0) return;
          const current = openFlyouts[0];
          if (!current || current.folderId !== node.id) {
            openFlyoutForFolder(node, row, 0);
          }
        }, 120);
      }
    });

    row.addEventListener('pointerleave', () => {
      clearTimeout(submenuHoverTimer);
    });

    // Context menu
    row.addEventListener('contextmenu', (e) => {
      e.preventDefault();
      e.stopPropagation();
      openNodeContextMenu(node, meta, e.clientX, e.clientY);
    });

    // Drag & Drop (native Bookmarks Bar reordering + move into folder)
    if (!meta.isOtherRoot) {
      row.draggable = true;
      attachRowDragHandlers(row, node, meta);
    } else {
      // Other Bookmarks can accept drops into it
      attachFolderDropOnly(row, node);
    }

    return row;
  }

  // ---------- Cascading Flyouts ----------
  async function openFlyoutForFolder(folderNode, anchorEl, level, opts = {}) {
    const seq = ++flyoutSeq;
    closeFlyoutsFrom(level, { silent: true });

    let children = [];
    try {
      children = await getFolderChildren(folderNode.id);
    } catch {
      return;
    }
    if (seq !== flyoutSeq && !opts.suppressEmit) return;
    if (!document.contains(anchorEl)) return;

    if (hostMode === 'iframe' && !opts.suppressEmit) {
      overlayOpeningCount += 1;
      emitLayoutState();
      try {
        await ensureFullViewport();
      } finally {
        overlayOpeningCount = Math.max(0, overlayOpeningCount - 1);
      }
      if (seq !== flyoutSeq || !document.contains(anchorEl)) {
        emitLayoutState();
        return;
      }
    }

    // Highlight active folder row
    markActiveFolder(anchorEl);

    const flyout = document.createElement('div');
    flyout.className = 'tuck-flyout';
    flyout.setAttribute('role', 'menu');
    flyout.dataset.level = String(level + 1);
    flyout.dataset.folderId = folderNode.id;

    flyout.addEventListener('pointerenter', () => clearTimeout(hoverCloseTimer));
    flyout.addEventListener('contextmenu', (e) => {
      if (e.target === flyout) {
        e.preventDefault();
        openEmptyContextMenu(e.clientX, e.clientY, folderNode.id);
      }
    });
    attachListTailDrop(flyout, () => folderNode.id);

    if (children.length === 0) {
      const empty = document.createElement('div');
      empty.className = 'tuck-empty';
      empty.textContent = t('emptyFolder');
      flyout.appendChild(empty);
    } else {
      for (const child of children) {
        flyout.appendChild(createRow(child, { level: level + 1, parentId: folderNode.id, isOtherRoot: false }));
      }
    }

    // Append invisibly to measure, then position smartly (auto-flip near edge & inherit parent dir)
    flyout.style.visibility = 'hidden';
    flyout.style.left = '0px';
    flyout.style.top = '0px';
    root.appendChild(flyout);

    const rect = anchorEl.getBoundingClientRect();
    const containerEl = level === 0 ? rail : openFlyouts[level - 1]?.el;
    const containerRect = containerEl ? containerEl.getBoundingClientRect() : rect;
    const fw = Math.min(296, Math.max(212, flyout.offsetWidth));
    const fh = flyout.offsetHeight;
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const gap = 4;

    const parentDir = level > 0 ? openFlyouts[level - 1]?.el?.dataset?.dir : null;
    const preferRight = parentDir ? parentDir === 'right' : settings.side === 'left';
    let dir = preferRight ? 'right' : 'left';
    let left = preferRight ? containerRect.right + gap : containerRect.left - fw - gap;

    if (preferRight && left + fw > vw - 8 && containerRect.left - fw - gap >= 8) {
      dir = 'left';
      left = containerRect.left - fw - gap;
    } else if (!preferRight && left < 8 && containerRect.right + fw <= vw - 8) {
      dir = 'right';
      left = containerRect.right + gap;
    }
    left = Math.max(8, Math.min(vw - fw - 8, left));

    let top = rect.top - 5;
    if (top + fh > vh - 8) {
      top = Math.max(8, vh - fh - 8);
    }

    flyout.dataset.dir = dir;
    flyout.style.left = `${Math.round(left)}px`;
    flyout.style.top = `${Math.round(top)}px`;
    flyout.style.visibility = '';

    openFlyouts[level] = { level, folderId: folderNode.id, anchorEl, el: flyout };
    if (!opts.suppressEmit) emitLayoutState();
    if (opts.focusFirst) {
      requestAnimationFrame(() => flyout.querySelector('.tuck-item')?.focus());
    }
  }

  function markActiveFolder(anchorEl) {
    // Clear previous active marker at same parent container
    const parent = anchorEl.parentElement;
    if (parent) {
      for (const el of parent.querySelectorAll('.is-active-folder')) {
        el.classList.remove('is-active-folder');
      }
    }
    anchorEl.classList.add('is-active-folder');
  }

  function closeFlyoutsFrom(level, opts = {}) {
    if (openFlyouts.length <= level) return;
    while (openFlyouts.length > level) {
      const item = openFlyouts.pop();
      if (!item) continue;
      item.anchorEl?.classList.remove('is-active-folder');
      const el = item.el;
      if (opts.silent) {
        el.remove();
      } else {
        el.classList.add('is-closing');
        setTimeout(() => el.remove(), 170);
      }
    }
    if (!opts.silent) emitLayoutState();
  }

  function closeAllFlyouts(opts = {}) {
    clearTimeout(submenuHoverTimer);
    closeFlyoutsFrom(0, opts);
  }

  // ---------- Drag & Drop ----------
  function clearDropHints() {
    for (const el of root.querySelectorAll('.drop-before, .drop-after, .drop-inside')) {
      el.classList.remove('drop-before', 'drop-after', 'drop-inside');
    }
  }

  function attachRowDragHandlers(row, node, meta) {
    row.addEventListener('dragstart', (e) => {
      dragState = { id: node.id, parentId: meta.parentId, isFolder: !node.url };
      row.classList.add('is-dragging');
      e.dataTransfer.effectAllowed = 'move';
      try { e.dataTransfer.setData('text/plain', node.id); } catch {}
      emitLayoutState();
    });

    row.addEventListener('dragend', () => {
      row.classList.remove('is-dragging');
      clearDropHints();
      dragState = null;
      emitLayoutState();
    });

    row.addEventListener('dragover', (e) => {
      if (!dragState || dragState.id === node.id) return;
      e.preventDefault();
      e.dataTransfer.dropEffect = 'move';
      const rect = row.getBoundingClientRect();
      const ratio = (e.clientY - rect.top) / rect.height;
      clearDropHints();
      if (!node.url && ratio > 0.25 && ratio < 0.75) {
        row.classList.add('drop-inside');
      } else if (ratio < 0.5) {
        row.classList.add('drop-before');
      } else {
        row.classList.add('drop-after');
      }
    });

    row.addEventListener('dragleave', () => {
      row.classList.remove('drop-before', 'drop-after', 'drop-inside');
    });

    row.addEventListener('drop', async (e) => {
      if (!dragState || dragState.id === node.id) return;
      e.preventDefault();
      e.stopPropagation();

      const dropMode = row.classList.contains('drop-inside')
        ? 'inside'
        : row.classList.contains('drop-before') ? 'before' : 'after';
      const movingId = dragState.id;
      clearDropHints();
      dragState = null;

      try {
        if (dropMode === 'inside' && !node.url) {
          await moveBookmark(movingId, node.id);
          showToast(t('movedInto', { name: displayTitle(node, t('untitled')) }));
        } else {
          const siblings = await getFolderChildren(meta.parentId);
          const targetIdx = siblings.findIndex((s) => s.id === node.id);
          const movingIdx = siblings.findIndex((s) => s.id === movingId);
          if (targetIdx < 0) return;
          let destIdx = dropMode === 'before' ? targetIdx : targetIdx + 1;
          // Chrome bookmarks.move index accounts for same-parent removal shift
          if (movingIdx >= 0 && movingIdx < destIdx) destIdx -= 1;
          await moveBookmark(movingId, meta.parentId, Math.max(0, destIdx));
        }
      } catch {
        showToast(t('cannotMoveHere'));
      }
      emitLayoutState();
    });
  }

  function attachFolderDropOnly(row, folderNode) {
    row.addEventListener('dragover', (e) => {
      if (!dragState) return;
      e.preventDefault();
      e.dataTransfer.dropEffect = 'move';
      clearDropHints();
      row.classList.add('drop-inside');
    });
    row.addEventListener('dragleave', () => row.classList.remove('drop-inside'));
    row.addEventListener('drop', async (e) => {
      if (!dragState) return;
      e.preventDefault();
      e.stopPropagation();
      const movingId = dragState.id;
      clearDropHints();
      dragState = null;
      try {
        await moveBookmark(movingId, folderNode.id);
        showToast(t('movedInto', { name: displayTitle(folderNode, t('untitled')) }));
      } catch {
        showToast(t('cannotMoveHere'));
      }
      emitLayoutState();
    });
  }

  function attachListTailDrop(listEl, getParentId) {
    listEl.addEventListener('dragover', (e) => {
      if (!dragState || e.target !== listEl) return;
      e.preventDefault();
      e.dataTransfer.dropEffect = 'move';
    });
    listEl.addEventListener('drop', async (e) => {
      if (!dragState || e.target !== listEl) return;
      e.preventDefault();
      const movingId = dragState.id;
      const parentId = getParentId();
      clearDropHints();
      dragState = null;
      try {
        const siblings = await getFolderChildren(parentId);
        await moveBookmark(movingId, parentId, siblings.length);
      } catch {
        showToast(t('moveFailed'));
      }
      emitLayoutState();
    });
  }

  // ---------- Context Menus ----------
  function closeContextMenu() {
    if (ctxMenuEl) {
      ctxMenuEl.remove();
      ctxMenuEl = null;
      emitLayoutState();
    }
  }

  async function showContextMenu(items, x, y) {
    const seq = ++ctxMenuSeq;
    closeContextMenu();
    let adjustedX = x;
    const prevRightOffset = hostMode === 'iframe' ? (window.innerWidth - x) : 0;
    const wasNarrow = hostMode === 'iframe' && window.innerWidth < 400;
    if (wasNarrow) {
      overlayOpeningCount += 1;
      emitLayoutState();
      try {
        await ensureFullViewport();
      } finally {
        overlayOpeningCount = Math.max(0, overlayOpeningCount - 1);
      }
      if (seq !== ctxMenuSeq) {
        emitLayoutState();
        return;
      }
      if (settings.side === 'right') {
        adjustedX = window.innerWidth - prevRightOffset;
      }
    }
    const menu = document.createElement('div');
    menu.className = 'tuck-ctx-menu';
    menu.setAttribute('role', 'menu');

    for (const item of items) {
      if (item.separator) {
        const sep = document.createElement('div');
        sep.className = 'tuck-ctx-sep';
        menu.appendChild(sep);
        continue;
      }
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'tuck-ctx-item' + (item.danger ? ' is-danger' : '');
      btn.textContent = item.label;
      btn.disabled = Boolean(item.disabled);
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        closeContextMenu();
        item.action?.();
      });
      menu.appendChild(btn);
    }

    menu.style.visibility = 'hidden';
    root.appendChild(menu);
    const mw = menu.offsetWidth;
    const mh = menu.offsetHeight;
    menu.style.left = `${Math.max(8, Math.min(window.innerWidth - mw - 8, adjustedX))}px`;
    menu.style.top = `${Math.max(8, Math.min(window.innerHeight - mh - 8, y))}px`;
    menu.style.visibility = '';
    ctxMenuEl = menu;
    emitLayoutState();
  }

  function openNodeContextMenu(node, meta, x, y) {
    if (node.url) {
      const blocked = isBookmarklet(node.url) || !isNavigableUrl(node.url);
      showContextMenu([
        { label: t('openNewTab'), disabled: blocked, action: () => navigateUrl(node.url, 'new-tab-fg') },
        { label: t('openNewWindow'), disabled: blocked, action: () => navigateUrl(node.url, 'new-window') },
        { label: t('openIncognito'), disabled: blocked, action: () => navigateUrl(node.url, 'incognito') },
        { separator: true },
        { label: t('editEllipsis'), action: () => promptEditNode(node) },
        { label: t('copyUrl'), action: () => copyText(node.url) },
        { separator: true },
        { label: t('delete'), danger: true, action: () => confirmDelete(node) }
      ], x, y);
      return;
    }

    const items = [
      { label: t('openAll'), action: () => openFolderAll(node, 'new-tab-bg') },
      { label: t('openAllNewWindow'), action: () => openFolderAll(node, 'new-window') },
      { label: t('openAllIncognito'), action: () => openFolderAll(node, 'incognito') },
      { separator: true },
      { label: t('addCurrentHere'), action: () => promptAddCurrentPage(node.id) },
      { label: t('newBookmarkEllipsis'), action: () => promptNewBookmark(node.id) },
      { label: t('newFolderEllipsis'), action: () => promptNewFolder(node.id) }
    ];
    if (!meta.isOtherRoot) {
      items.push(
        { separator: true },
        { label: t('renameEllipsis'), action: () => promptEditNode(node) },
        { label: t('deleteFolder'), danger: true, action: () => confirmDelete(node) }
      );
    }
    showContextMenu(items, x, y);
  }

  function openEmptyContextMenu(x, y, parentId = structure.barId) {
    showContextMenu([
      { label: t('addCurrentHere'), action: () => promptAddCurrentPage(parentId) },
      { label: t('newBookmarkEllipsis'), action: () => promptNewBookmark(parentId) },
      { label: t('newFolderEllipsis'), action: () => promptNewFolder(parentId) },
      { separator: true },
      { label: t('openBookmarkManager'), action: () => chrome.runtime.sendMessage({ type: 'OPEN_BOOKMARK_MANAGER' }).catch(() => {}) },
      { separator: true },
      {
        label: settings.side === 'left' ? t('moveToRight') : t('moveToLeft'),
        action: () => updateSettings({ side: settings.side === 'left' ? 'right' : 'left' })
      },
      {
        label: settings.displayMode === 'pinned' ? t('switchToAutoHide') : t('switchToPinned'),
        action: () => updateSettings({ displayMode: settings.displayMode === 'pinned' ? 'auto-hide' : 'pinned' })
      },
      { label: t('settingsEllipsis'), action: () => chrome.runtime.sendMessage({ type: 'OPEN_OPTIONS' }).catch(() => {}) }
    ], x, y);
  }

  // ---------- Modals ----------
  function closeModal() {
    if (modalEl) {
      modalEl.remove();
      modalEl = null;
      emitLayoutState();
    }
  }

  async function openModal({ title, description, fields = [], confirmLabel = t('confirm'), danger = false, onSubmit }) {
    const seq = ++modalSeq;
    closeModal();
    if (hostMode === 'iframe') {
      overlayOpeningCount += 1;
      emitLayoutState();
      try {
        await ensureFullViewport();
      } finally {
        overlayOpeningCount = Math.max(0, overlayOpeningCount - 1);
      }
      if (seq !== modalSeq) {
        emitLayoutState();
        return;
      }
    }
    const scrim = document.createElement('div');
    scrim.className = 'tuck-modal-scrim';
    scrim.addEventListener('pointerdown', (e) => {
      if (e.target === scrim) closeModal();
    });

    const box = document.createElement('form');
    box.className = 'tuck-modal';

    const h = document.createElement('h3');
    h.className = 'tuck-modal-title';
    h.textContent = title;
    box.appendChild(h);

    if (description) {
      const p = document.createElement('p');
      p.className = 'tuck-modal-desc';
      p.textContent = description;
      box.appendChild(p);
    }

    const inputs = {};
    for (const f of fields) {
      const wrap = document.createElement('div');
      wrap.className = 'tuck-field';
      const lbl = document.createElement('label');
      lbl.textContent = f.label;
      const inp = document.createElement('input');
      inp.type = f.type || 'text';
      inp.value = f.value || '';
      inp.placeholder = f.placeholder || '';
      inp.required = Boolean(f.required);
      wrap.append(lbl, inp);
      box.appendChild(wrap);
      inputs[f.name] = inp;
    }

    const actions = document.createElement('div');
    actions.className = 'tuck-modal-actions';

    const cancelBtn = document.createElement('button');
    cancelBtn.type = 'button';
    cancelBtn.className = 'tuck-btn';
    cancelBtn.textContent = t('cancel');
    cancelBtn.addEventListener('click', closeModal);

    const okBtn = document.createElement('button');
    okBtn.type = 'submit';
    okBtn.className = 'tuck-btn ' + (danger ? 'tuck-btn-danger' : 'tuck-btn-primary');
    okBtn.textContent = confirmLabel;

    actions.append(cancelBtn, okBtn);
    box.appendChild(actions);

    box.addEventListener('submit', async (e) => {
      e.preventDefault();
      const values = {};
      for (const [k, inp] of Object.entries(inputs)) values[k] = inp.value;
      closeModal();
      await onSubmit(values);
    });

    scrim.appendChild(box);
    root.appendChild(scrim);
    modalEl = scrim;
    emitLayoutState();

    const firstInput = box.querySelector('input');
    if (firstInput) {
      requestAnimationFrame(() => {
        firstInput.focus();
        firstInput.select();
      });
    } else {
      requestAnimationFrame(() => okBtn.focus());
    }
  }

  async function promptAddCurrentPage(parentId) {
    let tab = null;
    try {
      const res = await chrome.runtime.sendMessage({ type: 'GET_ACTIVE_TAB' });
      tab = res?.result || null;
    } catch {}

    openModal({
      title: t('modalAddTitle'),
      fields: [
        { name: 'title', label: t('fieldName'), value: tab?.title || '', required: true },
        { name: 'url', label: t('fieldUrl'), value: tab?.url || 'https://', required: true }
      ],
      confirmLabel: t('save'),
      onSubmit: async ({ title, url }) => {
        if (!isNavigableUrl(url)) {
          showToast(t('toastInvalidUrl'));
          return;
        }
        await createBookmark({ parentId, title, url });
        showToast(t('toastAdded'));
      }
    });
  }

  function promptNewBookmark(parentId) {
    openModal({
      title: t('modalNewBookmarkTitle'),
      fields: [
        { name: 'title', label: t('fieldName'), placeholder: t('placeholderBookmark'), required: true },
        { name: 'url', label: t('fieldUrl'), value: 'https://', required: true }
      ],
      confirmLabel: t('add'),
      onSubmit: async ({ title, url }) => {
        if (!isNavigableUrl(url)) {
          showToast(t('toastInvalidUrl'));
          return;
        }
        await createBookmark({ parentId, title, url });
        showToast(t('toastCreatedBookmark'));
      }
    });
  }

  function promptNewFolder(parentId) {
    openModal({
      title: t('modalNewFolderTitle'),
      fields: [
        { name: 'title', label: t('fieldFolderName'), placeholder: t('placeholderFolder'), required: true }
      ],
      confirmLabel: t('create'),
      onSubmit: async ({ title }) => {
        await createBookmark({ parentId, title });
        showToast(t('toastCreatedFolder'));
      }
    });
  }

  function promptEditNode(node) {
    const isFolder = !node.url;
    openModal({
      title: isFolder ? t('modalRenameTitle') : t('modalEditTitle'),
      fields: isFolder
        ? [{ name: 'title', label: t('fieldName'), value: node.title || '', required: true }]
        : [
            { name: 'title', label: t('fieldName'), value: node.title || '', required: true },
            { name: 'url', label: t('fieldUrl'), value: node.url || '', required: true }
          ],
      confirmLabel: t('save'),
      onSubmit: async ({ title, url }) => {
        if (!isFolder && !isNavigableUrl(url)) {
          showToast(t('toastInvalidUrl'));
          return;
        }
        await updateBookmark(node.id, isFolder ? { title } : { title, url });
        showToast(t('toastSaved'));
      }
    });
  }

  async function confirmDelete(node) {
    if (node.url) {
      await removeBookmarkNode(node);
      showToast(t('toastDeletedBookmark'));
      return;
    }
    const children = await getFolderChildren(node.id);
    if (children.length === 0) {
      await removeBookmarkNode(node);
      showToast(t('toastDeletedFolder'));
      return;
    }
    openModal({
      title: t('deleteFolderTitle'),
      description: t('deleteFolderDesc', { name: displayTitle(node, t('untitled')), count: children.length }),
      confirmLabel: t('delete'),
      danger: true,
      onSubmit: async () => {
        await removeBookmarkNode(node);
        showToast(t('toastDeletedFolder'));
      }
    });
  }

  // ---------- Navigation & Clipboard ----------
  async function navigateUrl(url, mode) {
    try {
      const res = await chrome.runtime.sendMessage({ type: 'OPEN_URL', url, mode });
      if (res && res.ok === false) {
        showToast(mode === 'incognito' ? t('toastIncognitoHint') : t('toastOpenFailed'));
        return;
      }
      closeContextMenu();
      closeAllFlyouts();
      if (settings.displayMode === 'auto-hide' && hostMode !== 'sidepanel') {
        setDrawerOpen(false);
      }
    } catch {
      showToast(t('toastOpenFailed'));
    }
  }

  async function openFolderAll(folderNode, mode) {
    const children = await getFolderChildren(folderNode.id);
    const urls = collectDirectBookmarkUrls(children);
    if (urls.length === 0) {
      showToast(t('toastNoBookmarks'));
      return;
    }
    const execute = async () => {
      try {
        const res = await chrome.runtime.sendMessage({ type: 'OPEN_URLS', urls, mode });
        if (res && res.ok === false) {
          showToast(mode === 'incognito' ? t('toastIncognitoHint') : t('toastOpenFailed'));
          return;
        }
        closeAllFlyouts();
      } catch {
        showToast(t('toastOpenFailed'));
      }
    };
    if (urls.length > OPEN_ALL_CONFIRM_THRESHOLD) {
      openModal({
        title: t('openManyTitle', { count: urls.length }),
        description: t('openManyDesc', { name: displayTitle(folderNode, t('untitled')), count: urls.length }),
        confirmLabel: t('openAllConfirm'),
        onSubmit: execute
      });
    } else {
      await execute();
    }
  }

  async function copyText(text) {
    try {
      await navigator.clipboard.writeText(text);
      showToast(t('toastCopied'));
    } catch {
      showToast(t('toastCopyFailed'));
    }
  }

  // ---------- Keyboard Navigation ----------
  function onKeyDown(e) {
    if (e.key === 'Escape') {
      if (modalEl) { closeModal(); return; }
      if (ctxMenuEl) { closeContextMenu(); return; }
      if (openFlyouts.length > 0) { closeAllFlyouts(); return; }
      if (settings.displayMode === 'auto-hide' && hostMode !== 'sidepanel' && isOpen) {
        setDrawerOpen(false);
      }
      return;
    }
    if (modalEl || ctxMenuEl) return;

    const active = document.activeElement;
    if (!active || !active.classList?.contains('tuck-item')) return;

    const parentMenu = active.closest('.tuck-flyout, .tuck-rail-list');
    if (!parentMenu) return;
    const isSidepanelList = hostMode === 'sidepanel' && parentMenu === list;
    const rows = Array.from(parentMenu.querySelectorAll(isSidepanelList ? '.tuck-item' : ':scope > .tuck-item'));
    const idx = rows.indexOf(active);

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      rows[(idx + 1) % rows.length]?.focus();
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      rows[(idx - 1 + rows.length) % rows.length]?.focus();
    } else if (isSidepanelList) {
      if (e.key === 'ArrowRight' && active.dataset.isFolder === '1' && !expandedInline.has(active.dataset.id)) {
        e.preventDefault();
        const fid = active.dataset.id;
        expandedInline.add(fid);
        renderRail();
        findFolderRowIn(list, fid)?.focus();
      } else if (e.key === 'ArrowLeft' && active.dataset.isFolder === '1' && expandedInline.has(active.dataset.id)) {
        e.preventDefault();
        const fid = active.dataset.id;
        expandedInline.delete(fid);
        renderRail();
        findFolderRowIn(list, fid)?.focus();
      }
    } else {
      const topFlyout = openFlyouts[openFlyouts.length - 1];
      const currentFlyout = active.closest('.tuck-flyout');
      const level = currentFlyout ? Number(currentFlyout.dataset.level) : 0;
      const openDir = currentFlyout?.dataset?.dir || (settings.side === 'left' ? 'right' : 'left');
      const closeDir = openDir === 'right' ? 'left' : 'right';

      if (active.dataset.isFolder === '1' && ((openDir === 'right' && e.key === 'ArrowRight') || (openDir === 'left' && e.key === 'ArrowLeft'))) {
        e.preventDefault();
        openFlyoutForFolder({ id: active.dataset.id }, active, level, { focusFirst: true });
      } else if (topFlyout && ((closeDir === 'left' && e.key === 'ArrowLeft') || (closeDir === 'right' && e.key === 'ArrowRight'))) {
        e.preventDefault();
        topFlyout.anchorEl?.focus();
        closeFlyoutsFrom(openFlyouts.length - 1);
      }
    }
  }

  // ---------- Subscribe to Live Updates ----------
  const stopBookmarks = subscribeBookmarkEvents(scheduleReload);
  const stopSettings = onSettingsChanged((next) => {
    const langChanged = next.language !== settings.language;
    const layoutChanged = next.side !== settings.side
      || next.displayMode !== settings.displayMode
      || next.pinnedStyle !== settings.pinnedStyle
      || next.drawerWidth !== settings.drawerWidth;
    const unpinned = settings.displayMode === 'pinned' && next.displayMode === 'auto-hide';
    settings = next;
    if (langChanged) {
      t = createTranslator(settings.language);
      applyDocumentLocale(settings.language);
    }
    if (layoutChanged) closeAllFlyouts();
    if (hostMode !== 'sidepanel' && (settings.displayMode === 'pinned' || keepOpen)) {
      isOpen = true;
    } else if (hostMode !== 'sidepanel' && unpinned && !rail.matches(':hover') && !needsFullViewport()) {
      isOpen = false;
      closeAllFlyouts();
    }
    syncVisualState();
    if (langChanged) {
      reloadBookmarks();
    }
  });

  await reloadBookmarks();
  syncVisualState();

  return {
    openDrawer: () => {
      clearTimeout(hoverCloseTimer);
      setDrawerOpen(true);
    },
    closeDrawer: () => setDrawerOpen(false),
    setKeepOpen: (nextKeep) => {
      keepOpen = Boolean(nextKeep);
      clearTimeout(hoverCloseTimer);
      clearTimeout(swapHoldTimer);
      swapHoldTimer = null;
      if (keepOpen) {
        isOpen = true;
        syncVisualState();
      } else if (hostMode !== 'sidepanel' && settings.displayMode === 'auto-hide') {
        setDrawerOpen(false);
      }
    },
    setPreviewWidth: (px) => {
      root.style.setProperty('--tuck-rail-width', `${px}px`);
    },
    closeAllFlyouts: () => closeAllFlyouts(),
    scheduleAutoClose,
    getSettings: () => settings,
    destroy: () => {
      clearTimeout(hoverOpenTimer);
      clearTimeout(hoverCloseTimer);
      clearTimeout(swapHoldTimer);
      clearTimeout(submenuHoverTimer);
      clearTimeout(toastTimer);
      clearTimeout(reloadDebounce);
      stopThemeWatch();
      stopBookmarks();
      stopSettings();
      window.removeEventListener('keydown', onKeyDown, true);
      window.removeEventListener('resize', onResize);
      document.removeEventListener('pointerdown', onDocPointerDown);
      root.remove();
    }
  };
}
