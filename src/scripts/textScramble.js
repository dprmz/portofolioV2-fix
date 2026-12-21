const SCRAMBLE_CHARS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789/#*';
const DEFAULT_ROLE_TEXT = 'FULL STACK DEVELOPER & WEB DEVELOPER';
const FONT_STACK =
  "'Plus Jakarta Sans', system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif";

function waitForFontsReady(timeoutMs = 1200) {
  if (!document.fonts || !document.fonts.ready) {
    return Promise.resolve();
  }
  return Promise.race([
    document.fonts.ready.catch(() => {}),
    new Promise((resolve) => window.setTimeout(resolve, timeoutMs)),
  ]);
}

export function scrambleElementOnce(el, options = {}) {
  if (!el) return;

  const explicitText = (options.text || '').replace(/\s+/g, ' ').trim();
  const existingTarget = (el.dataset.scrambleTarget || '').replace(/\s+/g, ' ').trim();
  const currentDomText = (el.textContent || '').replace(/\s+/g, ' ').trim();

  const rawText = explicitText || existingTarget || currentDomText || DEFAULT_ROLE_TEXT;
  if (!rawText) return;

  el.dataset.scrambleTarget = rawText;

  if (el._scrambleRafId) {
    window.cancelAnimationFrame(el._scrambleRafId);
    el._scrambleRafId = null;
  }

  const prefersReduced =
    window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (prefersReduced) {
    el.textContent = rawText;
    return;
  }

  const rect = el.getBoundingClientRect();
  const computed = window.getComputedStyle(el);
  const prevMinWidth = el.style.minWidth;
  const prevMinHeight = el.style.minHeight;
  const prevFontFamily = el.style.fontFamily;
  const prevFontWeight = el.style.fontWeight;
  const prevFontKerning = el.style.fontKerning;
  const prevFontVariantNumeric = el.style.fontVariantNumeric;

  const lockedFontFamily = computed.fontFamily || FONT_STACK;
  const lockedFontWeight = computed.fontWeight || '800';

  el.style.fontFamily = lockedFontFamily;
  el.style.fontWeight = lockedFontWeight;
  el.style.fontKerning = 'none';
  el.style.fontVariantNumeric = 'tabular-nums';

  if (rect.width > 0) {
    el.style.minWidth = `${Math.ceil(rect.width)}px`;
  }
  if (rect.height > 0) {
    el.style.minHeight = `${Math.ceil(rect.height)}px`;
  }

  const duration = typeof options.duration === 'number' ? options.duration : 1350;
  const tickIntervalMs = typeof options.tickMs === 'number' ? options.tickMs : 55;
  const startTime = performance.now();
  const len = rawText.length;

  let lastTickTime = 0;
  const currentScrambled = Array.from(rawText, (ch) =>
    ch === ' ' || ch === '&' || ch === '•' || ch === '-' || ch === '/' ? ch : ch
  );

  function easeOutCubic(t) {
    return 1 - Math.pow(1 - t, 3);
  }

  function restoreStyles() {
    el.style.minWidth = prevMinWidth;
    el.style.minHeight = prevMinHeight;
    el.style.fontFamily = prevFontFamily;
    el.style.fontWeight = prevFontWeight;
    el.style.fontKerning = prevFontKerning;
    el.style.fontVariantNumeric = prevFontVariantNumeric;
  }

  function step(now) {
    const elapsed = now - startTime;
    const rawProgress = Math.min(elapsed / duration, 1);
    const easedProgress = easeOutCubic(rawProgress);
    const lockedCount = Math.floor(easedProgress * len);

    if (now - lastTickTime >= tickIntervalMs || rawProgress >= 1) {
      lastTickTime = now;

      for (let i = 0; i < len; i++) {
        const ch = rawText[i];

        if (ch === ' ' || ch === '&' || ch === '•' || ch === '-' || ch === '/') {
          currentScrambled[i] = ch;
        } else if (i < lockedCount || rawProgress >= 1) {
          currentScrambled[i] = ch;
        } else {
          const randIdx = Math.floor(Math.random() * SCRAMBLE_CHARS.length);
          currentScrambled[i] = SCRAMBLE_CHARS[randIdx];
        }
      }

      const nextText = currentScrambled.join('');
      if (nextText && nextText.trim()) {
        el.textContent = nextText;
      }
    }

    if (rawProgress < 1) {
      el._scrambleRafId = window.requestAnimationFrame(step);
    } else {
      el._scrambleRafId = null;
      el.textContent = rawText;
      restoreStyles();
    }
  }

  el._scrambleRafId = window.requestAnimationFrame(step);
}

export function initRoleScrambleController(customSelector) {
  function normalizeCompare(str) {
    return String(str || '')
      .replace(/\s+/g, ' ')
      .trim()
      .toUpperCase();
  }

  function findTargetElement() {
    if (customSelector) {
      const bySel = document.querySelector(customSelector);
      if (bySel) return bySel;
    }

    const byId =
      document.getElementById('hero-headline') ||
      document.getElementById('hero-role-scramble') ||
      document.getElementById('hero-role') ||
      document.getElementById('hero-subtitle') ||
      document.getElementById('hero-eyebrow');
    if (byId) return byId;

    const candidates = Array.from(
      document.querySelectorAll('p, span, div, h1, h2, h3, h4, a')
    );

    for (const node of candidates) {
      if (node.children.length > 0) continue;
      const txt = normalizeCompare(node.dataset.scrambleTarget || node.textContent);
      if (
        (txt.includes('FULL STACK DEVELOPER') && txt.includes('WEB DEVELOPER')) ||
        txt.includes('FULLSTACK DEVELOPER')
      ) {
        return node;
      }
    }

    for (const node of candidates) {
      if (node.children.length > 0) continue;
      const txt = normalizeCompare(node.dataset.scrambleTarget || node.textContent);
      if (txt.includes('FULL STACK') || txt.includes('WEB DEVELOPER')) {
        return node;
      }
    }

    return null;
  }

  let hasInitialScrambled = false;
  let isStarting = false;

  function runScramble(force = false) {
    const targetEl = findTargetElement();
    if (!targetEl) return false;

    const savedTarget = (targetEl.dataset.scrambleTarget || '').trim();
    const currentText = (targetEl.textContent || '').replace(/\s+/g, ' ').trim();
    const textToUse = savedTarget || currentText || DEFAULT_ROLE_TEXT;
    targetEl.dataset.scrambleTarget = textToUse;

    if (!force && hasInitialScrambled && targetEl.dataset.scramblePlayed === 'true') {
      if (!currentText) targetEl.textContent = textToUse;
      return true;
    }

    if (isStarting && !force) return true;
    isStarting = true;

    targetEl.dataset.scramblePlayed = 'true';
    hasInitialScrambled = true;
    isStarting = false;

    scrambleElementOnce(targetEl, {
      text: textToUse,
      duration: 1350,
      tickMs: 55,
    });
    return true;
  }

  const observer = new MutationObserver(function () {
    const targetEl = findTargetElement();
    if (!targetEl) return;
    const savedTarget = (targetEl.dataset.scrambleTarget || '').trim();
    const currentText = (targetEl.textContent || '').replace(/\s+/g, ' ').trim();
    if (!targetEl._scrambleRafId && savedTarget && !currentText) {
      targetEl.textContent = savedTarget;
    }
  });

  if (document.body) {
    observer.observe(document.body, { childList: true, subtree: true });
  }

  const timers = [150, 450, 950, 1600].map((delay) =>
    window.setTimeout(() => {
      if (!hasInitialScrambled) {
        runScramble(false);
      }
    }, delay)
  );

  window.addEventListener('load', () => {
    timers.forEach((t) => window.clearTimeout(t));
    if (!hasInitialScrambled) {
      runScramble(false);
    }
  });

  waitForFontsReady(1200).then(() => {
    if (!hasInitialScrambled) {
      runScramble(false);
    }
  });

  document.addEventListener('click', function (event) {
    const btn = event.target.closest('button, a, [role="button"]');
    if (!btn) return;

    const id = (btn.id || '').toLowerCase();
    const cls = (typeof btn.className === 'string' ? btn.className : '').toLowerCase();
    const aria = (btn.getAttribute('aria-label') || '').toLowerCase();
    const title = (btn.getAttribute('title') || '').toLowerCase();
    const href = (btn.getAttribute('href') || '').trim().toLowerCase();
    const txt = (btn.textContent || '').trim();

    const isScrollTopBtn =
      id.includes('scroll-top') ||
      id.includes('back-to-top') ||
      id.includes('to-top') ||
      id.includes('go-top') ||
      cls.includes('scroll-top') ||
      cls.includes('back-to-top') ||
      cls.includes('to-top') ||
      aria.includes('top') ||
      aria.includes('atas') ||
      title.includes('top') ||
      title.includes('atas') ||
      href === '#top' ||
      href === '#' ||
      txt === '↑' ||
      txt === '▲' ||
      txt === '^';

    if (isScrollTopBtn) {
      window.setTimeout(() => runScramble(true), 220);
    }
  });

  return { trigger: () => runScramble(true) };
}