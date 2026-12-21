const STATE_KEY = '__memarsxNavPillState';

function getActiveLink(nav) {
  return (
    nav.querySelector('.nav-link-item[data-active="true"]') ||
    nav.querySelector('.nav-link-item[aria-current="page"]') ||
    nav.querySelector('.nav-link-item')
  );
}

function ensurePill(nav) {
  let pill = nav.querySelector('.nav-active-pill');
  if (!pill) {
    pill = document.createElement('span');
    pill.className = 'nav-active-pill';
    pill.setAttribute('aria-hidden', 'true');
    nav.prepend(pill);
  }
  return pill;
}

function initNavActivePill() {
  const nav = document.getElementById('desktop-nav');
  if (!nav) return;

  const prev = window[STATE_KEY];
  if (prev) {
    if (prev.ro) prev.ro.disconnect();
    if (prev.mo) prev.mo.disconnect();
    if (prev.stretchTimer) window.clearTimeout(prev.stretchTimer);
    if (prev.raf) window.cancelAnimationFrame(prev.raf);
    if (prev.onResize) window.removeEventListener('resize', prev.onResize);
  }

  const pill = ensurePill(nav);
  const reducedMotion =
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  let isUpdating = false;
  let hasPlaced = false;
  let lastTarget = null;
  let stretchTimer = 0;
  let rafId = 0;

  function syncPosition(options = {}) {
    const animateStretch = Boolean(options.animateStretch) && !reducedMotion;
    if (isUpdating) return;
    isUpdating = true;

    try {
      const currentPill = ensurePill(nav);
      const target = getActiveLink(nav);
      if (!target) {
        currentPill.style.opacity = '0';
        return;
      }

      const navRect = nav.getBoundingClientRect();
      const itemRect = target.getBoundingClientRect();
      if (!navRect.width || !itemRect.width) return;

      const x = itemRect.left - navRect.left;
      const w = itemRect.width;
      const changedTarget = lastTarget !== target;

      currentPill.style.width = `${w}px`;
      currentPill.style.opacity = '1';

      if (animateStretch && hasPlaced && changedTarget) {
        currentPill.dataset.stretching = 'true';
        currentPill.style.transform = `translate3d(${x.toFixed(1)}px, 0, 0) scaleX(1.08) scaleY(0.94)`;

        if (stretchTimer) window.clearTimeout(stretchTimer);
        stretchTimer = window.setTimeout(() => {
          currentPill.dataset.stretching = 'false';
          currentPill.style.transform = `translate3d(${x.toFixed(1)}px, 0, 0) scaleX(1) scaleY(1)`;
        }, 120);
      } else {
        currentPill.dataset.stretching = 'false';
        currentPill.style.transform = `translate3d(${x.toFixed(1)}px, 0, 0) scaleX(1) scaleY(1)`;
      }

      hasPlaced = true;
      lastTarget = target;
    } finally {
      isUpdating = false;
    }
  }

  function scheduleSync(opts = {}) {
    if (rafId) window.cancelAnimationFrame(rafId);
    rafId = window.requestAnimationFrame(() => {
      rafId = 0;
      syncPosition(opts);
    });
  }

  window.__memarsxSyncNavPill = scheduleSync;

  const mo = new MutationObserver((mutations) => {
    if (isUpdating) return;
    for (const m of mutations) {
      if (m.target === pill || pill.contains(m.target)) continue;
      if (m.type === 'attributes') {
        scheduleSync({ animateStretch: true });
        return;
      }
      if (m.type === 'childList') {
        scheduleSync({ animateStretch: false });
        return;
      }
    }
  });

  mo.observe(nav, {
    subtree: true,
    childList: true,
    attributes: true,
    attributeFilter: ['data-active', 'aria-current', 'class'],
  });

  const ro = new ResizeObserver(() => scheduleSync({ animateStretch: false }));
  ro.observe(nav);

  const onResize = () => scheduleSync({ animateStretch: false });
  window.addEventListener('resize', onResize, { passive: true });

  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(() => scheduleSync({ animateStretch: false }));
  }

  scheduleSync({ animateStretch: false });

  window[STATE_KEY] = {
    ro,
    mo,
    onResize,
    get stretchTimer() {
      return stretchTimer;
    },
    get raf() {
      return rafId;
    },
  };
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initNavActivePill, { once: true });
} else {
  initNavActivePill();
}