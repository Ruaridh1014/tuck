// Tuck 折签 — Isolated Extension-Origin Sidebar Frame Entry
// Handshakes with content.js strictly via random per-frame nonce; NEVER posts bookmark data.

import { mountTuckSidebar } from './shared/tuck-ui.js';

let nonce = null;
let ui = null;
let reqSeq = 0;
const pendingAcks = new Map();

function postState(state) {
  if (!nonce || window.parent === window) return;
  window.parent.postMessage({
    type: 'tuck:state',
    nonce,
    railOpen: state.railOpen,
    railWidth: state.railWidth,
    needsFullViewport: state.needsFullViewport
  }, '*');
}

function requestFullViewport() {
  if (!nonce || window.parent === window) return Promise.resolve();
  const reqId = ++reqSeq;
  return new Promise((resolve) => {
    const timer = setTimeout(() => {
      pendingAcks.delete(reqId);
      resolve();
    }, 120);
    pendingAcks.set(reqId, () => {
      clearTimeout(timer);
      resolve();
    });
    window.parent.postMessage({ type: 'tuck:expand-req', nonce, reqId }, '*');
  });
}

window.addEventListener('message', async (event) => {
  if (event.source !== window.parent) return;
  const data = event.data;
  if (!data || typeof data !== 'object') return;

  if (data.type === 'tuck:handshake' && typeof data.nonce === 'string' && !nonce) {
    nonce = data.nonce;
    ui = await mountTuckSidebar({
      hostMode: 'iframe',
      container: document.body,
      onLayoutState: postState,
      ensureFullViewport: requestFullViewport
    });
    window.parent.postMessage({ type: 'tuck:ready', nonce }, '*');
    return;
  }

  if (!nonce || data.nonce !== nonce) return;

  if (data.type === 'tuck:expand-ack' && pendingAcks.has(data.reqId)) {
    const done = pendingAcks.get(data.reqId);
    pendingAcks.delete(data.reqId);
    done();
    return;
  }

  if (!ui) return;

  if (data.type === 'tuck:open') {
    ui.openDrawer();
  } else if (data.type === 'tuck:close') {
    ui.closeDrawer();
  } else if (data.type === 'tuck:schedule-close') {
    ui.scheduleAutoClose();
  } else if (data.type === 'tuck:host-resize') {
    ui.closeAllFlyouts();
  }
});
