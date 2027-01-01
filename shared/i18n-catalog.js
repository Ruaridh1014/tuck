// Tuck 折签 — Global Country & Region Locale Catalog + Big-Tech Locale Resolver
// Convention: Regional variants ALWAYS prefix the country name before the region.
// Example: "中国 · 台湾（繁体中文）", "加拿大 · 魁北克（Français）", "西班牙 · 加泰罗尼亚（Català）".

export const LOCALE_CATALOG = Object.freeze([
  // ---- Asia-Pacific ----
  { tag: 'zh-CN', label: '中国 · 简体中文', native: '简体中文', bundle: 'zh-CN', region: 'Asia' },
  { tag: 'zh-HK', label: '中国 · 香港（繁体中文）', native: '繁體中文（香港）', bundle: 'zh-Hant', region: 'Asia' },
  { tag: 'zh-MO', label: '中国 · 澳门（繁体中文）', native: '繁體中文（澳門）', bundle: 'zh-Hant', region: 'Asia' },
  { tag: 'zh-TW', label: '中国 · 台湾（繁体中文）', native: '繁體中文（台灣）', bundle: 'zh-Hant', region: 'Asia' },
  { tag: 'zh-SG', label: '新加坡 · 简体中文', native: '简体中文（新加坡）', bundle: 'zh-CN', region: 'Asia' },
  { tag: 'zh-MY', label: '马来西亚 · 简体中文', native: '简体中文（马来西亚）', bundle: 'zh-CN', region: 'Asia' },
  { tag: 'ja-JP', label: '日本 · 日本語', native: '日本語', bundle: 'ja', region: 'Asia' },
  { tag: 'ko-KR', label: '韩国 · 한국어', native: '한국어', bundle: 'ko', region: 'Asia' },
  { tag: 'vi-VN', label: '越南 · Tiếng Việt', native: 'Tiếng Việt', bundle: 'vi', region: 'Asia' },
  { tag: 'th-TH', label: '泰国 · ไทย', native: 'ไทย', bundle: 'th', region: 'Asia' },
  { tag: 'id-ID', label: '印度尼西亚 · Bahasa Indonesia', native: 'Bahasa Indonesia', bundle: 'id', region: 'Asia' },
  { tag: 'ms-MY', label: '马来西亚 · Bahasa Melayu', native: 'Bahasa Melayu', bundle: 'id', region: 'Asia' },
  { tag: 'ms-SG', label: '新加坡 · Bahasa Melayu', native: 'Bahasa Melayu', bundle: 'id', region: 'Asia' },
  { tag: 'ms-BN', label: '文莱 · Bahasa Melayu', native: 'Bahasa Melayu', bundle: 'id', region: 'Asia' },
  { tag: 'tl-PH', label: '菲律宾 · Filipino / Tagalog', native: 'Filipino', bundle: 'en', region: 'Asia' },
  { tag: 'en-PH', label: '菲律宾 · English', native: 'English (Philippines)', bundle: 'en', region: 'Asia' },
  { tag: 'en-SG', label: '新加坡 · English', native: 'English (Singapore)', bundle: 'en', region: 'Asia' },
  { tag: 'en-MY', label: '马来西亚 · English', native: 'English (Malaysia)', bundle: 'en', region: 'Asia' },
  { tag: 'en-HK', label: '中国 · 香港（English）', native: 'English (Hong Kong)', bundle: 'en', region: 'Asia' },
  { tag: 'en-IN', label: '印度 · English', native: 'English (India)', bundle: 'en', region: 'Asia' },
  { tag: 'hi-IN', label: '印度 · हिन्दी', native: 'हिन्दी', bundle: 'hi', region: 'Asia' },
  { tag: 'bn-BD', label: '孟加拉国 · বাংলা', native: 'বাংলা', bundle: 'hi', region: 'Asia' },
  { tag: 'bn-IN', label: '印度 · 西孟加拉（বাংলা）', native: 'বাংলা (ভারত)', bundle: 'hi', region: 'Asia' },
  { tag: 'ta-IN', label: '印度 · 泰米尔纳德（தமிழ்）', native: 'தமிழ்', bundle: 'hi', region: 'Asia' },
  { tag: 'te-IN', label: '印度 · 泰卢固（తెలుగు）', native: 'తెలుగు', bundle: 'hi', region: 'Asia' },
  { tag: 'mr-IN', label: '印度 · 马拉地（मराठी）', native: 'मराठी', bundle: 'hi', region: 'Asia' },
  { tag: 'ur-PK', label: '巴基斯坦 · اردو', native: 'اردو', bundle: 'ar', rtl: true, region: 'Asia' },
  { tag: 'pa-IN', label: '印度 · 旁遮普（ਪੰਜਾਬੀ）', native: 'ਪੰਜਾਬੀ', bundle: 'hi', region: 'Asia' },
  { tag: 'gu-IN', label: '印度 · 古吉拉特（ગુજરાતી）', native: 'ગુજરાતી', bundle: 'hi', region: 'Asia' },
  { tag: 'ne-NP', label: '尼泊尔 · नेपाली', native: 'नेपाली', bundle: 'hi', region: 'Asia' },
  { tag: 'si-LK', label: '斯里兰卡 · සිංහල', native: 'සිංහල', bundle: 'en', region: 'Asia' },
  { tag: 'my-MM', label: '缅甸 · မြန်မာ', native: 'မြန်မာ', bundle: 'en', region: 'Asia' },
  { tag: 'km-KH', label: '柬埔寨 · ខ្មែរ', native: 'ខ្មែរ', bundle: 'en', region: 'Asia' },
  { tag: 'lo-LA', label: '老挝 · ລາວ', native: 'ລາວ', bundle: 'th', region: 'Asia' },
  { tag: 'mn-MN', label: '蒙古 · Монгол', native: 'Монгол', bundle: 'ru', region: 'Asia' },
  { tag: 'kk-KZ', label: '哈萨克斯坦 · Қазақша', native: 'Қазақша', bundle: 'ru', region: 'Asia' },
  { tag: 'ru-KZ', label: '哈萨克斯坦 · Русский', native: 'Русский (Казахстан)', bundle: 'ru', region: 'Asia' },
  { tag: 'uz-UZ', label: '乌兹别克斯坦 · Oʻzbek', native: 'Oʻzbek', bundle: 'tr', region: 'Asia' },
  { tag: 'az-AZ', label: '阿塞拜疆 · Azərbaycan', native: 'Azərbaycan', bundle: 'tr', region: 'Asia' },
  { tag: 'ka-GE', label: '格鲁吉亚 · ქართული', native: 'ქართული', bundle: 'en', region: 'Asia' },
  { tag: 'hy-AM', label: '亚美尼亚 · Հայերեն', native: 'Հայերեն', bundle: 'en', region: 'Asia' },

  // ---- Middle East ----
  { tag: 'ar-SA', label: '沙特阿拉伯 · العربية', native: 'العربية (السعودية)', bundle: 'ar', rtl: true, region: 'Middle East' },
  { tag: 'ar-AE', label: '阿联酋 · العربية', native: 'العربية (الإمارات)', bundle: 'ar', rtl: true, region: 'Middle East' },
  { tag: 'ar-EG', label: '埃及 · العربية', native: 'العربية (مصر)', bundle: 'ar', rtl: true, region: 'Middle East' },
  { tag: 'ar-QA', label: '卡塔尔 · العربية', native: 'العربية (قطر)', bundle: 'ar', rtl: true, region: 'Middle East' },
  { tag: 'ar-KW', label: '科威特 · العربية', native: 'العربية (الكويت)', bundle: 'ar', rtl: true, region: 'Middle East' },
  { tag: 'ar-JO', label: '约旦 · العربية', native: 'العربية (الأردن)', bundle: 'ar', rtl: true, region: 'Middle East' },
  { tag: 'ar-LB', label: '黎巴嫩 · العربية', native: 'العربية (لبنان)', bundle: 'ar', rtl: true, region: 'Middle East' },
  { tag: 'ar-IQ', label: '伊拉克 · العربية', native: 'العربية (العراق)', bundle: 'ar', rtl: true, region: 'Middle East' },
  { tag: 'he-IL', label: '以色列 · עברית', native: 'עברית', bundle: 'en', rtl: true, region: 'Middle East' },
  { tag: 'fa-IR', label: '伊朗 · فارسی', native: 'فارسی', bundle: 'ar', rtl: true, region: 'Middle East' },
  { tag: 'tr-TR', label: '土耳其 · Türkçe', native: 'Türkçe', bundle: 'tr', region: 'Middle East' },

  // ---- Europe ----
  { tag: 'en-GB', label: '英国 · English', native: 'English (UK)', bundle: 'en', region: 'Europe' },
  { tag: 'cy-GB', label: '英国 · 威尔士（Cymraeg）', native: 'Cymraeg', bundle: 'en', region: 'Europe' },
  { tag: 'gd-GB', label: '英国 · 苏格兰（Gàidhlig）', native: 'Gàidhlig', bundle: 'en', region: 'Europe' },
  { tag: 'en-IE', label: '爱尔兰 · English', native: 'English (Ireland)', bundle: 'en', region: 'Europe' },
  { tag: 'ga-IE', label: '爱尔兰 · Gaeilge', native: 'Gaeilge', bundle: 'en', region: 'Europe' },
  { tag: 'fr-FR', label: '法国 · Français', native: 'Français (France)', bundle: 'fr', region: 'Europe' },
  { tag: 'fr-BE', label: '比利时 · 瓦隆（Français）', native: 'Français (Belgique)', bundle: 'fr', region: 'Europe' },
  { tag: 'fr-CH', label: '瑞士 · 法语区（Français）', native: 'Français (Suisse)', bundle: 'fr', region: 'Europe' },
  { tag: 'fr-LU', label: '卢森堡 · Français', native: 'Français (Luxembourg)', bundle: 'fr', region: 'Europe' },
  { tag: 'de-DE', label: '德国 · Deutsch', native: 'Deutsch (Deutschland)', bundle: 'de', region: 'Europe' },
  { tag: 'de-AT', label: '奥地利 · Deutsch', native: 'Deutsch (Österreich)', bundle: 'de', region: 'Europe' },
  { tag: 'de-CH', label: '瑞士 · 德语区（Deutsch）', native: 'Deutsch (Schweiz)', bundle: 'de', region: 'Europe' },
  { tag: 'de-LU', label: '卢森堡 · Deutsch', native: 'Deutsch (Luxemburg)', bundle: 'de', region: 'Europe' },
  { tag: 'es-ES', label: '西班牙 · Español', native: 'Español (España)', bundle: 'es', region: 'Europe' },
  { tag: 'ca-ES', label: '西班牙 · 加泰罗尼亚（Català）', native: 'Català', bundle: 'es', region: 'Europe' },
  { tag: 'eu-ES', label: '西班牙 · 巴斯克（Euskara）', native: 'Euskara', bundle: 'es', region: 'Europe' },
  { tag: 'gl-ES', label: '西班牙 · 加利西亚（Galego）', native: 'Galego', bundle: 'es', region: 'Europe' },
  { tag: 'pt-PT', label: '葡萄牙 · Português', native: 'Português (Portugal)', bundle: 'pt', region: 'Europe' },
  { tag: 'it-IT', label: '意大利 · Italiano', native: 'Italiano (Italia)', bundle: 'it', region: 'Europe' },
  { tag: 'it-CH', label: '瑞士 · 意大利语区（Italiano）', native: 'Italiano (Svizzera)', bundle: 'it', region: 'Europe' },
  { tag: 'nl-NL', label: '荷兰 · Nederlands', native: 'Nederlands (Nederland)', bundle: 'nl', region: 'Europe' },
  { tag: 'nl-BE', label: '比利时 · 弗兰德斯（Nederlands）', native: 'Nederlands (België)', bundle: 'nl', region: 'Europe' },
  { tag: 'pl-PL', label: '波兰 · Polski', native: 'Polski', bundle: 'pl', region: 'Europe' },
  { tag: 'ru-RU', label: '俄罗斯 · Русский', native: 'Русский', bundle: 'ru', region: 'Europe' },
  { tag: 'uk-UA', label: '乌克兰 · Українська', native: 'Українська', bundle: 'ru', region: 'Europe' },
  { tag: 'be-BY', label: '白俄罗斯 · Беларуская', native: 'Беларуская', bundle: 'ru', region: 'Europe' },
  { tag: 'cs-CZ', label: '捷克 · Čeština', native: 'Čeština', bundle: 'pl', region: 'Europe' },
  { tag: 'sk-SK', label: '斯洛伐克 · Slovenčina', native: 'Slovenčina', bundle: 'pl', region: 'Europe' },
  { tag: 'hu-HU', label: '匈牙利 · Magyar', native: 'Magyar', bundle: 'en', region: 'Europe' },
  { tag: 'ro-RO', label: '罗马尼亚 · Română', native: 'Română', bundle: 'it', region: 'Europe' },
  { tag: 'bg-BG', label: '保加利亚 · Български', native: 'Български', bundle: 'ru', region: 'Europe' },
  { tag: 'el-GR', label: '希腊 · Ελληνικά', native: 'Ελληνικά', bundle: 'en', region: 'Europe' },
  { tag: 'sv-SE', label: '瑞典 · Svenska', native: 'Svenska', bundle: 'en', region: 'Europe' },
  { tag: 'da-DK', label: '丹麦 · Dansk', native: 'Dansk', bundle: 'en', region: 'Europe' },
  { tag: 'nb-NO', label: '挪威 · Norsk Bokmål', native: 'Norsk Bokmål', bundle: 'en', region: 'Europe' },
  { tag: 'nn-NO', label: '挪威 · Norsk Nynorsk', native: 'Norsk Nynorsk', bundle: 'en', region: 'Europe' },
  { tag: 'fi-FI', label: '芬兰 · Suomi', native: 'Suomi', bundle: 'en', region: 'Europe' },
  { tag: 'is-IS', label: '冰岛 · Íslenska', native: 'Íslenska', bundle: 'en', region: 'Europe' },
  { tag: 'et-EE', label: '爱沙尼亚 · Eesti', native: 'Eesti', bundle: 'en', region: 'Europe' },
  { tag: 'lv-LV', label: '拉脱维亚 · Latviešu', native: 'Latviešu', bundle: 'en', region: 'Europe' },
  { tag: 'lt-LT', label: '立陶宛 · Lietuvių', native: 'Lietuvių', bundle: 'en', region: 'Europe' },
  { tag: 'hr-HR', label: '克罗地亚 · Hrvatski', native: 'Hrvatski', bundle: 'en', region: 'Europe' },
  { tag: 'sr-RS', label: '塞尔维亚 · Српски', native: 'Српски', bundle: 'ru', region: 'Europe' },
  { tag: 'sl-SI', label: '斯洛文尼亚 · Slovenščina', native: 'Slovenščina', bundle: 'en', region: 'Europe' },
  { tag: 'sq-AL', label: '阿尔巴尼亚 · Shqip', native: 'Shqip', bundle: 'en', region: 'Europe' },
  { tag: 'mk-MK', label: '北马其顿 · Македонски', native: 'Македонски', bundle: 'ru', region: 'Europe' },
  { tag: 'mt-MT', label: '马耳他 · Malti', native: 'Malti', bundle: 'en', region: 'Europe' },

  // ---- Americas ----
  { tag: 'en-US', label: '美国 · English', native: 'English (United States)', bundle: 'en', region: 'Americas' },
  { tag: 'es-US', label: '美国 · 西班牙语（Español）', native: 'Español (EE. UU.)', bundle: 'es', region: 'Americas' },
  { tag: 'es-PR', label: '美国 · 波多黎各（Español）', native: 'Español (Puerto Rico)', bundle: 'es', region: 'Americas' },
  { tag: 'en-CA', label: '加拿大 · English', native: 'English (Canada)', bundle: 'en', region: 'Americas' },
  { tag: 'fr-CA', label: '加拿大 · 魁北克（Français）', native: 'Français (Canada)', bundle: 'fr', region: 'Americas' },
  { tag: 'es-MX', label: '墨西哥 · Español', native: 'Español (México)', bundle: 'es', region: 'Americas' },
  { tag: 'pt-BR', label: '巴西 · Português', native: 'Português (Brasil)', bundle: 'pt', region: 'Americas' },
  { tag: 'es-AR', label: '阿根廷 · Español', native: 'Español (Argentina)', bundle: 'es', region: 'Americas' },
  { tag: 'es-CO', label: '哥伦比亚 · Español', native: 'Español (Colombia)', bundle: 'es', region: 'Americas' },
  { tag: 'es-CL', label: '智利 · Español', native: 'Español (Chile)', bundle: 'es', region: 'Americas' },
  { tag: 'es-PE', label: '秘鲁 · Español', native: 'Español (Perú)', bundle: 'es', region: 'Americas' },
  { tag: 'es-VE', label: '委内瑞拉 · Español', native: 'Español (Venezuela)', bundle: 'es', region: 'Americas' },
  { tag: 'es-EC', label: '厄瓜多尔 · Español', native: 'Español (Ecuador)', bundle: 'es', region: 'Americas' },
  { tag: 'es-UY', label: '乌拉圭 · Español', native: 'Español (Uruguay)', bundle: 'es', region: 'Americas' },
  { tag: 'es-CR', label: '哥斯达黎加 · Español', native: 'Español (Costa Rica)', bundle: 'es', region: 'Americas' },
  { tag: 'es-PA', label: '巴拿马 · Español', native: 'Español (Panamá)', bundle: 'es', region: 'Americas' },

  // ---- Oceania ----
  { tag: 'en-AU', label: '澳大利亚 · English', native: 'English (Australia)', bundle: 'en', region: 'Oceania' },
  { tag: 'en-NZ', label: '新西兰 · English', native: 'English (New Zealand)', bundle: 'en', region: 'Oceania' },
  { tag: 'mi-NZ', label: '新西兰 · Te Reo Māori', native: 'Te Reo Māori', bundle: 'en', region: 'Oceania' },

  // ---- Africa ----
  { tag: 'en-ZA', label: '南非 · English', native: 'English (South Africa)', bundle: 'en', region: 'Africa' },
  { tag: 'af-ZA', label: '南非 · Afrikaans', native: 'Afrikaans', bundle: 'nl', region: 'Africa' },
  { tag: 'en-NG', label: '尼日利亚 · English', native: 'English (Nigeria)', bundle: 'en', region: 'Africa' },
  { tag: 'en-KE', label: '肯尼亚 · English', native: 'English (Kenya)', bundle: 'en', region: 'Africa' },
  { tag: 'sw-KE', label: '肯尼亚 · Kiswahili', native: 'Kiswahili', bundle: 'en', region: 'Africa' },
  { tag: 'sw-TZ', label: '坦桑尼亚 · Kiswahili', native: 'Kiswahili', bundle: 'en', region: 'Africa' },
  { tag: 'am-ET', label: '埃塞俄比亚 · አማርኛ', native: 'አማርኛ', bundle: 'en', region: 'Africa' },
  { tag: 'ar-MA', label: '摩洛哥 · العربية', native: 'العربية (المغرب)', bundle: 'ar', rtl: true, region: 'Africa' },
  { tag: 'ar-DZ', label: '阿尔及利亚 · العربية', native: 'العربية (الجزائر)', bundle: 'ar', rtl: true, region: 'Africa' },
  { tag: 'ar-TN', label: '突尼斯 · العربية', native: 'العربية (تونس)', bundle: 'ar', rtl: true, region: 'Africa' },
  { tag: 'fr-MA', label: '摩洛哥 · Français', native: 'Français (Maroc)', bundle: 'fr', region: 'Africa' },
  { tag: 'fr-SN', label: '塞内加尔 · Français', native: 'Français (Sénégal)', bundle: 'fr', region: 'Africa' },
  { tag: 'pt-AO', label: '安哥拉 · Português', native: 'Português (Angola)', bundle: 'pt', region: 'Africa' },
  { tag: 'pt-MZ', label: '莫桑比克 · Português', native: 'Português (Moçambique)', bundle: 'pt', region: 'Africa' }
]);

const LOCALE_MAP = new Map(LOCALE_CATALOG.map((entry) => [entry.tag, entry]));
const LOWER_TAG_MAP = new Map(LOCALE_CATALOG.map((entry) => [entry.tag.toLowerCase(), entry.tag]));
const BASE_LANG_DEFAULT = Object.freeze({
  zh: 'zh-CN',
  en: 'en-US',
  ja: 'ja-JP',
  ko: 'ko-KR',
  es: 'es-ES',
  fr: 'fr-FR',
  de: 'de-DE',
  pt: 'pt-BR',
  ru: 'ru-RU',
  it: 'it-IT',
  ar: 'ar-SA',
  nl: 'nl-NL',
  pl: 'pl-PL',
  tr: 'tr-TR',
  vi: 'vi-VN',
  th: 'th-TH',
  id: 'id-ID',
  ms: 'ms-MY',
  hi: 'hi-IN',
  uk: 'uk-UA',
  he: 'he-IL',
  iw: 'he-IL',
  in: 'id-ID',
  fil: 'tl-PH',
  nb: 'nb-NO',
  nn: 'nn-NO',
  no: 'nb-NO',
  sv: 'sv-SE',
  da: 'da-DK',
  fi: 'fi-FI',
  cs: 'cs-CZ',
  sk: 'sk-SK',
  hu: 'hu-HU',
  ro: 'ro-RO',
  bg: 'bg-BG',
  el: 'el-GR',
  fa: 'fa-IR',
  ur: 'ur-PK'
});

export function normalizeLanguageSetting(raw) {
  if (typeof raw !== 'string') return 'auto';
  const trimmed = raw.trim();
  if (!trimmed || trimmed.toLowerCase() === 'auto') return 'auto';
  const canonical = LOWER_TAG_MAP.get(trimmed.replace(/_/g, '-').toLowerCase());
  return canonical || 'auto';
}

// Big-Tech BCP 47 Negotiation (same waterfall used by Chrome, macOS, Windows, VS Code):
// 1. Explicit user setting -> 2. Exact browser tag -> 3. Script alias (zh-Hans/zh-Hant) -> 4. Base lang -> 5. en-US
export function resolveLocaleTag(setting = 'auto', preferredList = null) {
  if (setting && setting !== 'auto' && LOCALE_MAP.has(setting)) {
    return setting;
  }

  let candidates = preferredList;
  if (!Array.isArray(candidates)) {
    candidates = [];
    try {
      if (typeof navigator !== 'undefined' && Array.isArray(navigator.languages)) {
        candidates.push(...navigator.languages);
      }
      if (typeof chrome !== 'undefined' && chrome.i18n?.getUILanguage) {
        candidates.push(chrome.i18n.getUILanguage());
      }
      if (typeof navigator !== 'undefined' && navigator.language) {
        candidates.push(navigator.language);
      }
    } catch {}
  }

  for (const raw of candidates) {
    if (typeof raw !== 'string' || !raw.trim()) continue;
    const tag = raw.trim().replace(/_/g, '-').toLowerCase();

    // Exact match
    if (LOWER_TAG_MAP.has(tag)) return LOWER_TAG_MAP.get(tag);

    // Chinese script handling
    if (tag === 'zh-hant' || tag.startsWith('zh-hant-')) {
      if (tag.includes('hk')) return 'zh-HK';
      if (tag.includes('mo')) return 'zh-MO';
      return 'zh-TW';
    }
    if (tag === 'zh-hans' || tag.startsWith('zh-hans-')) {
      if (tag.includes('sg')) return 'zh-SG';
      if (tag.includes('my')) return 'zh-MY';
      return 'zh-CN';
    }

    // Base language subtag fallback
    const base = tag.split('-')[0];
    if (BASE_LANG_DEFAULT[base]) return BASE_LANG_DEFAULT[base];
  }

  return 'en-US';
}

export function getLocaleEntry(tag) {
  return LOCALE_MAP.get(tag) || LOCALE_MAP.get('en-US');
}
