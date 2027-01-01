// Tuck 折签 — Dumb Content Script Shell
// Privacy guarantee: NEVER reads page DOM, cookies, history, or bookmark data.
// Only mounts a closed Shadow DOM edge hotspot + isolated extension-origin iframe.

(() => {
  if (window !== window.top) return;
  if (globalThis.__TUCK_CONTENT_LOADED__) return;
  globalThis.__TUCK_CONTENT_LOADED__ = true;

  const STORAGE_KEY = 'tuck_settings_v1';
  const EXT_ORIGIN = `chrome-extension://${chrome.runtime.id}`;
  const DEFAULTS = {
    side: 'left',
    displayMode: 'auto-hide',
    pinnedStyle: 'icon',
    drawerWidth: 216,
    hoverDelayMs: 90,
    hotspotWidth: 6
  };

  let settings = { ...DEFAULTS };
  let hostEl = null;
  let shadow = null;
  let hotspot = null;
  let iframe = null;
  let iframeReady = false;
  let nonce = '';
  let openTimer = null;
  let pendingOpen = false;
  let lastState = { railOpen: false, railWidth: 216, needsFullViewport: false };

  function normalize(raw) {
    const s = { ...DEFAULTS, ...(raw && typeof raw === 'object' ? raw : {}) };
    s.side = s.side === 'right' ? 'right' : 'left';
    s.displayMode = s.displayMode === 'pinned' ? 'pinned' : 'auto-hide';
    s.pinnedStyle = s.pinnedStyle === 'icon-text' ? 'icon-text' : 'icon';
    s.drawerWidth = Math.max(160, Math.min(480, Number(s.drawerWidth) || DEFAULTS.drawerWidth));
    s.hoverDelayMs = Math.max(0, Math.min(400, Number(s.hoverDelayMs) || 0));
    s.hotspotWidth = Math.max(3, Math.min(16, Number(s.hotspotWidth) || DEFAULTS.hotspotWidth));
    return s;
  }

  function ensureShell() {
    if (hostEl) return;
    hostEl = document.createElement('div');
    hostEl.id = '__tuck_edge_host__';
    hostEl.style.cssText = 'all:initial;position:fixed;top:0;left:0;width:0;height:0;z-index:2147483647;pointer-events:none;';
    shadow = hostEl.attachShadow({ mode: 'closed' });

    hotspot = document.createElement('div');
    hotspot.setAttribute('aria-hidden', 'true');
    hotspot.style.cssText = 'position:fixed;top:0;bottom:0;background:transparent;pointer-events:auto;z-index:2147483646;';
    hotspot.addEventListener('pointerenter', () => {
      if (settings.displayMode !== 'auto-hide') return;
      clearTimeout(openTimer);
      ensureIframe();
      openTimer = setTimeout(() => {
        if (iframeReady) {
          // Size iframe first so the rail CSS slide-in transition always runs from off-screen
          lastState.railOpen = true;
          applyIframeGeometry();
          requestAnimationFrame(() => sendToFrame({ type: 'tuck:open' }));
        } else {
          pendingOpen = true;
        }
      }, settings.hoverDelayMs);
    });
    hotspot.addEventListener('pointerleave', () => {
      clearTimeout(openTimer);
      if (!lastState.railOpen) pendingOpen = false;
    });

    shadow.appendChild(hotspot);
    (document.documentElement || document.body).appendChild(hostEl);
    applyHotspotStyle();
  }

  function ensureIframe() {
    if (iframe) return;
    ensureShell();
    nonce = (crypto.randomUUID && crypto.randomUUID()) || String(Math.random()).slice(2);
    iframe = document.createElement('iframe');
    iframe.setAttribute('allowtransparency', 'true');
    iframe.setAttribute('title', 'Tuck Bookmarks');
    iframe.src = chrome.runtime.getURL('sidebar.html');
    iframe.style.cssText = [
      'position:fixed',
      'top:0',
      'bottom:0',
      'height:100%',
      'border:none',
      'margin:0',
      'padding:0',
      'background:transparent',
      'color-scheme:normal',
      'z-index:2147483647',
      'pointer-events:none',
      'opacity:0',
      'width:0'
    ].join(';');
    iframe.addEventListener('pointerleave', () => {
      if (settings.displayMode !== 'auto-hide' || !lastState.railOpen || lastState.needsFullViewport) return;
      sendToFrame({ type: 'tuck:schedule-close' });
    });
    iframe.addEventListener('load', () => {
      sendToFrame({ type: 'tuck:handshake', nonce });
    }, { once: true });
    shadow.appendChild(iframe);
  }

  function sendToFrame(payload) {
    if (!iframe?.contentWindow) return;
    try {
      iframe.contentWindow.postMessage({ ...payload, nonce }, EXT_ORIGIN);
    } catch {}
  }

  function applyHotspotStyle() {
    if (!hotspot) return;
    const isPinned = settings.displayMode === 'pinned';
    hotspot.style.display = isPinned || lastState.railOpen ? 'none' : 'block';
    hotspot.style.width = `${settings.hotspotWidth}px`;
    if (settings.side === 'left') {
      hotspot.style.left = '0';
      hotspot.style.right = 'auto';
    } else {
      hotspot.style.right = '0';
      hotspot.style.left = 'auto';
    }
  }

  function applyIframeGeometry() {
    if (!iframe) return;
    const active = lastState.needsFullViewport || lastState.railOpen || settings.displayMode === 'pinned';
    if (!active) {
      // Keep mounted slightly wide only long enough for CSS exit animation, then drop hit-testing immediately
      iframe.style.pointerEvents = 'none';
      applyHotspotStyle();
      return;
    }

    iframe.style.opacity = '1';
    iframe.style.pointerEvents = 'auto';

    if (lastState.needsFullViewport) {
      iframe.style.left = '0';
      iframe.style.right = '0';
      iframe.style.width = '100vw';
    } else {
      const baseW = Math.max(46, Math.min(480, Number(lastState.railWidth) || settings.drawerWidth));
      // Pinned mode matches exact railWidth (zero dead click zone); floating auto-hide leaves room for soft shadow
      const w = settings.displayMode === 'pinned' ? baseW : baseW + 44;
      iframe.style.width = `${w}px`;
      if (settings.side === 'left') {
        iframe.style.left = '0';
        iframe.style.right = 'auto';
      } else {
        iframe.style.right = '0';
        iframe.style.left = 'auto';
      }
    }
    applyHotspotStyle();
  }

  let collapseTimer = null;

  window.addEventListener('message', (event) => {
    if (!iframe || event.source !== iframe.contentWindow) return;
    if (event.origin !== EXT_ORIGIN) return;
    const data = event.data;
    if (!data || typeof data !== 'object' || data.nonce !== nonce) return;

    if (data.type === 'tuck:ready') {
      iframeReady = true;
      if (pendingOpen) {
        pendingOpen = false;
        lastState.railOpen = true;
        applyIframeGeometry();
        requestAnimationFrame(() => sendToFrame({ type: 'tuck:open' }));
      } else {
        applyIframeGeometry();
      }
      return;
    }

    if (data.type === 'tuck:expand-req') {
      lastState.needsFullViewport = true;
      applyIframeGeometry();
      // Force layout commit before acking so iframe measures full viewport accurately
      void iframe.offsetWidth;
      requestAnimationFrame(() => {
        sendToFrame({ type: 'tuck:expand-ack', reqId: data.reqId });
      });
      return;
    }

    if (data.type === 'tuck:state') {
      const prevOpen = lastState.railOpen;
      lastState = {
        railOpen: Boolean(data.railOpen),
        railWidth: Number(data.railWidth) || settings.drawerWidth,
        needsFullViewport: Boolean(data.needsFullViewport)
      };

      clearTimeout(collapseTimer);
      if (lastState.needsFullViewport || lastState.railOpen || settings.displayMode === 'pinned') {
        applyIframeGeometry();
      } else if (prevOpen) {
        // Wait for CSS slide-out transition (220ms) before shrinking iframe width back to 0
        iframe.style.pointerEvents = 'none';
        applyHotspotStyle();
        collapseTimer = setTimeout(() => {
          if (!lastState.railOpen && !lastState.needsFullViewport && settings.displayMode !== 'pinned') {
            iframe.style.width = '0';
            iframe.style.opacity = '0';
          }
        }, 270);
      } else {
        iframe.style.pointerEvents = 'none';
        iframe.style.width = '0';
        iframe.style.opacity = '0';
        applyHotspotStyle();
      }
    }
  });

  // Clicking anywhere on the host page outside an open auto-hide drawer dismisses it (never reads target DOM)
  window.addEventListener('pointerdown', () => {
    if (settings.displayMode === 'auto-hide' && lastState.railOpen && !lastState.needsFullViewport) {
      sendToFrame({ type: 'tuck:close' });
    }
  });

  // Notify iframe only on real host viewport resizes (avoids self-resize races during iframe expansion)
  window.addEventListener('resize', () => {
    if (iframeReady && lastState.needsFullViewport) {
      sendToFrame({ type: 'tuck:host-resize' });
    }
  });

  chrome.storage.onChanged.addListener((changes, area) => {
    if (area !== 'local' || !changes[STORAGE_KEY]) return;
    settings = normalize(changes[STORAGE_KEY].newValue);
    ensureShell();
    if (settings.displayMode === 'pinned') {
      ensureIframe();
      lastState.railOpen = true;
      lastState.railWidth = settings.pinnedStyle === 'icon' ? 46 : settings.drawerWidth;
    }
    applyHotspotStyle();
    if (iframeReady) applyIframeGeometry();
  });

  chrome.storage.local.get(STORAGE_KEY).then((res) => {
    settings = normalize(res?.[STORAGE_KEY]);
    ensureShell();
    if (settings.displayMode === 'pinned') {
      ensureIframe();
      lastState.railOpen = true;
      lastState.railWidth = settings.pinnedStyle === 'icon' ? 46 : settings.drawerWidth;
      applyIframeGeometry();
    } else {
      // Preload quietly during browser idle ONLY on visible tabs (avoids spawning extension iframes across background tabs)
      const schedulePreload = () => {
        const idle = window.requestIdleCallback || ((cb) => setTimeout(cb, 250));
        idle(() => ensureIframe());
      };
      if (document.visibilityState === 'visible') {
        schedulePreload();
      } else {
        const onVisible = () => {
          if (document.visibilityState === 'visible') {
            document.removeEventListener('visibilitychange', onVisible);
            schedulePreload();
          }
        };
        document.addEventListener('visibilitychange', onVisible);
      }
    }
  }).catch(() => {
    ensureShell();
  });
})();
