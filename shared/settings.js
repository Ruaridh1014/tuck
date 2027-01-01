// Tuck 折签 — Local Settings Store & Defaults (100% offline, chrome.storage.local only)

import { normalizeLanguageSetting } from './i18n-catalog.js';

export const DEFAULT_SETTINGS = Object.freeze({
  language: 'auto',            // 'auto' (browser preferred list) or BCP 47 tag from LOCALE_CATALOG
  side: 'left',                // 'left' | 'right'
  displayMode: 'auto-hide',    // 'auto-hide' | 'pinned'
  pinnedStyle: 'icon',         // 'icon' (46px ultra-slim) | 'icon-text' (204px)
  drawerWidth: 216,            // px when expanded / icon-text rail
  theme: 'system',             // 'system' | 'light' | 'dark'
  customBgColor: '',           // '' = auto-match browser/OS surface; '#rrggbb' = custom theme override
  hoverDelayMs: 90,            // edge trigger anti-misclick delay
  hotspotWidth: 6,             // invisible edge strip width (px)
  enableCustomNewtab: true,    // conditional redirect for new tabs (real ON/OFF switch, zero footer bar)
  newtabWallpaper: 'default',  // 'default' | 'slate-dusk' | 'obsidian' | 'warm-dusk' | 'sage' | 'sand' | 'sky' | 'custom'
  newtabShowLogo: true,
  newtabShowSearch: true,
  newtabShowClock: false,
  newtabShowDate: false,
  newtabClockSize: 48,         // px (24–96)
  newtabClockPosition: 'top-right', // 'top-left' | 'top-center' | 'top-right' | 'bottom-left' | 'bottom-center' | 'bottom-right'
  newtabClockColor: '',        // '' = auto contrast; '#rrggbb' = custom
  newtabTimeFormat: '24h',     // '24h' | '24h-sec' | '12h' | '12h-ampm' | '12h-zh' | '12h-sec-ampm'
  newtabDateFormat: 'auto-locale', // 'auto-locale' or global preset key
  newtabShortcutMode: 'top-sites', // 'top-sites' | 'custom'
  newtabShowShortcuts: true,
  newtabOnboardingDismissed: false,
  newtabHiddenTopSites: [],
  newtabCustomShortcuts: []
});

const STORAGE_KEY = 'tuck_settings_v1';

export function sanitizeSettings(raw = {}) {
  const input = raw && typeof raw === 'object' ? raw : {};
  const s = { ...DEFAULT_SETTINGS, ...input };
  s.language = normalizeLanguageSetting(input.language);
  if (s.side !== 'left' && s.side !== 'right') s.side = DEFAULT_SETTINGS.side;
  if (s.displayMode !== 'auto-hide' && s.displayMode !== 'pinned') s.displayMode = DEFAULT_SETTINGS.displayMode;
  if (s.pinnedStyle !== 'icon' && s.pinnedStyle !== 'icon-text') s.pinnedStyle = DEFAULT_SETTINGS.pinnedStyle;
  if (s.theme !== 'system' && s.theme !== 'light' && s.theme !== 'dark') s.theme = DEFAULT_SETTINGS.theme;
  s.customBgColor = normalizeHexColor(s.customBgColor);
  if (s.newtabWallpaper === 'mist-light') s.newtabWallpaper = 'default';
  const wpAllowed = new Set(['default', 'slate-dusk', 'obsidian', 'warm-dusk', 'sage', 'sand', 'sky', 'custom']);
  if (!wpAllowed.has(s.newtabWallpaper)) s.newtabWallpaper = DEFAULT_SETTINGS.newtabWallpaper;
  if (s.newtabShortcutMode !== 'top-sites' && s.newtabShortcutMode !== 'custom') {
    s.newtabShortcutMode = DEFAULT_SETTINGS.newtabShortcutMode;
  }
  s.drawerWidth = clampInt(s.drawerWidth, 160, 480, DEFAULT_SETTINGS.drawerWidth);
  s.hoverDelayMs = clampInt(s.hoverDelayMs, 0, 400, DEFAULT_SETTINGS.hoverDelayMs);
  s.hotspotWidth = clampInt(s.hotspotWidth, 3, 16, DEFAULT_SETTINGS.hotspotWidth);
  s.enableCustomNewtab = input.enableCustomNewtab !== false;
  s.newtabShowLogo = input.newtabShowLogo !== false;
  s.newtabShowSearch = input.newtabShowSearch !== false;
  s.newtabShowClock = Boolean(s.newtabShowClock);
  s.newtabShowDate = Boolean(s.newtabShowDate);
  s.newtabClockSize = clampInt(s.newtabClockSize, 24, 96, DEFAULT_SETTINGS.newtabClockSize);
  const posAllowed = new Set(['top-left', 'top-center', 'top-right', 'bottom-left', 'bottom-center', 'bottom-right']);
  if (!posAllowed.has(s.newtabClockPosition)) s.newtabClockPosition = DEFAULT_SETTINGS.newtabClockPosition;
  s.newtabClockColor = normalizeHexColor(s.newtabClockColor);
  const timeFmtAllowed = new Set(['24h', '24h-sec', '12h', '12h-ampm', '12h-zh', '12h-sec-ampm']);
  if (!timeFmtAllowed.has(s.newtabTimeFormat)) s.newtabTimeFormat = DEFAULT_SETTINGS.newtabTimeFormat;
  const dateFmtAllowed = new Set([
    'auto-locale',
    'zh-CN-long', 'zh-CN-short', 'ja-JP', 'ko-KR',
    'en-US', 'en-GB', 'en-short',
    'iso', 'dmy-slash', 'mdy-slash', 'dmy-dot',
    'de-DE', 'fr-FR', 'es-ES', 'ru-RU', 'ar-SA'
  ]);
  if (!dateFmtAllowed.has(s.newtabDateFormat)) s.newtabDateFormat = DEFAULT_SETTINGS.newtabDateFormat;
  // Migrate legacy newtabShowTopSites flag cleanly
  if (input.newtabShowShortcuts === undefined && input.newtabShowTopSites === false) {
    s.newtabShowShortcuts = false;
  } else {
    s.newtabShowShortcuts = input.newtabShowShortcuts !== false;
  }
  s.newtabOnboardingDismissed = Boolean(input.newtabOnboardingDismissed);
  s.newtabHiddenTopSites = Array.isArray(input.newtabHiddenTopSites)
    ? Array.from(new Set(input.newtabHiddenTopSites.filter((u) => typeof u === 'string' && u.trim()))).slice(0, 100)
    : [];
  s.newtabCustomShortcuts = Array.isArray(input.newtabCustomShortcuts)
    ? input.newtabCustomShortcuts
        .filter((item) => item && typeof item.url === 'string' && item.url.trim())
        .slice(0, 10)
        .map((item, idx) => ({
          id: typeof item.id === 'string' && item.id ? item.id : `sc-${idx}`,
          title: typeof item.title === 'string' ? item.title.trim().slice(0, 80) : '',
          url: item.url.trim()
        }))
    : [];
  return s;
}

function normalizeHexColor(val) {
  if (typeof val !== 'string') return '';
  const trimmed = val.trim();
  return /^#[0-9a-f]{6}$/i.test(trimmed) ? trimmed.toLowerCase() : '';
}

export function isLightHexColor(hex) {
  const clean = normalizeHexColor(hex);
  if (!clean) return true;
  const r = parseInt(clean.slice(1, 3), 16) / 255;
  const g = parseInt(clean.slice(3, 5), 16) / 255;
  const b = parseInt(clean.slice(5, 7), 16) / 255;
  const lin = (c) => (c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4));
  const lum = 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
  return lum > 0.42;
}

function clampInt(val, min, max, fallback) {
  const n = Number(val);
  if (!Number.isFinite(n)) return fallback;
  return Math.max(min, Math.min(max, Math.round(n)));
}

export async function loadSettings() {
  try {
    const res = await chrome.storage.local.get(STORAGE_KEY);
    return sanitizeSettings(res?.[STORAGE_KEY]);
  } catch {
    return { ...DEFAULT_SETTINGS };
  }
}

export async function updateSettings(patch) {
  const current = await loadSettings();
  const next = sanitizeSettings({ ...current, ...patch });
  await chrome.storage.local.set({ [STORAGE_KEY]: next });
  return next;
}

export function onSettingsChanged(callback) {
  const listener = (changes, area) => {
    if (area === 'local' && changes[STORAGE_KEY]) {
      callback(sanitizeSettings(changes[STORAGE_KEY].newValue));
    }
  };
  chrome.storage.onChanged.addListener(listener);
  return () => chrome.storage.onChanged.removeListener(listener);
}

export function resolveTheme(themeSetting) {
  if (themeSetting === 'light' || themeSetting === 'dark') return themeSetting;
  return window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

export function applyThemeAttribute(themeSetting, rootEl = document.documentElement, customBgColor = '') {
  const custom = normalizeHexColor(customBgColor);
  if (custom) {
    const isLight = isLightHexColor(custom);
    rootEl.dataset.theme = isLight ? 'light' : 'dark';
    rootEl.dataset.customSurface = '1';
    rootEl.style.setProperty('--tuck-custom-surface', custom);
    rootEl.style.setProperty('--tuck-custom-text', isLight ? '#1a1a1a' : '#f2f2f2');
  } else {
    delete rootEl.dataset.customSurface;
    rootEl.style.removeProperty('--tuck-custom-surface');
    rootEl.style.removeProperty('--tuck-custom-text');
    rootEl.dataset.theme = resolveTheme(themeSetting);
  }
}

export function watchSystemTheme(getThemeSetting, rootEl = document.documentElement, getCustomBgColor = () => '', onDidChange = null) {
  if (!window.matchMedia) return () => {};
  const mq = window.matchMedia('(prefers-color-scheme: dark)');
  const onChange = () => {
    if (!normalizeHexColor(getCustomBgColor()) && getThemeSetting() === 'system') {
      applyThemeAttribute('system', rootEl, '');
      onDidChange?.();
    }
  };
  mq.addEventListener('change', onChange);
  return () => mq.removeEventListener('change', onChange);
}
