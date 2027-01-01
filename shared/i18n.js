// Tuck 折签 — Runtime i18n Helper (100% offline, instant hot-switch, zero innerHTML)

import { LOCALE_CATALOG, resolveLocaleTag, getLocaleEntry } from './i18n-catalog.js';
import { MESSAGES } from './i18n-messages.js';

export { LOCALE_CATALOG, resolveLocaleTag, getLocaleEntry };

export function getActiveLocale(langSetting = 'auto') {
  const tag = resolveLocaleTag(langSetting);
  return getLocaleEntry(tag);
}

export function createTranslator(langSetting = 'auto') {
  const entry = getActiveLocale(langSetting);
  const dict = MESSAGES[entry.bundle] || MESSAGES.en;
  const fallback = MESSAGES.en;

  return function t(key, vars = null) {
    let str = Object.prototype.hasOwnProperty.call(dict, key)
      ? dict[key]
      : (Object.prototype.hasOwnProperty.call(fallback, key) ? fallback[key] : key);
    if (vars && typeof vars === 'object') {
      str = str.replace(/\{(\w+)\}/g, (_, k) => (vars[k] !== undefined ? String(vars[k]) : ''));
    }
    return str;
  };
}

export function applyDocumentLocale(langSetting = 'auto', rootEl = document.documentElement) {
  const entry = getActiveLocale(langSetting);
  rootEl.lang = entry.tag;
  rootEl.dir = entry.rtl ? 'rtl' : 'ltr';
  return entry;
}

export function applyStaticI18n(t, root = document) {
  for (const el of root.querySelectorAll('[data-i18n]')) {
    el.textContent = t(el.dataset.i18n);
  }
  for (const el of root.querySelectorAll('[data-i18n-placeholder]')) {
    el.setAttribute('placeholder', t(el.dataset.i18nPlaceholder));
  }
  for (const el of root.querySelectorAll('[data-i18n-title]')) {
    el.setAttribute('title', t(el.dataset.i18nTitle));
  }
  for (const el of root.querySelectorAll('[data-i18n-aria]')) {
    el.setAttribute('aria-label', t(el.dataset.i18nAria));
  }
}

const REGION_KEYS = Object.freeze({
  Asia: 'regionAsia',
  'Middle East': 'regionMiddleEast',
  Europe: 'regionEurope',
  Americas: 'regionAmericas',
  Oceania: 'regionOceania',
  Africa: 'regionAfrica'
});

const FORCE_CN_PREFIX = new Set(['zh-TW', 'zh-HK', 'zh-MO', 'en-HK']);
const displayNamesCache = new Map();

function getRegionDisplayNames(localeTag) {
  if (displayNamesCache.has(localeTag)) return displayNamesCache.get(localeTag);
  let dn = null;
  try {
    if (typeof Intl !== 'undefined' && Intl.DisplayNames) {
      dn = new Intl.DisplayNames([localeTag], { type: 'region' });
    }
  } catch {}
  displayNamesCache.set(localeTag, dn);
  return dn;
}

export function formatLocaleOptionLabel(item, uiLocaleTag = 'zh-CN') {
  if (!item) return '';
  const tag = String(uiLocaleTag || 'zh-CN');
  // Preserve curated Simplified Chinese country+region labels verbatim for zh-CN/zh-SG/zh-MY
  if (/^zh-(CN|SG|MY)$/i.test(tag)) return item.label;

  const dn = getRegionDisplayNames(tag);
  const parts = item.tag.split('-');
  const rawCountry = FORCE_CN_PREFIX.has(item.tag) ? 'CN' : (parts[1] || '');
  if (dn && rawCountry) {
    try {
      const countryName = dn.of(rawCountry.toUpperCase());
      if (countryName) return `${countryName} · ${item.native}`;
    } catch {}
  }
  return item.label;
}

function localizedRegionName(regionKey, t) {
  const msgKey = REGION_KEYS[regionKey];
  return msgKey ? t(msgKey) : regionKey;
}

const SVG_NS = 'http://www.w3.org/2000/svg';

function makeIcon(paths) {
  const svg = document.createElementNS(SVG_NS, 'svg');
  svg.setAttribute('viewBox', '0 0 16 16');
  svg.setAttribute('fill', 'none');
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

export function createLanguagePicker(mountEl, {
  getCurrent = () => 'auto',
  getT = () => createTranslator('auto'),
  onSelect = () => {},
  ariaLabelKey = 'optLanguageLabel'
} = {}) {
  if (!mountEl) return null;
  mountEl.textContent = '';

  const trigger = document.createElement('button');
  trigger.type = 'button';
  trigger.className = 'tuck-lang-trigger';
  trigger.setAttribute('aria-haspopup', 'listbox');
  trigger.setAttribute('aria-expanded', 'false');

  const triggerLabel = document.createElement('span');
  triggerLabel.className = 'tuck-lang-trigger-label';
  const chevron = document.createElement('span');
  chevron.className = 'tuck-lang-chevron';
  chevron.appendChild(makeIcon([
    { d: 'M4 6l4 4 4-4', stroke: 'currentColor', 'stroke-width': '1.45', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }
  ]));
  trigger.append(triggerLabel, chevron);
  mountEl.appendChild(trigger);

  const popover = document.createElement('div');
  popover.className = 'tuck-lang-popover';
  popover.hidden = true;

  const searchBox = document.createElement('div');
  searchBox.className = 'tuck-lang-search-box';
  const searchIcon = document.createElement('span');
  searchIcon.className = 'tuck-lang-search-icon';
  searchIcon.appendChild(makeIcon([
    { tag: 'circle', cx: '7', cy: '7', r: '4.3', stroke: 'currentColor', 'stroke-width': '1.35' },
    { d: 'M10.3 10.3L13.3 13.3', stroke: 'currentColor', 'stroke-width': '1.35', 'stroke-linecap': 'round' }
  ]));
  const searchInput = document.createElement('input');
  searchInput.type = 'search';
  searchInput.className = 'tuck-lang-popover-search';
  searchInput.autocomplete = 'off';
  searchInput.spellcheck = false;
  searchBox.append(searchIcon, searchInput);

  const listEl = document.createElement('div');
  listEl.className = 'tuck-lang-options';
  listEl.setAttribute('role', 'listbox');

  popover.append(searchBox, listEl);

  let isOpen = false;
  let activeIdx = -1;
  let optionBtns = [];

  function labelFor(setting) {
    const t = getT();
    const uiTag = getActiveLocale(getCurrent() || 'auto').tag;
    if (!setting || setting === 'auto') {
      const autoEntry = getActiveLocale('auto');
      return `${t('optLanguageAuto')} (${formatLocaleOptionLabel(autoEntry, uiTag)})`;
    }
    const entry = getLocaleEntry(setting);
    return entry ? formatLocaleOptionLabel(entry, uiTag) : setting;
  }

  function refresh() {
    const t = getT();
    const cur = getCurrent() || 'auto';
    triggerLabel.textContent = labelFor(cur);
    trigger.setAttribute('aria-label', t(ariaLabelKey));
    searchInput.placeholder = t('optLanguageSearch');
    searchInput.setAttribute('aria-label', t('optLanguageSearch'));
    listEl.setAttribute('aria-label', t(ariaLabelKey));
    if (isOpen) renderOptions(searchInput.value);
  }

  // Scroll only the internal listbox so opening/navigating never jumps the host page or drawer
  function scrollOptionIntoView(el, center = false) {
    if (!el) return;
    const top = el.offsetTop;
    const bottom = top + el.offsetHeight;
    const viewTop = listEl.scrollTop;
    const viewBottom = viewTop + listEl.clientHeight;
    if (center) {
      listEl.scrollTop = Math.max(0, top - (listEl.clientHeight - el.offsetHeight) / 2);
    } else if (top < viewTop) {
      listEl.scrollTop = top;
    } else if (bottom > viewBottom) {
      listEl.scrollTop = bottom - listEl.clientHeight;
    }
  }

  function setActive(idx, scroll = true) {
    if (optionBtns.length === 0) {
      activeIdx = -1;
      return;
    }
    const next = Math.max(0, Math.min(optionBtns.length - 1, idx));
    if (activeIdx >= 0 && optionBtns[activeIdx]) {
      optionBtns[activeIdx].classList.remove('is-active');
    }
    activeIdx = next;
    const btn = optionBtns[activeIdx];
    btn.classList.add('is-active');
    if (scroll) scrollOptionIntoView(btn, false);
  }

  function createOption(value, text, selected) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'tuck-lang-option' + (selected ? ' is-selected' : '');
    btn.setAttribute('role', 'option');
    btn.setAttribute('aria-selected', String(selected));
    btn.dataset.value = value;

    const span = document.createElement('span');
    span.className = 'tuck-lang-option-text';
    span.textContent = text;
    btn.appendChild(span);

    if (selected) {
      const check = document.createElement('span');
      check.className = 'tuck-lang-check';
      check.appendChild(makeIcon([
        { d: 'M3.5 8.2l3 3 6-6.2', stroke: 'currentColor', 'stroke-width': '1.6', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }
      ]));
      btn.appendChild(check);
    }

    btn.addEventListener('pointerenter', () => {
      const idx = optionBtns.indexOf(btn);
      if (idx >= 0) setActive(idx, false);
    });
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      choose(value);
    });
    return btn;
  }

  function renderOptions(query = '') {
    const t = getT();
    const cur = getCurrent() || 'auto';
    const q = query.trim().toLowerCase();
    listEl.textContent = '';
    optionBtns = [];
    activeIdx = -1;

    const autoText = labelFor('auto');
    if (!q || autoText.toLowerCase().includes(q) || 'auto'.includes(q)) {
      const opt = createOption('auto', autoText, cur === 'auto');
      listEl.appendChild(opt);
      optionBtns.push(opt);
    }

    const groups = new Map();
    const uiTag = getActiveLocale(cur).tag;
    for (const item of LOCALE_CATALOG) {
      const locLabel = formatLocaleOptionLabel(item, uiTag);
      const locRegion = localizedRegionName(item.region, t);
      if (q) {
        const hay = `${locLabel} ${item.label} ${item.native} ${item.tag} ${locRegion} ${item.region}`.toLowerCase();
        if (!hay.includes(q)) continue;
      }
      if (!groups.has(locRegion)) groups.set(locRegion, []);
      groups.get(locRegion).push({ item, locLabel });
    }

    for (const [regionName, items] of groups.entries()) {
      const hdr = document.createElement('div');
      hdr.className = 'tuck-lang-group-label';
      hdr.setAttribute('role', 'presentation');
      hdr.textContent = regionName;
      listEl.appendChild(hdr);
      for (const { item, locLabel } of items) {
        const opt = createOption(item.tag, locLabel, cur === item.tag);
        listEl.appendChild(opt);
        optionBtns.push(opt);
      }
    }

    if (optionBtns.length === 0) {
      const empty = document.createElement('div');
      empty.className = 'tuck-lang-empty';
      empty.textContent = '—';
      listEl.appendChild(empty);
      return;
    }

    const selectedIdx = optionBtns.findIndex((b) => b.classList.contains('is-selected'));
    setActive(q ? 0 : (selectedIdx >= 0 ? selectedIdx : 0), !q);
  }

  function positionPopover() {
    const rect = trigger.getBoundingClientRect();
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const popW = Math.max(276, Math.min(vw - 16, Math.round(rect.width)));
    popover.style.width = `${popW}px`;

    const isRtl = document.documentElement.dir === 'rtl';
    let left = isRtl ? rect.right - popW : rect.left;
    left = Math.max(8, Math.min(vw - popW - 8, left));

    const maxH = 320;
    const spaceBelow = vh - rect.bottom - 12;
    const spaceAbove = rect.top - 12;
    if (spaceBelow < 220 && spaceAbove > spaceBelow) {
      const h = Math.min(maxH, Math.max(160, spaceAbove));
      popover.style.maxHeight = `${h}px`;
      popover.style.top = 'auto';
      popover.style.bottom = `${Math.round(vh - rect.top + 4)}px`;
    } else {
      const h = Math.min(maxH, Math.max(160, spaceBelow));
      popover.style.maxHeight = `${h}px`;
      popover.style.bottom = 'auto';
      popover.style.top = `${Math.round(rect.bottom + 4)}px`;
    }
    popover.style.left = `${Math.round(left)}px`;
  }

  function open() {
    if (isOpen) return;
    isOpen = true;
    popover.hidden = false;
    popover.dir = document.documentElement.dir || 'ltr';
    if (!popover.parentNode) document.body.appendChild(popover);
    trigger.classList.add('is-open');
    trigger.setAttribute('aria-expanded', 'true');
    searchInput.value = '';
    positionPopover();
    renderOptions('');
    requestAnimationFrame(() => {
      searchInput.focus();
      const sel = listEl.querySelector('.is-selected');
      scrollOptionIntoView(sel, true);
    });
    document.addEventListener('pointerdown', onOutsidePointerDown, true);
    window.addEventListener('resize', close);
    window.addEventListener('scroll', onScroll, true);
  }

  function close({ restoreFocus = false } = {}) {
    if (!isOpen) return;
    isOpen = false;
    popover.hidden = true;
    popover.remove();
    trigger.classList.remove('is-open');
    trigger.setAttribute('aria-expanded', 'false');
    document.removeEventListener('pointerdown', onOutsidePointerDown, true);
    window.removeEventListener('resize', close);
    window.removeEventListener('scroll', onScroll, true);
    if (restoreFocus) trigger.focus();
  }

  function choose(value) {
    close({ restoreFocus: true });
    if (value && value !== getCurrent()) {
      onSelect(value);
    }
  }

  function onOutsidePointerDown(e) {
    if (popover.contains(e.target) || trigger.contains(e.target)) return;
    close();
  }

  function onScroll(e) {
    if (popover.contains(e.target)) return;
    close();
  }

  trigger.addEventListener('click', (e) => {
    e.stopPropagation();
    if (isOpen) close();
    else open();
  });

  trigger.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp' || e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      e.stopPropagation();
      open();
    }
  });

  searchInput.addEventListener('input', () => {
    renderOptions(searchInput.value);
  });

  popover.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      e.preventDefault();
      e.stopPropagation();
      close({ restoreFocus: true });
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      e.stopPropagation();
      setActive(activeIdx + 1);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      e.stopPropagation();
      setActive(activeIdx - 1);
    } else if (e.key === 'Enter') {
      e.preventDefault();
      e.stopPropagation();
      const target = optionBtns[activeIdx] || optionBtns[0];
      if (target) choose(target.dataset.value);
    }
  });

  refresh();

  return {
    refresh,
    close,
    isOpen: () => isOpen,
    destroy: () => {
      close();
      mountEl.textContent = '';
    }
  };
}
