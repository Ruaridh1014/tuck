(() => {
  const pages = new Map(
    Array.from(
      document.querySelectorAll('link[rel="alternate"][hreflang]:not([hreflang="x-default"])'),
      link => [link.hreflang, link.href]
    )
  );
  const preferences = navigator.languages?.length ? navigator.languages : [navigator.language];

  for (const preference of preferences) {
    let locale;
    try {
      locale = new Intl.Locale(preference);
    } catch {
      continue;
    }

    let tag = locale.language;
    if (tag === 'zh') {
      tag = locale.maximize().script === 'Hant' ? 'zh-Hant' : 'zh-CN';
    } else if (tag === 'pt') {
      tag = locale.maximize().region === 'BR' ? 'pt-BR' : 'pt-PT';
    }

    const href = pages.get(tag);
    if (!href) continue;
    if (tag === document.documentElement.lang) return;

    const target = new URL(href);
    if (target.origin !== location.origin) return;
    target.search = location.search;
    target.hash = location.hash;
    location.replace(target.href);
    return;
  }
})();
