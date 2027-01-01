// Tuck 折签 — Chrome-Native Offline New Tab Page + Native Tuck Sidebar
// Zero external requests, zero innerHTML. Local wallpapers in IndexedDB; search via chrome.search.

import { mountTuckSidebar } from './shared/tuck-ui.js';
import { newTabRouting } from './shared/newtab-routing.js';
import { loadSettings, updateSettings, onSettingsChanged, applyThemeAttribute, watchSystemTheme } from './shared/settings.js';
import { getFaviconUrl, isNavigableUrl } from './shared/bookmarks-client.js';
import {
  createTranslator,
  applyDocumentLocale,
  applyStaticI18n,
  createLanguagePicker
} from './shared/i18n.js';

const DB_NAME = 'tuck_local_assets';
const STORE_NAME = 'kv';
const WALLPAPER_KEY = 'custom_wallpaper_blob';
const MAX_SHORTCUTS = 10;
const DARK_PRESETS = new Set(['slate-dusk', 'warm-dusk', 'obsidian']);
const SVG_NS = 'http://www.w3.org/2000/svg';

const $ = (id) => (typeof document !== 'undefined' ? document.getElementById(id) : null);
const $$ = (sel) => (typeof document !== 'undefined' ? Array.from(document.querySelectorAll(sel)) : []);

if (!newTabRouting) {
  $('ntp-override-settings')?.remove();
  $('ntp-override-divider')?.remove();
  $('ntp-onboarding')?.remove();
}

const bgEl = $('ntp-bg');
const wpImg = $('ntp-wallpaper-img');
const canvas = $('ntp-canvas');
const logoWrap = $('ntp-logo-wrap');
const logoImg = $('ntp-logo-img');
const searchForm = $('ntp-search-form');
const searchInput = $('ntp-search-input');
const searchClear = $('ntp-search-clear');
const shortcutsEl = $('ntp-shortcuts');
const clockBlock = $('ntp-clock-block');
const clockEl = $('ntp-clock');
const dateEl = $('ntp-date');
const customizeBtn = $('ntp-customize-btn');
const drawer = $('ntp-drawer');
const drawerClose = $('ntp-drawer-close');
const toggleEnable = $('ntp-toggle-enable');
const openNativeBtn = $('ntp-open-native');
const themeBtns = $$('[data-theme-val]');
const wpDefaultBtn = $('ntp-wp-default-btn');
const swatchBtns = $$('.ntp-swatch');
const fileInput = $('ntp-file-input');
const clearWpBtn = $('ntp-clear-wp');
const modeBtns = $$('[data-mode]');
const toggleShortcuts = $('ntp-toggle-shortcuts');
const restoreSitesBtn = $('ntp-restore-sites');
const toggleSearch = $('ntp-toggle-search');
const toggleLogo = $('ntp-toggle-logo');
const toggleClock = $('ntp-toggle-clock');
const toggleDate = $('ntp-toggle-date');
const clockControls = $('ntp-clock-controls');
const clockSizeInput = $('ntp-clock-size');
const clockSizeVal = $('ntp-clock-size-val');
const clockPosBtns = $$('[data-pos-val]');
const clockColorInput = $('ntp-clock-color');
const clockColorLabel = $('ntp-clock-color-label');
const clockColorReset = $('ntp-clock-color-reset');
const timeFormatSel = $('ntp-time-format');
const dateFormatSel = $('ntp-date-format');
const langPickerEl = $('ntp-language-picker');
const openSettingsBtn = $('ntp-open-settings');
const onboardingEl = $('ntp-onboarding');
const onboardingOpenBtn = $('ntp-onboarding-open');
const onboardingDismissBtn = $('ntp-onboarding-dismiss');
const toastEl = $('ntp-toast');
const toastTextEl = $('ntp-toast-text');
const toastUndoBtn = $('ntp-toast-undo');

let settings = null;
let t = createTranslator('auto');
let activeLocaleTag = 'zh-CN';
let langPicker = null;
let currentObjectUrl = null;
let clockTimer = null;
let toastTimer = null;
let undoAction = null;
let ctxMenuEl = null;
let modalEl = null;
let dragShortcutId = null;

// ---------- IndexedDB Local Wallpaper Store ----------
function openDb() {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, 1);
    req.onupgradeneeded = () => {
      if (!req.result.objectStoreNames.contains(STORE_NAME)) {
        req.result.createObjectStore(STORE_NAME);
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

async function idbGet(key) {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readonly');
    const req = tx.objectStore(STORE_NAME).get(key);
    req.onsuccess = () => resolve(req.result || null);
    req.onerror = () => reject(req.error);
  });
}

async function idbSet(key, val) {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    tx.objectStore(STORE_NAME).put(val, key);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

async function idbDelete(key) {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    tx.objectStore(STORE_NAME).delete(key);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

// ---------- SVG Helpers ----------
function makeSvg(defs) {
  const svg = document.createElementNS(SVG_NS, 'svg');
  svg.setAttribute('viewBox', '0 0 16 16');
  svg.setAttribute('fill', 'none');
  svg.setAttribute('aria-hidden', 'true');
  for (const d of defs) {
    const el = document.createElementNS(SVG_NS, d.tag || 'path');
    for (const [k, v] of Object.entries(d)) {
      if (k !== 'tag') el.setAttribute(k, v);
    }
    svg.appendChild(el);
  }
  return svg;
}

const ICONS = {
  more: () => makeSvg([
    { tag: 'circle', cx: '8', cy: '3.5', r: '1.15', fill: 'currentColor' },
    { tag: 'circle', cx: '8', cy: '8', r: '1.15', fill: 'currentColor' },
    { tag: 'circle', cx: '8', cy: '12.5', r: '1.15', fill: 'currentColor' }
  ]),
  plus: () => makeSvg([
    { d: 'M8 3.2v9.6M3.2 8h9.6', stroke: 'currentColor', 'stroke-width': '1.6', 'stroke-linecap': 'round' }
  ])
};

// ---------- Pure Omnibox Classification (URL vs Search Query) ----------
export function resolveOmniboxInput(raw) {
  const text = (typeof raw === 'string' ? raw : '').trim();
  if (!text) return { type: 'empty', value: '' };
  if (/^[a-z][a-z0-9+.-]*:/i.test(text) && isNavigableUrl(text)) {
    return { type: 'url', value: text };
  }
  if (!/\s/.test(text)) {
    if (/^localhost(?::\d+)?(?:[/?#].*)?$/i.test(text) || /^\d{1,3}(?:\.\d{1,3}){3}(?::\d+)?(?:[/?#].*)?$/.test(text)) {
      const candidate = `http://${text}`;
      if (isNavigableUrl(candidate)) return { type: 'url', value: candidate };
    }
    if (/^[a-z0-9-]+(?:\.[a-z0-9-]+)+(?::\d+)?(?:[/?#].*)?$/i.test(text)) {
      const candidate = `https://${text}`;
      if (isNavigableUrl(candidate)) return { type: 'url', value: candidate };
    }
  }
  return { type: 'search', value: text };
}

function hostnameOf(url) {
  try {
    return new URL(url).hostname.replace(/^www\./, '') || url;
  } catch {
    return url;
  }
}

// ---------- Toast ----------
function showToast(text, onUndo = null) {
  toastTextEl.textContent = text;
  undoAction = typeof onUndo === 'function' ? onUndo : null;
  toastUndoBtn.hidden = !undoAction;
  toastEl.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    toastEl.hidden = true;
    undoAction = null;
  }, undoAction ? 4500 : 2200);
}

toastUndoBtn?.addEventListener('click', async () => {
  const fn = undoAction;
  undoAction = null;
  toastEl.hidden = true;
  clearTimeout(toastTimer);
  if (fn) await fn();
});

// ---------- Pure Global Clock & Date Formatter (Intl.DateTimeFormat, 100% offline) ----------
function pad2(n) {
  return String(n).padStart(2, '0');
}

export function formatTimeValue(date, format = '24h') {
  const h24 = date.getHours();
  const h12 = h24 % 12 || 12;
  const mm = pad2(date.getMinutes());
  const ss = pad2(date.getSeconds());
  const ampm = h24 < 12 ? 'AM' : 'PM';
  switch (format) {
    case '24h-sec':
      return `${pad2(h24)}:${mm}:${ss}`;
    case '12h':
      return `${h12}:${mm}`;
    case '12h-ampm':
      return `${h12}:${mm} ${ampm}`;
    case '12h-sec-ampm':
      return `${h12}:${mm}:${ss} ${ampm}`;
    case '12h-zh':
      return `${h24 < 12 ? '上午' : '下午'}${h12}:${mm}`;
    case '24h':
    default:
      return `${pad2(h24)}:${mm}`;
  }
}

export function formatDateValue(date, format = 'auto-locale', localeTag = 'zh-CN') {
  const y = date.getFullYear();
  const m = pad2(date.getMonth() + 1);
  const d = pad2(date.getDate());
  try {
    switch (format) {
      case 'auto-locale':
        return new Intl.DateTimeFormat(localeTag || 'en-US', { month: 'long', day: 'numeric', weekday: 'short' }).format(date);
      case 'iso':
        return `${y}-${m}-${d}`;
      case 'dmy-slash':
        return `${d}/${m}/${y}`;
      case 'mdy-slash':
        return `${m}/${d}/${y}`;
      case 'dmy-dot':
        return `${d}.${m}.${y}`;
      case 'zh-CN-long':
        return new Intl.DateTimeFormat('zh-CN', { year: 'numeric', month: 'long', day: 'numeric', weekday: 'long' }).format(date);
      case 'zh-CN-short':
        return new Intl.DateTimeFormat('zh-CN', { month: 'long', day: 'numeric', weekday: 'short' }).format(date);
      case 'ja-JP':
        return new Intl.DateTimeFormat('ja-JP', { year: 'numeric', month: 'long', day: 'numeric', weekday: 'short' }).format(date);
      case 'ko-KR':
        return new Intl.DateTimeFormat('ko-KR', { year: 'numeric', month: 'long', day: 'numeric', weekday: 'long' }).format(date);
      case 'en-US':
        return new Intl.DateTimeFormat('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' }).format(date);
      case 'en-GB':
        return new Intl.DateTimeFormat('en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }).format(date);
      case 'en-short':
        return new Intl.DateTimeFormat('en-US', { weekday: 'short', month: 'short', day: 'numeric' }).format(date);
      case 'de-DE':
        return new Intl.DateTimeFormat('de-DE', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }).format(date);
      case 'fr-FR':
        return new Intl.DateTimeFormat('fr-FR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }).format(date);
      case 'es-ES':
        return new Intl.DateTimeFormat('es-ES', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }).format(date);
      case 'ru-RU':
        return new Intl.DateTimeFormat('ru-RU', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }).format(date);
      case 'ar-SA':
        return new Intl.DateTimeFormat('ar-SA', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }).format(date);
      default:
        return new Intl.DateTimeFormat(localeTag || 'en-US', { month: 'long', day: 'numeric', weekday: 'short' }).format(date);
    }
  } catch {
    return `${y}-${m}-${d}`;
  }
}

// ---------- Wallpaper & Theme ----------
async function applyWallpaper(s) {
  const preset = s.newtabWallpaper || 'default';
  bgEl.dataset.preset = preset === 'custom' ? 'default' : preset;

  wpDefaultBtn?.classList.toggle('is-selected', preset === 'default');
  wpDefaultBtn?.setAttribute('aria-pressed', String(preset === 'default'));

  for (const btn of swatchBtns) {
    btn.classList.toggle('is-selected', btn.dataset.wp === preset);
    btn.setAttribute('aria-checked', String(btn.dataset.wp === preset));
  }

  let hasCustom = false;
  if (preset === 'custom') {
    try {
      const blob = await idbGet(WALLPAPER_KEY);
      if (blob instanceof Blob) {
        if (currentObjectUrl) URL.revokeObjectURL(currentObjectUrl);
        currentObjectUrl = URL.createObjectURL(blob);
        wpImg.onerror = () => {
          wpImg.classList.remove('is-loaded');
          bgEl.classList.remove('has-custom');
          document.body.classList.toggle('is-dark-backdrop', DARK_PRESETS.has(bgEl.dataset.preset));
          if (currentObjectUrl) {
            URL.revokeObjectURL(currentObjectUrl);
            currentObjectUrl = null;
          }
          wpImg.removeAttribute('src');
        };
        wpImg.src = currentObjectUrl;
        wpImg.classList.add('is-loaded');
        hasCustom = true;
      }
    } catch {}
  }

  if (!hasCustom) {
    wpImg.classList.remove('is-loaded');
    if (currentObjectUrl) {
      URL.revokeObjectURL(currentObjectUrl);
      currentObjectUrl = null;
    }
    wpImg.removeAttribute('src');
  }

  bgEl.classList.toggle('has-custom', hasCustom);
  clearWpBtn.hidden = !hasCustom;
  document.body.classList.toggle('is-dark-backdrop', hasCustom || DARK_PRESETS.has(preset));
}

function applyLayout(s) {
  const padBase = 28;
  const isPinned = s.displayMode === 'pinned';
  const railW = isPinned ? (s.pinnedStyle === 'icon' ? 46 : s.drawerWidth) : 0;
  canvas.style.paddingLeft = `${s.side === 'left' ? padBase + railW : padBase}px`;
  canvas.style.paddingRight = `${s.side === 'right' ? padBase + railW : padBase}px`;
  if (clockBlock) {
    clockBlock.style.setProperty('--ntp-edge-left', `${s.side === 'left' ? padBase + railW : padBase}px`);
    clockBlock.style.setProperty('--ntp-edge-right', `${s.side === 'right' ? padBase + railW : padBase}px`);
  }
  drawer.dataset.side = isPinned && s.side === 'right' ? 'left' : 'right';
}

function applyClockAppearance(s, colorOverride = null) {
  if (!clockBlock) return;
  const size = s.newtabClockSize || 48;
  const color = colorOverride !== null ? colorOverride : (s.newtabClockColor || '');
  clockBlock.dataset.pos = s.newtabClockPosition || 'top-right';
  clockBlock.style.setProperty('--ntp-clock-size', `${size}px`);
  if (color) {
    clockBlock.style.setProperty('--ntp-clock-color', color);
  } else {
    clockBlock.style.removeProperty('--ntp-clock-color');
  }
}

function syncClockColorControl(s) {
  if (!clockColorInput || !clockColorLabel || !clockColorReset) return;
  if (s.newtabClockColor) {
    clockColorInput.value = s.newtabClockColor;
    clockColorLabel.textContent = s.newtabClockColor.toUpperCase();
    clockColorReset.hidden = false;
  } else {
    clockColorInput.value = document.body.classList.contains('is-dark-backdrop') || document.documentElement.dataset.theme === 'dark' ? '#f4f6fa' : '#1a1a1a';
    clockColorLabel.textContent = t('ntpAuto');
    clockColorReset.hidden = true;
  }
}

function applyLocale(s) {
  const entry = applyDocumentLocale(s.language);
  activeLocaleTag = entry.tag;
  t = createTranslator(s.language);
  applyStaticI18n(t);
  document.title = t('ntpTitle');
  langPicker?.refresh();
}

function applyControls(s) {
  applyThemeAttribute(s.theme, document.documentElement, s.customBgColor);

  if (toggleEnable) toggleEnable.checked = s.enableCustomNewtab;
  if (openNativeBtn) openNativeBtn.hidden = s.enableCustomNewtab;

  for (const btn of themeBtns) {
    btn.classList.toggle('is-selected', btn.dataset.themeVal === s.theme);
    btn.setAttribute('aria-checked', String(btn.dataset.themeVal === s.theme));
  }
  for (const btn of modeBtns) {
    btn.classList.toggle('is-selected', btn.dataset.mode === s.newtabShortcutMode);
  }

  logoWrap.hidden = !s.newtabShowLogo;
  searchForm.hidden = !s.newtabShowSearch;
  shortcutsEl.hidden = !s.newtabShowShortcuts;
  const anyClock = s.newtabShowClock || s.newtabShowDate;
  clockBlock.hidden = !anyClock;
  clockEl.hidden = !s.newtabShowClock;
  dateEl.hidden = !s.newtabShowDate;
  if (clockControls) clockControls.hidden = !anyClock;

  toggleShortcuts.checked = s.newtabShowShortcuts;
  toggleSearch.checked = s.newtabShowSearch;
  toggleLogo.checked = s.newtabShowLogo;
  toggleClock.checked = s.newtabShowClock;
  toggleDate.checked = s.newtabShowDate;

  if (clockSizeInput) clockSizeInput.value = String(s.newtabClockSize || 48);
  if (clockSizeVal) clockSizeVal.textContent = `${s.newtabClockSize || 48}px`;
  for (const btn of clockPosBtns) {
    btn.classList.toggle('is-selected', btn.dataset.posVal === s.newtabClockPosition);
    btn.setAttribute('aria-checked', String(btn.dataset.posVal === s.newtabClockPosition));
  }
  syncClockColorControl(s);
  if (timeFormatSel) timeFormatSel.value = s.newtabTimeFormat || '24h';
  if (dateFormatSel) dateFormatSel.value = s.newtabDateFormat || 'auto-locale';

  applyClockAppearance(s);
  if (onboardingEl) {
    onboardingEl.hidden = Boolean(s.newtabOnboardingDismissed);
    const raiseForClock = (s.newtabShowClock || s.newtabShowDate) && s.newtabClockPosition === 'bottom-center';
    onboardingEl.classList.toggle('is-raised', raiseForClock);
    if (raiseForClock) {
      const sz = s.newtabClockSize || 48;
      const offset = Math.max(92, Math.round(sz * 1.42 + 42));
      onboardingEl.style.setProperty('--ntp-raise-bottom', `${offset}px`);
    } else {
      onboardingEl.style.removeProperty('--ntp-raise-bottom');
    }
  }
  restoreSitesBtn.hidden = !(s.newtabShortcutMode === 'top-sites' && s.newtabHiddenTopSites.length > 0);
}

// ---------- Clock (aligned to next second for *-sec formats, otherwise next minute) ----------
function updateClock() {
  clearTimeout(clockTimer);
  if (!settings || !(settings.newtabShowClock || settings.newtabShowDate)) return;
  const now = new Date();
  clockEl.textContent = formatTimeValue(now, settings.newtabTimeFormat);
  dateEl.textContent = formatDateValue(now, settings.newtabDateFormat, activeLocaleTag);
  const needsSeconds = settings.newtabShowClock && (settings.newtabTimeFormat === '24h-sec' || settings.newtabTimeFormat === '12h-sec-ampm');
  const delayMs = needsSeconds
    ? 1000 - now.getMilliseconds() + 20
    : (60 - now.getSeconds()) * 1000 - now.getMilliseconds() + 40;
  clockTimer = setTimeout(updateClock, Math.max(200, delayMs));
}

// ---------- Shortcut Context Menu & Modals ----------
function closeCtxMenu() {
  if (ctxMenuEl) {
    const owner = ctxMenuEl._ownerBtn;
    if (owner) owner.setAttribute('aria-expanded', 'false');
    ctxMenuEl.remove();
    ctxMenuEl = null;
  }
}

function openTileMenu(btn, items) {
  closeCtxMenu();
  const menu = document.createElement('div');
  menu.className = 'tuck-ctx-menu';
  menu.setAttribute('role', 'menu');
  menu._ownerBtn = btn;

  for (const item of items) {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'tuck-ctx-item' + (item.danger ? ' is-danger' : '');
    b.textContent = item.label;
    b.addEventListener('click', (e) => {
      e.stopPropagation();
      closeCtxMenu();
      item.action?.();
    });
    menu.appendChild(b);
  }

  menu.style.visibility = 'hidden';
  document.body.appendChild(menu);
  const r = btn.getBoundingClientRect();
  const mw = menu.offsetWidth;
  const mh = menu.offsetHeight;
  menu.style.left = `${Math.max(8, Math.min(window.innerWidth - mw - 8, r.right - mw))}px`;
  menu.style.top = `${Math.max(8, Math.min(window.innerHeight - mh - 8, r.bottom + 4))}px`;
  menu.style.visibility = '';
  btn.setAttribute('aria-expanded', 'true');
  ctxMenuEl = menu;
}

function closeModal() {
  if (modalEl) {
    modalEl.remove();
    modalEl = null;
  }
}

function openShortcutModal(existing = null) {
  closeModal();
  const scrim = document.createElement('div');
  scrim.className = 'tuck-modal-scrim';
  scrim.addEventListener('pointerdown', (e) => {
    if (e.target === scrim) closeModal();
  });

  const form = document.createElement('form');
  form.className = 'tuck-modal';

  const h = document.createElement('h3');
  h.className = 'tuck-modal-title';
  h.textContent = existing ? t('ntpModalEditShortcut') : t('ntpModalAddShortcut');

  const fTitle = makeField(t('fieldName'), 'text', existing?.title || '', t('placeholderBookmark'), true);
  const fUrl = makeField(t('fieldUrl'), 'text', existing?.url || 'https://', 'https://example.com', true);

  const actions = document.createElement('div');
  actions.className = 'tuck-modal-actions';
  const cancelBtn = document.createElement('button');
  cancelBtn.type = 'button';
  cancelBtn.className = 'tuck-btn';
  cancelBtn.textContent = t('cancel');
  cancelBtn.addEventListener('click', closeModal);

  const saveBtn = document.createElement('button');
  saveBtn.type = 'submit';
  saveBtn.className = 'tuck-btn tuck-btn-primary';
  saveBtn.textContent = existing ? t('save') : t('add');

  actions.append(cancelBtn, saveBtn);
  form.append(h, fTitle.wrap, fUrl.wrap, actions);

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const title = fTitle.input.value.trim();
    const resolved = resolveOmniboxInput(fUrl.input.value);
    if (resolved.type !== 'url') {
      showToast(t('ntpToastBadUrl'));
      return;
    }
    const url = resolved.value;
    const list = [...settings.newtabCustomShortcuts];
    if (existing) {
      const idx = list.findIndex((x) => x.id === existing.id);
      if (idx >= 0) list[idx] = { ...list[idx], title: title || hostnameOf(url), url };
    } else if (list.length < MAX_SHORTCUTS) {
      const id = (crypto.randomUUID && crypto.randomUUID()) || `sc-${Date.now()}`;
      list.push({ id, title: title || hostnameOf(url), url });
    }
    closeModal();
    await updateSettings({ newtabCustomShortcuts: list });
  });

  scrim.appendChild(form);
  document.body.appendChild(scrim);
  modalEl = scrim;
  requestAnimationFrame(() => {
    fTitle.input.focus();
    fTitle.input.select();
  });
}

function makeField(label, type, value, placeholder, required) {
  const wrap = document.createElement('div');
  wrap.className = 'tuck-field';
  const lbl = document.createElement('label');
  lbl.textContent = label;
  const input = document.createElement('input');
  input.type = type;
  input.value = value;
  input.placeholder = placeholder;
  input.required = required;
  wrap.append(lbl, input);
  return { wrap, input };
}

// ---------- Shortcuts Rendering (Chrome Top Sites / Custom + Drag & Drop) ----------
async function renderShortcuts() {
  shortcutsEl.textContent = '';
  if (!settings || !settings.newtabShowShortcuts) return;

  const isCustom = settings.newtabShortcutMode === 'custom';
  let items = [];

  if (isCustom) {
    items = settings.newtabCustomShortcuts.filter((s) => isNavigableUrl(s.url)).slice(0, MAX_SHORTCUTS);
  } else {
    let sites = [];
    try {
      sites = await chrome.topSites.get();
    } catch {}
    const hidden = new Set(settings.newtabHiddenTopSites);
    items = (sites || [])
      .filter((s) => isNavigableUrl(s?.url) && !hidden.has(s.url))
      .slice(0, MAX_SHORTCUTS)
      .map((s) => ({ id: s.url, title: (s.title || '').trim() || hostnameOf(s.url), url: s.url }));
  }

  for (const item of items) {
    shortcutsEl.appendChild(createShortcutTile(item, isCustom));
  }

  if (isCustom && items.length < MAX_SHORTCUTS) {
    const addBtn = document.createElement('button');
    addBtn.type = 'button';
    addBtn.className = 'ntp-tile';
    addBtn.addEventListener('click', () => openShortcutModal(null));

    const iconWrap = document.createElement('div');
    iconWrap.className = 'ntp-tile-icon';
    iconWrap.appendChild(ICONS.plus());

    const label = document.createElement('span');
    label.className = 'ntp-site-title';
    label.textContent = t('ntpAddShortcut');

    addBtn.append(iconWrap, label);
    shortcutsEl.appendChild(addBtn);
  }
}

function createShortcutTile(item, isCustom) {
  const tile = document.createElement('a');
  tile.className = 'ntp-tile';
  tile.href = item.url;
  tile.title = `${item.title}\n${item.url}`;

  const iconWrap = document.createElement('div');
  iconWrap.className = 'ntp-tile-icon';
  const favSize = (window.devicePixelRatio || 1) >= 1.5 ? 48 : 32;
  const fav = getFaviconUrl(item.url, favSize);
  const labelText = item.title || hostnameOf(item.url);

  if (fav) {
    const img = document.createElement('img');
    img.alt = '';
    img.width = 24;
    img.height = 24;
    img.decoding = 'async';
    img.src = fav;
    img.addEventListener('error', () => {
      iconWrap.textContent = (labelText[0] || '•').toUpperCase();
    }, { once: true });
    iconWrap.appendChild(img);
  } else {
    iconWrap.textContent = (labelText[0] || '•').toUpperCase();
  }

  const label = document.createElement('span');
  label.className = 'ntp-site-title';
  label.textContent = labelText;

  const moreBtn = document.createElement('button');
  moreBtn.type = 'button';
  moreBtn.className = 'ntp-tile-more';
  moreBtn.title = t('ntpMoreActions');
  moreBtn.setAttribute('aria-label', `${labelText} · ${t('ntpMoreActions')}`);
  moreBtn.setAttribute('aria-expanded', 'false');
  moreBtn.appendChild(ICONS.more());
  moreBtn.addEventListener('click', (e) => {
    e.preventDefault();
    e.stopPropagation();
    const menuItems = isCustom
      ? [
          { label: t('ntpEditShortcut'), action: () => openShortcutModal(item) },
          {
            label: t('ntpRemove'),
            danger: true,
            action: async () => {
              const prev = [...settings.newtabCustomShortcuts];
              const next = prev.filter((x) => x.id !== item.id);
              await updateSettings({ newtabCustomShortcuts: next });
              showToast(t('ntpToastRemovedShortcut'), () => updateSettings({ newtabCustomShortcuts: prev }));
            }
          }
        ]
      : [
          {
            label: t('ntpRemove'),
            danger: true,
            action: async () => {
              const prev = [...settings.newtabHiddenTopSites];
              const next = Array.from(new Set([...prev, item.url]));
              await updateSettings({ newtabHiddenTopSites: next });
              showToast(t('ntpToastRemovedTopSite'), () => updateSettings({ newtabHiddenTopSites: prev }));
            }
          }
        ];
    openTileMenu(moreBtn, menuItems);
  });

  if (isCustom) {
    tile.draggable = true;
    tile.addEventListener('dragstart', (e) => {
      dragShortcutId = item.id;
      tile.classList.add('is-dragging');
      e.dataTransfer.effectAllowed = 'move';
      try { e.dataTransfer.setData('text/plain', item.id); } catch {}
    });
    tile.addEventListener('dragend', () => {
      dragShortcutId = null;
      tile.classList.remove('is-dragging');
      for (const el of shortcutsEl.querySelectorAll('.drop-before, .drop-after')) {
        el.classList.remove('drop-before', 'drop-after');
      }
    });
    tile.addEventListener('dragover', (e) => {
      if (!dragShortcutId || dragShortcutId === item.id) return;
      e.preventDefault();
      e.dataTransfer.dropEffect = 'move';
      const r = tile.getBoundingClientRect();
      tile.classList.toggle('drop-before', e.clientX < r.left + r.width / 2);
      tile.classList.toggle('drop-after', e.clientX >= r.left + r.width / 2);
    });
    tile.addEventListener('dragleave', () => {
      tile.classList.remove('drop-before', 'drop-after');
    });
    tile.addEventListener('drop', async (e) => {
      if (!dragShortcutId || dragShortcutId === item.id) return;
      e.preventDefault();
      const insertBefore = tile.classList.contains('drop-before');
      tile.classList.remove('drop-before', 'drop-after');
      const list = [...settings.newtabCustomShortcuts];
      const srcIdx = list.findIndex((x) => x.id === dragShortcutId);
      const dstIdx = list.findIndex((x) => x.id === item.id);
      if (srcIdx < 0 || dstIdx < 0) return;
      const [moved] = list.splice(srcIdx, 1);
      const newDstIdx = list.findIndex((x) => x.id === item.id);
      list.splice(insertBefore ? newDstIdx : newDstIdx + 1, 0, moved);
      dragShortcutId = null;
      await updateSettings({ newtabCustomShortcuts: list });
    });
  }

  tile.append(iconWrap, label, moreBtn);
  return tile;
}

// ---------- Search Submission ----------
searchInput?.addEventListener('input', () => {
  searchClear.hidden = !searchInput.value;
});

searchClear?.addEventListener('click', () => {
  searchInput.value = '';
  searchClear.hidden = true;
  searchInput.focus();
});

searchForm?.addEventListener('submit', async (e) => {
  e.preventDefault();
  const parsed = resolveOmniboxInput(searchInput.value);
  if (parsed.type === 'empty') return;
  if (parsed.type === 'url') {
    window.location.href = parsed.value;
    return;
  }
  try {
    const res = await chrome.runtime.sendMessage({
      type: 'SEARCH_QUERY',
      text: parsed.value,
      disposition: 'CURRENT_TAB'
    });
    if (res && res.ok === false) {
      showToast(t('ntpToastSearchFailed'));
    }
  } catch {
    showToast(t('ntpToastSearchFailed'));
  }
});

// ---------- Customize Drawer Events ----------
function setDrawerOpen(open) {
  if (!open) langPicker?.close();
  drawer.hidden = !open;
  customizeBtn.setAttribute('aria-expanded', String(open));
}

customizeBtn?.addEventListener('click', (e) => {
  e.stopPropagation();
  setDrawerOpen(drawer.hidden);
});

drawerClose?.addEventListener('click', () => setDrawerOpen(false));

if (typeof document !== 'undefined') {
  document.addEventListener('pointerdown', (e) => {
    if (ctxMenuEl && !ctxMenuEl.contains(e.target) && !ctxMenuEl._ownerBtn?.contains(e.target)) {
      closeCtxMenu();
    }
    if (drawer && !drawer.hidden && !drawer.contains(e.target) && !customizeBtn.contains(e.target) && !modalEl?.contains(e.target) && !e.target.closest?.('.tuck-lang-popover')) {
      setDrawerOpen(false);
    }
  });

  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    if (document.querySelector('.tuck-root .tuck-modal-scrim, .tuck-root .tuck-ctx-menu, .tuck-root .tuck-flyout')) return;
    if (modalEl) { closeModal(); return; }
    if (ctxMenuEl) { closeCtxMenu(); return; }
    if (drawer && !drawer.hidden) { setDrawerOpen(false); return; }
    if (document.activeElement === searchInput && searchInput.value) {
      searchInput.value = '';
      searchClear.hidden = true;
    }
  });

  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) updateClock();
  });
}

toggleEnable?.addEventListener('change', async () => {
  await updateSettings({ enableCustomNewtab: toggleEnable.checked });
  showToast(toggleEnable.checked ? t('ntpToastEnabled') : t('ntpToastDisabled'));
});

openNativeBtn?.addEventListener('click', () => {
  chrome.runtime.sendMessage({ type: 'OPEN_NATIVE_NEWTAB' }).catch(() => {});
});

for (const btn of themeBtns) {
  btn.addEventListener('click', () => updateSettings({ theme: btn.dataset.themeVal }));
}

wpDefaultBtn?.addEventListener('click', () => updateSettings({ newtabWallpaper: 'default' }));

for (const btn of swatchBtns) {
  btn.addEventListener('click', () => updateSettings({ newtabWallpaper: btn.dataset.wp }));
}

clockSizeInput?.addEventListener('input', () => {
  const sz = Number(clockSizeInput.value);
  clockSizeVal.textContent = `${sz}px`;
  clockBlock?.style.setProperty('--ntp-clock-size', `${sz}px`);
});
clockSizeInput?.addEventListener('change', () => updateSettings({ newtabClockSize: Number(clockSizeInput.value) }));

for (const btn of clockPosBtns) {
  btn.addEventListener('click', () => updateSettings({ newtabClockPosition: btn.dataset.posVal }));
}

clockColorInput?.addEventListener('input', () => {
  const hex = clockColorInput.value;
  clockColorLabel.textContent = hex.toUpperCase();
  clockColorReset.hidden = false;
  applyClockAppearance(settings, hex);
});
clockColorInput?.addEventListener('change', () => updateSettings({ newtabClockColor: clockColorInput.value }));
clockColorReset?.addEventListener('click', () => updateSettings({ newtabClockColor: '' }));

timeFormatSel?.addEventListener('change', () => updateSettings({ newtabTimeFormat: timeFormatSel.value }));
dateFormatSel?.addEventListener('change', () => updateSettings({ newtabDateFormat: dateFormatSel.value }));

fileInput?.addEventListener('change', async () => {
  const file = fileInput.files?.[0];
  fileInput.value = '';
  if (!file || !file.type.startsWith('image/')) return;
  try {
    await idbSet(WALLPAPER_KEY, file);
    await updateSettings({ newtabWallpaper: 'custom' });
  } catch {
    showToast(t('ntpToastWallpaperFailed'));
  }
});

clearWpBtn?.addEventListener('click', async () => {
  await idbDelete(WALLPAPER_KEY);
  await updateSettings({ newtabWallpaper: 'default' });
});

for (const btn of modeBtns) {
  btn.addEventListener('click', () => updateSettings({ newtabShortcutMode: btn.dataset.mode }));
}

toggleShortcuts?.addEventListener('change', () => updateSettings({ newtabShowShortcuts: toggleShortcuts.checked }));
restoreSitesBtn?.addEventListener('click', () => updateSettings({ newtabHiddenTopSites: [] }));
toggleSearch?.addEventListener('change', () => updateSettings({ newtabShowSearch: toggleSearch.checked }));
toggleLogo?.addEventListener('change', () => updateSettings({ newtabShowLogo: toggleLogo.checked }));
toggleClock?.addEventListener('change', () => updateSettings({ newtabShowClock: toggleClock.checked }));
toggleDate?.addEventListener('change', () => updateSettings({ newtabShowDate: toggleDate.checked }));
openSettingsBtn?.addEventListener('click', () => chrome.runtime.sendMessage({ type: 'OPEN_OPTIONS' }).catch(() => {}));
onboardingOpenBtn?.addEventListener('click', () => setDrawerOpen(true));
onboardingDismissBtn?.addEventListener('click', () => updateSettings({ newtabOnboardingDismissed: true }));

// ---------- Init (guard DOM so pure exports stay importable in Node tests) ----------
if (typeof document !== 'undefined' && bgEl) {
  logoImg.src = chrome.runtime.getURL((window.devicePixelRatio || 1) >= 1.5 ? 'icons/icon-128.png' : 'icons/icon-48.png');

  (async () => {
    settings = await loadSettings();
    langPicker = createLanguagePicker(langPickerEl, {
      getCurrent: () => settings?.language || 'auto',
      getT: () => t,
      onSelect: (tag) => updateSettings({ language: tag })
    });
    applyLocale(settings);
    applyControls(settings);
    applyLayout(settings);
    await applyWallpaper(settings);
    syncClockColorControl(settings);
    updateClock();
    await renderShortcuts();

    if (settings.newtabShowSearch) {
      requestAnimationFrame(() => searchInput?.focus());
    }

    await mountTuckSidebar({
      hostMode: 'newtab',
      container: document.body
    });

    watchSystemTheme(() => settings?.theme || 'system', document.documentElement, () => settings?.customBgColor || '', () => {
      syncClockColorControl(settings);
    });

    onSettingsChanged(async (next) => {
      const langChanged = next.language !== settings.language;
      const wpChanged = next.newtabWallpaper !== settings.newtabWallpaper;
      const scChanged = next.newtabShortcutMode !== settings.newtabShortcutMode
        || next.newtabShowShortcuts !== settings.newtabShowShortcuts
        || JSON.stringify(next.newtabHiddenTopSites) !== JSON.stringify(settings.newtabHiddenTopSites)
        || JSON.stringify(next.newtabCustomShortcuts) !== JSON.stringify(settings.newtabCustomShortcuts);
      settings = next;
      if (langChanged) applyLocale(settings);
      applyControls(settings);
      applyLayout(settings);
      updateClock();
      if (wpChanged) {
        await applyWallpaper(settings);
        syncClockColorControl(settings);
      }
      if (scChanged || langChanged) await renderShortcuts();
    });
  })();
}
