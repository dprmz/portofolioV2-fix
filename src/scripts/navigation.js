import { currentLanguage, setCurrentLanguage } from '/src/data/siteData.js';

/**
 * Mobile Navigation Drawer Controller
 */
export function initMobileMenu() {
  const menuBtn = document.getElementById('mobile-menu-btn');
  const drawer = document.getElementById('mobile-nav-drawer');
  const mobileBackdrop = document.getElementById('mobile-menu-backdrop');
  const openIcon = document.getElementById('icon-menu-open');
  const closeIcon = document.getElementById('icon-menu-close');

  function setDrawerOpen(open) {
    if (!drawer || !menuBtn) return;
    drawer.dataset.open = String(open);
    drawer.setAttribute('aria-hidden', String(!open));
    if (mobileBackdrop) {
      mobileBackdrop.dataset.open = String(open);
      mobileBackdrop.setAttribute('aria-hidden', String(!open));
    }
    menuBtn.setAttribute('aria-expanded', String(open));
    menuBtn.setAttribute('aria-label', open ? 'Close navigation menu' : 'Open navigation menu');
    if (openIcon) openIcon.classList.toggle('hidden', open);
    if (closeIcon) closeIcon.classList.toggle('hidden', !open);
  }

  if (menuBtn && drawer) {
    menuBtn.addEventListener('click', function () {
      const isOpen = drawer.dataset.open === 'true';
      setDrawerOpen(!isOpen);
    });

    drawer.addEventListener('click', function (event) {
      if (event.target.closest('a')) {
        setDrawerOpen(false);
      }
    });

    if (mobileBackdrop) {
      mobileBackdrop.addEventListener('click', function () {
        setDrawerOpen(false);
      });
    }

    document.addEventListener('click', function (event) {
      if (
        drawer.dataset.open === 'true' &&
        !drawer.contains(event.target) &&
        !menuBtn.contains(event.target)
      ) {
        setDrawerOpen(false);
      }
    });

    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape' && drawer.dataset.open === 'true') {
        setDrawerOpen(false);
        menuBtn.focus();
      }
    });
  }

  return { closeDrawer: function () { setDrawerOpen(false); } };
}

/**
 * Accurate requestAnimationFrame-Throttled Scroll-Spy
 */
export function initScrollSpy() {
  const sections = Array.from(document.querySelectorAll('section[data-anchor-section]'));
  if (sections.length === 0) return { refresh: function () {} };

  let ticking = false;
  let currentActiveId = '';
  let lockUntil = 0;

  function applyActiveLinks(activeId) {
    if (!activeId) return;
    document.querySelectorAll('.nav-link-item').forEach(function (link) {
      link.dataset.active = String(link.dataset.sectionId === activeId);
    });
  }

  function setActiveLink(activeId) {
    if (!activeId || activeId === currentActiveId) return;
    currentActiveId = activeId;
    applyActiveLinks(activeId);
  }

  // Kunci scroll-spy sebentar saat klik navbar agar pill langsung meluncur ke tujuan
  const desktopNav = document.getElementById('desktop-nav');
  if (desktopNav) {
    desktopNav.addEventListener('click', function (e) {
      const link = e.target.closest('.nav-link-item');
      if (!link || !link.dataset.sectionId) return;
      lockUntil = Date.now() + 800;
      setActiveLink(link.dataset.sectionId);
    });
  }

  function updateScrollSpy() {
    ticking = false;
    if (Date.now() < lockUntil) return;

    const scrollPos = window.scrollY + window.innerHeight * 0.35;
    const docBottom = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 16;

    if (docBottom) {
      setActiveLink(sections[sections.length - 1].id);
      return;
    }

    let matchedId = sections[0].id;
    for (let i = 0; i < sections.length; i++) {
      const sec = sections[i];
      const top = sec.offsetTop;
      const bottom = top + sec.offsetHeight;
      if (scrollPos >= top && scrollPos < bottom) {
        matchedId = sec.id;
        break;
      }
    }
    setActiveLink(matchedId);
  }

  function requestUpdate() {
    if (!ticking) {
      ticking = true;
      window.requestAnimationFrame(updateScrollSpy);
    }
  }

  window.addEventListener('scroll', requestUpdate, { passive: true });
  window.addEventListener('resize', requestUpdate, { passive: true });
  updateScrollSpy();

  return {
    refresh: function () {
      lockUntil = 0;
      applyActiveLinks(currentActiveId);
      updateScrollSpy();
    },
  };
}

/**
 * Bilingual Language Switcher (`EN` / `ID`)
 */
export function initLanguageController(onLanguageChange) {
  const langBtn = document.getElementById('lang-toggle-btn');
  const langCode = document.getElementById('lang-toggle-code');
  let switchTimer = null;

  function syncLangButton(lang) {
    document.documentElement.lang = lang;
    if (langCode) langCode.textContent = lang.toUpperCase();
    if (langBtn) {
      langBtn.setAttribute(
        'aria-label',
        lang === 'en'
          ? 'Switch language to Bahasa Indonesia'
          : 'Ganti bahasa ke English'
      );
      langBtn.setAttribute(
        'title',
        lang === 'en' ? 'Switch to Bahasa Indonesia (ID)' : 'Switch to English (EN)'
      );
    }
  }

  syncLangButton(currentLanguage);

  if (langBtn) {
    langBtn.addEventListener('click', function () {
      const nextLang = currentLanguage === 'en' ? 'id' : 'en';
      setCurrentLanguage(nextLang);
      try {
        localStorage.setItem('memarsx_lang', nextLang);
      } catch (e) {
        /* Ignore storage errors */
      }
      syncLangButton(nextLang);

      if (switchTimer) window.clearTimeout(switchTimer);
      document.documentElement.classList.add('lang-switching');

      switchTimer = window.setTimeout(async function () {
        await onLanguageChange(nextLang);
        window.requestAnimationFrame(function () {
          document.documentElement.classList.remove('lang-switching');
        });
      }, 150);
    });
  }
}