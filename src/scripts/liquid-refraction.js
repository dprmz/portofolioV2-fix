const SVG_NS = 'http://www.w3.org/2000/svg';
const STATE_KEY = '__memarsxLiquidGlassState';

function buildConvexBezelMap(w, h, bezel = 28) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d');
  if (!ctx) return '';

  const img = ctx.createImageData(w, h);
  const d = img.data;
  const R = Math.max(1, Math.min(h / 2, w / 2));
  const safeBezel = Math.max(1, Math.min(bezel, R));

  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const cx = Math.min(Math.max(x + 0.5, R), w - R);
      const dx = x + 0.5 - cx;
      const dy = y + 0.5 - h / 2;
      const len = Math.hypot(dx, dy) || 1;
      const t = Math.max(0, 1 - Math.max(0, R - len) / safeBezel);
      const s = 1 - Math.sqrt(Math.max(0, 1 - t * t));
      const i = (y * w + x) * 4;

      d[i] = Math.round(128 - (dx / len) * s * 127);
      d[i + 1] = Math.round(128 - (dy / len) * s * 127);
      d[i + 2] = 128;
      d[i + 3] = 255;
    }
  }

  ctx.putImageData(img, 0, 0);
  return c.toDataURL();
}

function initLiquidGlass() {
  const prev = window[STATE_KEY];
  if (prev) {
    if (prev.ro) prev.ro.disconnect();
    if (prev.mo) prev.mo.disconnect();
    if (prev.timer) window.clearTimeout(prev.timer);
    if (prev.raf) window.cancelAnimationFrame(prev.raf);
    if (prev.onPointerMove) window.removeEventListener('pointermove', prev.onPointerMove);
    if (prev.svg && prev.svg.isConnected) prev.svg.remove();
  }

  const isChromium =
    typeof navigator !== 'undefined' &&
    /Chrome|Chromium|Edg\//.test(navigator.userAgent) &&
    typeof CSS !== 'undefined' &&
    CSS.supports('backdrop-filter', 'url(#a)');

  const svg = document.createElementNS(SVG_NS, 'svg');
  svg.setAttribute('width', '0');
  svg.setAttribute('height', '0');
  svg.setAttribute('aria-hidden', 'true');
  svg.style.cssText = 'position:fixed;width:0;height:0;pointer-events:none;overflow:hidden;';

  const defs = document.createElementNS(SVG_NS, 'defs');
  const filterId = 'memarsx-liquid-filter';
  const filter = document.createElementNS(SVG_NS, 'filter');
  filter.setAttribute('id', filterId);
  filter.setAttribute('x', '0');
  filter.setAttribute('y', '0');
  filter.setAttribute('width', '100%');
  filter.setAttribute('height', '100%');
  filter.setAttribute('color-interpolation-filters', 'sRGB');

  const feImage = document.createElementNS(SVG_NS, 'feImage');
  feImage.setAttribute('id', 'memarsx-liquid-map');
  feImage.setAttribute('x', '0');
  feImage.setAttribute('y', '0');
  feImage.setAttribute('preserveAspectRatio', 'none');
  feImage.setAttribute('result', 'map');

  const makeChannel = (matrixValues, resultName) => {
    const disp = document.createElementNS(SVG_NS, 'feDisplacementMap');
    disp.setAttribute('in', 'SourceGraphic');
    disp.setAttribute('in2', 'map');
    disp.setAttribute('scale', '86');
    disp.setAttribute('xChannelSelector', 'R');
    disp.setAttribute('yChannelSelector', 'G');

    const cm = document.createElementNS(SVG_NS, 'feColorMatrix');
    cm.setAttribute('values', matrixValues);
    cm.setAttribute('result', resultName);
    return [disp, cm];
  };

  const [rDisp, rCm] = makeChannel('1 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0', 'r');
  const [gDisp, gCm] = makeChannel('0 0 0 0 0  0 1 0 0 0  0 0 0 0 0  0 0 0 1 0', 'g');
  const [bDisp, bCm] = makeChannel('0 0 0 0 0  0 0 0 0 0  0 0 1 0 0  0 0 0 1 0', 'b');

  const blendRG = document.createElementNS(SVG_NS, 'feBlend');
  blendRG.setAttribute('in', 'r');
  blendRG.setAttribute('in2', 'g');
  blendRG.setAttribute('mode', 'screen');

  const blendRGB = document.createElementNS(SVG_NS, 'feBlend');
  blendRGB.setAttribute('in2', 'b');
  blendRGB.setAttribute('mode', 'screen');

  filter.append(feImage, rDisp, rCm, gDisp, gCm, bDisp, bCm, blendRG, blendRGB);
  defs.appendChild(filter);
  svg.appendChild(defs);
  document.body.appendChild(svg);

  let isApplying = false;
  let lastMapSig = '';
  const observed = new WeakSet();

  function isExcluded(el) {
    if (!el || !(el instanceof HTMLElement)) return true;
    if (el.id === 'mobile-nav-drawer' || el.closest('#mobile-nav-drawer')) return true;
    if (el.id === 'mobile-menu-btn') return true;
    return false;
  }

  function updateSharedMap() {
    if (!isChromium || isApplying) return;
    const refEl =
      document.getElementById('desktop-nav') ||
      document.querySelector('header .liquid-glass-pill');
    if (!refEl) return;

    const rawW = Math.round(refEl.offsetWidth);
    const rawH = Math.round(refEl.offsetHeight);
    if (rawW < 24 || rawH < 24) return;

    const maxDim = 420;
    const scale = Math.min(1, maxDim / Math.max(rawW, rawH));
    const w = Math.max(24, Math.round(rawW * scale));
    const h = Math.max(24, Math.round(rawH * scale));
    const sig = `${w}x${h}`;
    if (sig === lastMapSig) return;

    const bezel = Math.min(28, Math.round(h * 0.36));
    const href = buildConvexBezelMap(w, h, bezel);
    if (!href) return;

    isApplying = true;
    try {
      feImage.setAttribute('width', String(rawW));
      feImage.setAttribute('height', String(rawH));
      feImage.setAttribute('href', href);
      lastMapSig = sig;
    } finally {
      isApplying = false;
    }
  }

  function applyFilterToTargets() {
    if (isApplying) return;
    isApplying = true;
    try {
      const filterValue = isChromium
        ? `url(#${filterId}) saturate(1.35) brightness(1.06)`
        : 'blur(3px) saturate(1.8)';

      document.querySelectorAll('.liquid-glass, .liquid-glass-pill').forEach((el) => {
        if (isExcluded(el)) return;
        if (!observed.has(el)) {
          observed.add(el);
          ro.observe(el);
        }
        if (el.style.backdropFilter !== filterValue) {
          el.style.backdropFilter = filterValue;
          el.style.webkitBackdropFilter = filterValue;
        }
      });
    } finally {
      isApplying = false;
    }
  }

  const ro = new ResizeObserver(() => {
    updateSharedMap();
  });

  let scanTimer = 0;
  function scan() {
    scanTimer = 0;
    updateSharedMap();
    applyFilterToTargets();
  }

  function scheduleScan() {
    if (isApplying) return;
    if (scanTimer) window.clearTimeout(scanTimer);
    scanTimer = window.setTimeout(scan, 140);
  }

  let pointerRaf = 0;
  let lastAngle = '150deg';
  const onPointerMove = (e) => {
    if (pointerRaf) return;
    const clientX = e.clientX;
    pointerRaf = window.requestAnimationFrame(() => {
      pointerRaf = 0;
      const deg = `${((clientX / Math.max(1, window.innerWidth)) * 360).toFixed(1)}deg`;
      if (deg === lastAngle) return;
      lastAngle = deg;
      document.documentElement.style.setProperty('--lg-angle', deg);
    });
  };

  window.addEventListener('pointermove', onPointerMove, { passive: true });
  scan();

  const mo = new MutationObserver((mutations) => {
    if (isApplying) return;
    for (const m of mutations) {
      if (m.target === svg || svg.contains(m.target)) continue;
      if (m.type === 'childList' && m.addedNodes.length > 0) {
        scheduleScan();
        break;
      }
    }
  });
  mo.observe(document.body, { childList: true, subtree: true });

  window[STATE_KEY] = {
    ro,
    mo,
    svg,
    onPointerMove,
    get timer() {
      return scanTimer;
    },
    get raf() {
      return pointerRaf;
    },
  };
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initLiquidGlass, { once: true });
} else {
  initLiquidGlass();
}