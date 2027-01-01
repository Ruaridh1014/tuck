// Tuck 折签 — Options Page Controller

import {
  DEFAULT_SETTINGS,
  loadSettings,
  updateSettings,
  onSettingsChanged,
  applyThemeAttribute,
  watchSystemTheme
} from './shared/settings.js';
import { mountTuckSidebar } from './shared/tuck-ui.js';
import { newTabRouting } from './shared/newtab-routing.js';
import {
  createTranslator,
  applyDocumentLocale,
  applyStaticI18n,
  createLanguagePicker
} from './shared/i18n.js';

const mainEl = document.getElementById('opt-main');
const previewLabel = document.getElementById('opt-preview-label');
const previewToggleBtn = document.getElementById('opt-preview-toggle');
const hotspotFlash = document.getElementById('opt-hotspot-flash');
const widthInput = document.getElementById('opt-width');
const widthVal = document.getElementById('opt-width-val');
const delayInput = document.getElementById('opt-delay');
const delayVal = document.getElementById('opt-delay-val');
const hotspotInput = document.getElementById('opt-hotspot');
const hotspotVal = document.getElementById('opt-hotspot-val');
const enableNewtabInput = newTabRouting ? document.getElementById('opt-enable-newtab') : null;
const langPickerEl = document.getElementById('opt-language-picker');
const customBgInput = document.getElementById('opt-custom-bg');
const customBgLabel = document.getElementById('opt-custom-bg-label');
const customBgReset = document.getElementById('opt-custom-bg-reset');
const resetBtn = document.getElementById('opt-reset');
const statusEl = document.getElementById('opt-status');
const rowPinnedStyle = document.getElementById('row-pinned-style');
const segmentedGroups = Array.from(document.querySelectorAll('.opt-segmented'));

if (newTabRouting) {
  document.getElementById('opt-newtab-routing').hidden = false;
  document.getElementById('opt-manual-home').remove();
} else {
  document.getElementById('opt-newtab-routing').remove();
  document.getElementById('opt-home-title').dataset.i18n = 'optManualHomeTitle';
  document.getElementById('opt-manual-home').hidden = false;
}

let current = { ...DEFAULT_SETTINGS };
let renderedLang = null;
let t = createTranslator(current.language);
let langPicker = null;
let statusTimer = null;
let hotspotFlashTimer = null;
let previewKeepOpen = true;
let previewUi = null;

function flashStatus(text = t('optAutoSaved')) {
  statusEl.textContent = text;
  clearTimeout(statusTimer);
  statusTimer = setTimeout(() => { statusEl.textContent = ''; }, 1600);
}

function applyMainOffset(s, widthOverride = null) {
  const isPinned = s.displayMode === 'pinned';
  const visible = isPinned || previewKeepOpen;
  const railW = visible ? (isPinned && s.pinnedStyle === 'icon' ? 46 : (widthOverride ?? s.drawerWidth)) : 0;
  // Shift main column so centered settings cards never sit behind the live preview sidebar
  const canPad = window.innerWidth >= railW + 520;
  mainEl.style.paddingLeft = `${canPad && s.side === 'left' ? railW : 0}px`;
  mainEl.style.paddingRight = `${canPad && s.side === 'right' ? railW : 0}px`;
}

function updatePreviewBar(s) {
  const isPinned = s.displayMode === 'pinned';
  if (isPinned) {
    previewLabel.textContent = t('optPreviewPinned');
    previewToggleBtn.hidden = true;
  } else if (previewKeepOpen) {
    previewLabel.textContent = t('optPreviewLive');
    previewToggleBtn.hidden = false;
    previewToggleBtn.textContent = t('optPreviewHide');
  } else {
    previewLabel.textContent = t('optPreviewHover');
    previewToggleBtn.hidden = false;
    previewToggleBtn.textContent = t('optPreviewShow');
  }
}

function flashHotspot(widthPx) {
  hotspotFlash.dataset.side = current.side;
  hotspotFlash.style.width = `${widthPx}px`;
  hotspotFlash.hidden = false;
  clearTimeout(hotspotFlashTimer);
  hotspotFlashTimer = setTimeout(() => {
    hotspotFlash.hidden = true;
  }, 1100);
}

function applyLocale(s) {
  renderedLang = s.language;
  applyDocumentLocale(s.language);
  t = createTranslator(s.language);
  applyStaticI18n(t);
  document.title = t('settingsEllipsis').replace(/[…\.]+$/, '');
  langPicker?.refresh();
}

function render(s) {
  current = s;
  if (renderedLang !== s.language) {
    applyLocale(s);
  }
  applyThemeAttribute(s.theme, document.documentElement, s.customBgColor);

  if (s.customBgColor) {
    customBgInput.value = s.customBgColor;
    customBgLabel.textContent = s.customBgColor.toUpperCase();
    customBgReset.hidden = false;
  } else {
    customBgInput.value = document.documentElement.dataset.theme === 'dark' ? '#242424' : '#ffffff';
    customBgLabel.textContent = t('ntpAuto');
    customBgReset.hidden = true;
  }

  for (const group of segmentedGroups) {
    const key = group.dataset.setting;
    for (const btn of group.querySelectorAll('button')) {
      btn.classList.toggle('is-selected', btn.dataset.value === s[key]);
    }
  }

  widthInput.value = String(s.drawerWidth);
  widthVal.textContent = `${s.drawerWidth}px`;
  delayInput.value = String(s.hoverDelayMs);
  delayVal.textContent = `${s.hoverDelayMs}ms`;
  hotspotInput.value = String(s.hotspotWidth);
  hotspotVal.textContent = `${s.hotspotWidth}px`;
  if (enableNewtabInput) enableNewtabInput.checked = s.enableCustomNewtab;

  rowPinnedStyle.style.opacity = s.displayMode === 'pinned' ? '1' : '0.55';
  updatePreviewBar(s);
  applyMainOffset(s);
}

for (const group of segmentedGroups) {
  const key = group.dataset.setting;
  group.addEventListener('click', async (e) => {
    const btn = e.target.closest('button');
    if (!btn) return;
    const next = await updateSettings({ [key]: btn.dataset.value });
    render(next);
    flashStatus();
  });
}

function bindRange(input, valueEl, key, suffix, onLive) {
  input.addEventListener('input', () => {
    const val = Number(input.value);
    valueEl.textContent = `${val}${suffix}`;
    onLive?.(val);
  });
  input.addEventListener('change', async () => {
    const next = await updateSettings({ [key]: Number(input.value) });
    render(next);
    flashStatus();
  });
}

bindRange(widthInput, widthVal, 'drawerWidth', 'px', (w) => {
  previewUi?.setPreviewWidth(w);
  applyMainOffset(current, w);
});
bindRange(delayInput, delayVal, 'hoverDelayMs', 'ms');
bindRange(hotspotInput, hotspotVal, 'hotspotWidth', 'px', (w) => {
  flashHotspot(w);
});

previewToggleBtn.addEventListener('click', () => {
  previewKeepOpen = !previewKeepOpen;
  previewUi?.setKeepOpen(previewKeepOpen);
  updatePreviewBar(current);
  applyMainOffset(current);
  if (!previewKeepOpen) {
    flashHotspot(current.hotspotWidth);
    flashStatus(t('optPreviewHover'));
  }
});

enableNewtabInput?.addEventListener('change', async () => {
  const next = await updateSettings({ enableCustomNewtab: enableNewtabInput.checked });
  render(next);
  flashStatus(next.enableCustomNewtab ? t('ntpToastEnabled') : t('ntpToastDisabled'));
});

customBgInput.addEventListener('input', () => {
  const hex = customBgInput.value;
  customBgLabel.textContent = hex.toUpperCase();
  customBgReset.hidden = false;
  applyThemeAttribute(current.theme, document.documentElement, hex);
});

customBgInput.addEventListener('change', async () => {
  const next = await updateSettings({ customBgColor: customBgInput.value });
  render(next);
  flashStatus(t('optUpdatedColor'));
});

customBgReset.addEventListener('click', async () => {
  const next = await updateSettings({ customBgColor: '' });
  render(next);
  flashStatus(t('optRestoredAutoColor'));
});

resetBtn.addEventListener('click', async () => {
  previewKeepOpen = true;
  previewUi?.setKeepOpen(true);
  const next = await updateSettings({ ...DEFAULT_SETTINGS });
  renderedLang = null;
  render(next);
  flashStatus(t('optResetToast'));
});

window.addEventListener('resize', () => applyMainOffset(current));

watchSystemTheme(() => current.theme, document.documentElement, () => current.customBgColor, () => {
  if (!current.customBgColor) {
    customBgInput.value = document.documentElement.dataset.theme === 'dark' ? '#242424' : '#ffffff';
  }
});
onSettingsChanged((next) => render(next));

(async () => {
  const initial = await loadSettings();
  langPicker = createLanguagePicker(langPickerEl, {
    getCurrent: () => current.language,
    getT: () => t,
    onSelect: async (tag) => {
      const next = await updateSettings({ language: tag });
      render(next);
      flashStatus();
    }
  });
  render(initial);
  // Mount the REAL Tuck sidebar on the Options page edge so every setting previews live
  previewUi = await mountTuckSidebar({
    hostMode: 'newtab',
    container: document.body,
    keepOpenInAutoHide: true
  });
})();
