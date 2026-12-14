/**
 * Smooth 60fps Luxury Editorial Entrance Animations + Replay on Return to Top
 */
export function initRevealAnimations() {
  const rootEl = document.documentElement;
  const prefersReducedMotion =
    window.matchMedia &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (!prefersReducedMotion) {
    rootEl.classList.add('reveal-ready');
  }

  window.requestAnimationFrame(function () {
    window.requestAnimationFrame(function () {
      rootEl.classList.add('page-loaded');
      window.setTimeout(function () {
        rootEl.classList.add('nav-settled');
      }, 980);
    });
  });

  const revealSelector =
    '.scroll-reveal, [data-stagger-reveal="true"], [data-contact-reveal="true"]';
  const journeySelector = '[data-journey-reveal="true"]';

  function getRevealTargets() {
    return Array.from(document.querySelectorAll(revealSelector));
  }

  function getJourneyTracks() {
    return Array.from(document.querySelectorAll(journeySelector));
  }

  let sectionObserver = null;
  let journeyObserver = null;

  function revealImmediately(elements) {
    elements.forEach(function (el) {
      el.classList.add('is-visible');
      if (el.matches && el.matches(journeySelector)) {
        el.querySelectorAll('.journey-step').forEach(function (step) {
          step.classList.add('is-visible');
        });
      }
    });
  }

  function isInViewport(el) {
    const rect = el.getBoundingClientRect();
    const vh = window.innerHeight || document.documentElement.clientHeight || 0;
    return rect.top < vh * 0.95 && rect.bottom > 0;
  }

  if (prefersReducedMotion || !('IntersectionObserver' in window)) {
    revealImmediately(getRevealTargets());
    revealImmediately(getJourneyTracks());
  } else {
    sectionObserver = new IntersectionObserver(
      function (entries, observer) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        });
      },
      { threshold: 0.08, rootMargin: '0px 0px -20px 0px' }
    );

    journeyObserver = new IntersectionObserver(
      function (entries, observer) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          entry.target.classList.add('is-visible');
          entry.target.querySelectorAll('.journey-step').forEach(function (step) {
            step.classList.add('is-visible');
          });
          observer.unobserve(entry.target);
        });
      },
      { threshold: 0.08, rootMargin: '0px 0px -20px 0px' }
    );

    getRevealTargets().forEach(function (el) {
      if (isInViewport(el)) {
        el.classList.add('is-visible');
      } else {
        sectionObserver.observe(el);
      }
    });

    getJourneyTracks().forEach(function (track) {
      if (isInViewport(track)) {
        track.classList.add('is-visible');
        track.querySelectorAll('.journey-step').forEach(function (step) {
          step.classList.add('is-visible');
        });
      } else {
        journeyObserver.observe(track);
      }
    });
  }

  function refreshReveals() {
    if (prefersReducedMotion || !sectionObserver || !journeyObserver) {
      revealImmediately(getRevealTargets());
      revealImmediately(getJourneyTracks());
      return;
    }

    getRevealTargets().forEach(function (el) {
      if (el.classList.contains('is-visible')) return;
      if (isInViewport(el)) {
        el.classList.add('is-visible');
        sectionObserver.unobserve(el);
      } else {
        sectionObserver.observe(el);
      }
    });

    getJourneyTracks().forEach(function (track) {
      if (track.classList.contains('is-visible')) {
        track.querySelectorAll('.journey-step').forEach(function (step) {
          step.classList.add('is-visible');
        });
        return;
      }
      if (isInViewport(track)) {
        track.classList.add('is-visible');
        track.querySelectorAll('.journey-step').forEach(function (step) {
          step.classList.add('is-visible');
        });
        journeyObserver.unobserve(track);
      } else {
        journeyObserver.observe(track);
      }
    });
  }

  function replayAllEntranceAnimations() {
    const revealTargets = getRevealTargets();
    const journeyTracks = getJourneyTracks();

    rootEl.classList.remove('page-loaded');

    revealTargets.forEach(function (el) {
      el.classList.remove('is-visible', 'is-revealed');
    });

    journeyTracks.forEach(function (track) {
      track.classList.remove('is-visible', 'is-revealed');
      track.querySelectorAll('.journey-step').forEach(function (step) {
        step.classList.remove('is-visible', 'is-revealed');
      });
    });

    void rootEl.offsetHeight;

    if (sectionObserver && journeyObserver) {
      revealTargets.forEach(function (el) {
        sectionObserver.unobserve(el);
        if (isInViewport(el)) {
          el.classList.add('is-visible');
        } else {
          sectionObserver.observe(el);
        }
      });

      journeyTracks.forEach(function (track) {
        journeyObserver.unobserve(track);
        if (isInViewport(track)) {
          track.classList.add('is-visible');
          track.querySelectorAll('.journey-step').forEach(function (step) {
            step.classList.add('is-visible');
          });
        } else {
          journeyObserver.observe(track);
        }
      });
    } else {
      revealImmediately(revealTargets);
      revealImmediately(journeyTracks);
    }

    window.requestAnimationFrame(function () {
      window.requestAnimationFrame(function () {
        rootEl.classList.add('page-loaded');
      });
    });
  }

  const scrollTopWrap = document.getElementById('scroll-top-wrap');
  const scrollTopBtn = document.getElementById('scroll-top-btn');
  let scrollBtnTicking = false;
  let awaitingTopReplay = false;
  let lastTrackedY = window.scrollY;

  function syncScrollTopVisibility() {
    scrollBtnTicking = false;
    if (!scrollTopWrap) return;
    const shouldShow = window.scrollY > 320;
    scrollTopWrap.classList.toggle('opacity-100', shouldShow);
    scrollTopWrap.classList.toggle('scale-100', shouldShow);
    scrollTopWrap.classList.toggle('opacity-0', !shouldShow);
    scrollTopWrap.classList.toggle('scale-90', !shouldShow);
    scrollTopWrap.classList.toggle('pointer-events-none', !shouldShow);
  }

  window.addEventListener(
    'scroll',
    function () {
      if (!scrollBtnTicking) {
        scrollBtnTicking = true;
        window.requestAnimationFrame(syncScrollTopVisibility);
      }
      if (!prefersReducedMotion) {
        refreshReveals();
      }
    },
    { passive: true }
  );
  syncScrollTopVisibility();

  function monitorTopArrival() {
    if (!awaitingTopReplay) return;
    const currentY = window.scrollY;
    if (currentY <= 5) {
      awaitingTopReplay = false;
      replayAllEntranceAnimations();
      return;
    }
    if (currentY > lastTrackedY + 24) {
      awaitingTopReplay = false;
      return;
    }
    lastTrackedY = currentY;
    window.requestAnimationFrame(monitorTopArrival);
  }

  if (scrollTopBtn) {
    scrollTopBtn.addEventListener('click', function () {
      lastTrackedY = window.scrollY;
      awaitingTopReplay = true;
      window.scrollTo({ top: 0, behavior: 'smooth' });
      window.requestAnimationFrame(monitorTopArrival);
    });
  }

  return { refreshReveals: refreshReveals };
}

/**
 * Adaptive Optical Spotlight & Mobile Scroll-Driven Specular Glass Glow
 */
export function initCardOpticalSpotlight() {
  if (
    window.matchMedia &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  ) {
    return;
  }

  const sectionIds = ['projects', 'journey', 'certificates', 'gallery'];
  const sections = sectionIds
    .map(function (id) {
      return document.getElementById(id);
    })
    .filter(Boolean);
  if (sections.length === 0) return;

  const visibleCards = new Set();
  let activePointerCard = null;
  let lastPointerX = 0;
  let lastPointerY = 0;
  let pointerRafId = 0;

  let activeTouchCard = null;
  let lastTouchX = 0;
  let lastTouchY = 0;
  let touchRafId = 0;

  let scrollRafId = 0;

  function isMobileSweepMode() {
    return (
      (window.matchMedia &&
        window.matchMedia('(hover: none), (pointer: coarse)').matches) ||
      window.innerWidth < 768
    );
  }

  function setCardSpotlight(card, xPct, yPct, opacityVal) {
    card.style.setProperty('--spot-x', xPct.toFixed(2) + '%');
    card.style.setProperty('--spot-y', yPct.toFixed(2) + '%');
    card.style.setProperty('--spot-opacity', String(opacityVal));
  }

  function updateSpotlightFromPoint(card, clientX, clientY, opacityVal) {
    const rect = card.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;
    const xPct = Math.max(0, Math.min(100, ((clientX - rect.left) / rect.width) * 100));
    const yPct = Math.max(0, Math.min(100, ((clientY - rect.top) / rect.height) * 100));
    setCardSpotlight(card, xPct, yPct, opacityVal);
  }

  function flushPointerSpotlight() {
    pointerRafId = 0;
    if (!activePointerCard) return;
    updateSpotlightFromPoint(activePointerCard, lastPointerX, lastPointerY, 1);
  }

  function flushTouchSpotlight() {
    touchRafId = 0;
    if (!activeTouchCard) return;
    updateSpotlightFromPoint(activeTouchCard, lastTouchX, lastTouchY, 1);
  }

  function flushScrollSweep() {
    scrollRafId = 0;
    if (!isMobileSweepMode() || visibleCards.size === 0) return;

    const vh = window.innerHeight || document.documentElement.clientHeight;
    if (vh <= 0) return;

    visibleCards.forEach(function (card) {
      if (!card.isConnected) {
        visibleCards.delete(card);
        return;
      }
      if (card === activeTouchCard || card === activePointerCard) return;

      const rect = card.getBoundingClientRect();
      if (rect.bottom <= 0 || rect.top >= vh || rect.height <= 0) {
        card.style.setProperty('--spot-opacity', '0');
        return;
      }

      const cardCenter = rect.top + rect.height * 0.5;
      const progress = Math.max(0, Math.min(1, 1 - cardCenter / vh));
      const spotX = 15 + progress * 70;
      const spotY = 10 + progress * 80;
      const spotOpacity = Math.pow(Math.sin(progress * Math.PI), 0.75) * 0.75;

      setCardSpotlight(card, spotX, spotY, spotOpacity.toFixed(3));
    });
  }

  function requestScrollSweep() {
    if (!scrollRafId) {
      scrollRafId = window.requestAnimationFrame(flushScrollSweep);
    }
  }

  let cardObserver = null;
  if ('IntersectionObserver' in window) {
    cardObserver = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            visibleCards.add(entry.target);
          } else {
            visibleCards.delete(entry.target);
            if (entry.target !== activePointerCard && entry.target !== activeTouchCard) {
              entry.target.style.setProperty('--spot-opacity', '0');
            }
          }
        });
        if (isMobileSweepMode()) {
          requestScrollSweep();
        }
      },
      { threshold: 0, rootMargin: '40px 0px' }
    );
  }

  function observeSectionCards(sectionEl) {
    const cards = sectionEl.querySelectorAll('.glass-card-lite');
    cards.forEach(function (card) {
      if (cardObserver) {
        cardObserver.observe(card);
      } else {
        visibleCards.add(card);
      }
    });
  }

  sections.forEach(function (sectionEl) {
    observeSectionCards(sectionEl);

    sectionEl.addEventListener('pointermove', function (event) {
      if (event.pointerType === 'touch') return;
      const card = event.target.closest('.glass-card-lite');
      if (!card || !sectionEl.contains(card)) return;

      if (activePointerCard && activePointerCard !== card) {
        activePointerCard.style.setProperty('--spot-opacity', '0');
      }
      activePointerCard = card;
      lastPointerX = event.clientX;
      lastPointerY = event.clientY;
      if (!pointerRafId) {
        pointerRafId = window.requestAnimationFrame(flushPointerSpotlight);
      }
    });

    sectionEl.addEventListener('pointerout', function (event) {
      if (event.pointerType === 'touch' || !activePointerCard) return;
      if (!activePointerCard.contains(event.relatedTarget)) {
        activePointerCard.style.setProperty('--spot-opacity', '0');
        activePointerCard = null;
      }
    });

    sectionEl.addEventListener(
      'touchstart',
      function (event) {
        const card = event.target.closest('.glass-card-lite');
        const touch = event.touches && event.touches[0];
        if (!card || !touch || !sectionEl.contains(card)) return;

        if (activeTouchCard && activeTouchCard !== card) {
          activeTouchCard.style.setProperty('--spot-opacity', '0');
        }
        activeTouchCard = card;
        lastTouchX = touch.clientX;
        lastTouchY = touch.clientY;
        if (!touchRafId) {
          touchRafId = window.requestAnimationFrame(flushTouchSpotlight);
        }
      },
      { passive: true }
    );

    sectionEl.addEventListener(
      'touchmove',
      function (event) {
        const touch = event.touches && event.touches[0];
        if (!activeTouchCard || !touch) return;
        lastTouchX = touch.clientX;
        lastTouchY = touch.clientY;
        if (!touchRafId) {
          touchRafId = window.requestAnimationFrame(flushTouchSpotlight);
        }
      },
      { passive: true }
    );

    function handleTouchRelease() {
      if (!activeTouchCard) return;
      const releasedCard = activeTouchCard;
      activeTouchCard = null;
      releasedCard.style.setProperty('--spot-opacity', '0');
    }

    sectionEl.addEventListener('touchend', handleTouchRelease, { passive: true });
    sectionEl.addEventListener('touchcancel', handleTouchRelease, { passive: true });
  });

  const projectsGrid = document.getElementById('projects-grid');
  if (projectsGrid && 'MutationObserver' in window) {
    const gridMutationObserver = new MutationObserver(function () {
      visibleCards.forEach(function (card) {
        if (!card.isConnected) {
          visibleCards.delete(card);
        }
      });
      observeSectionCards(projectsGrid);
      if (isMobileSweepMode()) {
        requestScrollSweep();
      }
    });
    gridMutationObserver.observe(projectsGrid, { childList: true });
  }

  window.addEventListener(
    'scroll',
    function () {
      if (isMobileSweepMode()) {
        requestScrollSweep();
      }
    },
    { passive: true }
  );

  window.addEventListener(
    'resize',
    function () {
      if (isMobileSweepMode()) {
        requestScrollSweep();
      } else {
        visibleCards.forEach(function (card) {
          if (card !== activePointerCard) {
            card.style.setProperty('--spot-opacity', '0');
          }
        });
      }
    },
    { passive: true }
  );

  function refreshCards() {
    visibleCards.forEach(function (card) {
      if (!card.isConnected) {
        visibleCards.delete(card);
      }
    });
    sections.forEach(observeSectionCards);
    if (isMobileSweepMode()) {
      requestScrollSweep();
    }
  }

  if (isMobileSweepMode()) {
    requestScrollSweep();
  }

  return { refreshCards: refreshCards };
}