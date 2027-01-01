// Tuck 折签 — Native Side Panel Fallback (for brave://settings, extensions, Web Store)

import { mountTuckSidebar } from './shared/tuck-ui.js';

mountTuckSidebar({
  hostMode: 'sidepanel',
  container: document.body
});
