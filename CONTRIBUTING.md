# Contributing to Tuck

Thank you for considering contributing to **Tuck — Edge Bookmarks Bar**!

Before making changes, please read:
- [SPEC.md](SPEC.md) — product design decisions, architecture, and trade-offs
- [AGENTS.md](AGENTS.md) — non-negotiable engineering redlines

## Core Rules

1. **Zero external network requests**: keep `connect-src 'none'` in `manifest.json`; no remote fonts, CDNs, telemetry, or third-party favicon services.
2. **Privacy isolation**: `content.js` must stay a minimal edge-trigger shell (never read page DOM, cookies, or bookmarks). `_favicon` must never be added to `web_accessible_resources`; keep `use_dynamic_url: true`.
3. **Zero `innerHTML` & strict CSP**: no `innerHTML`, `outerHTML`, `document.write`, `eval`, `new Function`, inline `<script>`, inline `<style>`, or `style="..."` HTML attributes. Block direct execution of `javascript:` bookmarklets.
4. **Zero heavy build/frameworks**: pure HTML / CSS / ES modules; compositor-only animations (`transform` / `opacity`) honoring `prefers-reduced-motion: reduce`; keep `1x` display sharpness (`transform: none` at rest, no `backdrop-filter` or permanent `will-change`).
5. **Internationalization**: keep all 19 language packs in `shared/i18n-messages.js` in exact key parity, and always prefix regional entries in `shared/i18n-catalog.js` with the country name.

## Local Checks

```bash
# Syntax check all JS modules
for f in *.js shared/*.js; do node --check "$f"; done

# Package extension archive (outputs to dist/)
bash scripts/package.sh
```

Pull requests automatically run these checks alongside the security redline scan and i18n parity validation via GitHub Actions.
