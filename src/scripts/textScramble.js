const SCRAMBLE_CHARS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789/#*';

export function scrambleElementOnce(el, options = {}) {
  if (!el) return;

  const rawText = (options.text || el.dataset.scrambleTarget || el.textContent || '')
    .replace(/\s+/g, ' ')
    .trim();
  if (!rawText) return;

  el.dataset.scrambleTarget = rawText;

  if (el._scrambleRafId) {
    window.cancelAnimationFrame(el._scrambleRafId);
    el._scrambleRafId = null;
  }

  // Kunci dimensi & cegah reflow yang bikin elemen di bawahnya ikut bergetar
  const rect = el.getBoundingClientRect();
  const prevDisplay = el.style.display;
  const prevMinWidth = el.style.minWidth;
  const prevMinHeight = el.style.minHeight;
  const prevFontVariant = el.style.fontVariantNumeric;

  if (rect.width > 0) {
    el.style.display = prevDisplay || 'inline-block';
    el.style.minWidth = `${Math.ceil(rect.width)}px`;
  }
  if (rect.height > 0) {
    el.style.minHeight = `${Math.ceil(rect.height)}px`;
  }
  el.style.fontVariantNumeric = 'tabular-nums';

  const duration = typeof options.duration === 'number' ? options.duration : 1350;
  const tickIntervalMs = typeof options.tickMs === 'number' ? options.tickMs : 55;
  const startTime = performance.now();
  const len = rawText.length;

  let lastTickTime = 0;
  let currentScrambled = Array.from(rawText, (ch) =>
    ch === ' ' || ch === '&' || ch === '•' || ch === '-' || ch === '/' ? ch : ch
  );

  function easeOutCubic(t) {
    return 1 - Math.pow(1 - t, 3);
  }

  function step(now) {
    const elapsed = now - startTime;
    const rawProgress = Math.min(elapsed / duration, 1);
    const easedProgress = easeOutCubic(rawProgress);
    const lockedCount = Math.floor(easedProgress * len);

    // Update karakter acak pada interval lebih tenang (bukan tiap 16ms) agar lebih smooth & perlahan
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

      el.textContent = currentScrambled.join('');
    }

    if (rawProgress < 1) {
      el._scrambleRafId = window.requestAnimationFrame(step);
    } else {
      el._scrambleRafId = null;
      el.textContent = rawText;

      // Kembalikan style inline setelah animasi selesai
      el.style.display = prevDisplay;
      el.style.minWidth = prevMinWidth;
      el.style.minHeight = prevMinHeight;
      el.style.fontVariantNumeric = prevFontVariant;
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

  function runScramble(force = false) {
    const targetEl = findTargetElement();
    if (!targetEl) return false;
    if (!force && hasInitialScrambled && targetEl.dataset.scramblePlayed === 'true') {
      return true;
    }
    targetEl.dataset.scramblePlayed = 'true';
    hasInitialScrambled = true;
    scrambleElementOnce(targetEl, { duration: 1350, tickMs: 55 });
    return true;
  }

  const timers = [120, 380, 850, 1500].map((delay) =>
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