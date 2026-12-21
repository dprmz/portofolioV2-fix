import { buildCertificateMedia } from './modals.js';

const JOURNEY_TEXT_MAP = {
  'has graduated and received cumlaude predicate': {
    en: 'Has graduated and received Cumlaude predicate',
    id: 'Telah lulus dan meraih predikat Cum Laude',
  },
  'telah lulus dan meraih predikat cum laude': {
    en: 'Has graduated and received Cumlaude predicate',
    id: 'Telah lulus dan meraih predikat Cum Laude',
  },
  'call center': {
    en: 'CALL CENTER',
    id: 'PUSAT PANGGILAN (CALL CENTER)',
  },
  'pusat panggilan (call center)': {
    en: 'CALL CENTER',
    id: 'PUSAT PANGGILAN (CALL CENTER)',
  },
  'it support': {
    en: 'IT SUPPORT',
    id: 'DUKUNGAN TI (IT SUPPORT)',
  },
  'dukungan ti (it support)': {
    en: 'IT SUPPORT',
    id: 'DUKUNGAN TI (IT SUPPORT)',
  },
  'tailwind css': {
    en: 'Tailwind CSS',
    id: 'Tailwind CSS (Kerangka Kerja UI)',
  },
  'tailwind css (kerangka kerja ui)': {
    en: 'Tailwind CSS',
    id: 'Tailwind CSS (Kerangka Kerja UI)',
  },
  'core capabilities & stack': {
    en: 'Core Capabilities & Stack',
    id: 'Kapabilitas Inti & Teknologi',
  },
  'kapabilitas inti & teknologi': {
    en: 'Core Capabilities & Stack',
    id: 'Kapabilitas Inti & Teknologi',
  },
};

function resolveJourneyText(rawText, lang) {
  const cleaned = String(rawText || '').trim();
  if (!cleaned) return '';
  const mapped = JOURNEY_TEXT_MAP[cleaned.toLowerCase()];
  if (mapped) {
    return lang === 'id' ? mapped.id : mapped.en;
  }
  return cleaned;
}

export function hydrateSiteContent(data) {
  const activeLang =
    (data && data.lang) ||
    document.documentElement.lang ||
    (typeof localStorage !== 'undefined' && localStorage.getItem('memarsx_lang')) ||
    'en';

  const brandSymbol = document.getElementById('brand-symbol');
  const brandName = document.getElementById('brand-name');
  const brandTag = document.getElementById('brand-tag');
  if (brandSymbol) brandSymbol.textContent = data.brand.symbol;
  if (brandName) brandName.textContent = data.brand.name;
  if (brandTag) brandTag.textContent = data.brand.tag;

  const desktopNav = document.getElementById('desktop-nav');
  const mobileNav = document.getElementById('mobile-nav-links');

  if (desktopNav) {
    desktopNav.innerHTML = '';
    data.navigation.forEach(function (item) {
      const link = document.createElement('a');
      link.href = item.href;
      link.textContent = item.label;
      link.dataset.sectionId = item.id;
      link.className =
        'nav-link-item px-2.5 lg:px-3.5 py-1.5 rounded-full text-[12px] lg:text-[13px] font-medium whitespace-nowrap shrink-0';
      desktopNav.appendChild(link);
    });
  }

  if (mobileNav) {
    mobileNav.innerHTML = '';
    data.navigation.forEach(function (item) {
      const link = document.createElement('a');
      link.href = item.href;
      link.textContent = item.label;
      link.dataset.sectionId = item.id;
      link.className =
        'nav-link-item mobile-nav-link px-3.5 py-2.5 rounded-xl text-sm font-medium whitespace-nowrap';
      mobileNav.appendChild(link);
    });
  }

  const badge = document.getElementById('hero-badge');
  const headline = document.getElementById('hero-headline');
  const bio = document.getElementById('hero-bio');
  const cta = document.getElementById('hero-cta');
  const ctaLabel = document.getElementById('hero-cta-label');
  const cvLink = document.getElementById('hero-cv-link');
  const cvLabel = document.getElementById('hero-cv-label');
  const portraitImg = document.getElementById('hero-portrait-img');
  const portraitFallback = document.getElementById('hero-portrait-fallback');

  if (badge) badge.textContent = data.hero.badge;
  if (headline) headline.textContent = data.hero.headline;
  if (bio) bio.textContent = data.hero.bio;
  if (cta) cta.href = data.hero.cta.href;
  if (ctaLabel) ctaLabel.textContent = data.hero.cta.label;

  const resolvedCvLabel =
    (data.hero && data.hero.cvLabel) ||
    (data.contact && data.contact.cvLabel) ||
    (activeLang === 'id' ? 'Unduh CV' : 'Download CV');
  const resolvedCvUrl =
    (data.hero && data.hero.cvUrl) ||
    (data.contact && data.contact.cvUrl) ||
    '';

  if (cvLabel) cvLabel.textContent = resolvedCvLabel;
  if (cvLink && resolvedCvUrl) cvLink.href = resolvedCvUrl;

  if (portraitImg) {
    portraitImg.src = data.hero.portraitUrl || (data.hero.portrait && data.hero.portrait.src) || '';
    portraitImg.alt = (data.hero.portrait && data.hero.portrait.alt) || 'Adi Prima Raharja';
    if (!portraitImg.dataset.errorBound) {
      portraitImg.dataset.errorBound = 'true';
      portraitImg.addEventListener(
        'error',
        function () {
          portraitImg.classList.add('hidden');
          if (portraitFallback) portraitFallback.classList.remove('hidden');
        },
        { once: true }
      );
    }
  }

  const metricsEl = document.getElementById('hero-metrics');
  if (metricsEl) {
    metricsEl.innerHTML = '';
    data.hero.metrics.forEach(function (metric, idx) {
      const block = document.createElement('div');
      block.className = 'hero-metric-reveal flex flex-col';
      block.style.transitionDelay = 360 + idx * 150 + 'ms';

      const val = document.createElement('span');
      val.className =
        'text-2xl sm:text-3xl md:text-[1.75rem] lg:text-[2.15rem] font-extrabold tracking-tight tabular-nums leading-none';
      val.style.color = 'var(--text-primary)';
      val.textContent = metric.value;

      const lbl = document.createElement('span');
      lbl.className =
        'mt-2 text-[10px] lg:text-[11px] font-semibold tracking-[0.14em] uppercase whitespace-nowrap';
      lbl.style.color = 'var(--text-muted)';
      lbl.textContent = metric.label;

      block.appendChild(val);
      block.appendChild(lbl);
      metricsEl.appendChild(block);
    });
  }

  if (data.sections) {
    const projectsHeading = document.getElementById('projects-heading');
    const journeyHeading = document.getElementById('journey-heading');
    const journeySubtitle = document.getElementById('journey-subtitle');
    const capHeading = document.getElementById('journey-capabilities-heading');
    const certHeading = document.getElementById('certificates-heading');
    const certSubtitle = document.getElementById('certificates-subtitle');
    const certHint = document.getElementById('certificates-hint');
    const galleryHeading = document.getElementById('gallery-heading');
    const gallerySubtitle = document.getElementById('gallery-subtitle');
    const galleryHint = document.getElementById('gallery-hint');
    const contactHeading = document.getElementById('contact-heading');

    if (projectsHeading) projectsHeading.textContent = data.sections.projectsTitle;
    if (journeyHeading) journeyHeading.textContent = data.sections.journeyTitle;
    if (journeySubtitle) {
      journeySubtitle.textContent = resolveJourneyText(data.sections.journeySubtitle, activeLang);
    }
    if (capHeading) {
      capHeading.textContent = resolveJourneyText(data.sections.capabilitiesHeading, activeLang);
    }
    if (certHeading) certHeading.textContent = data.sections.certificatesTitle;
    if (certSubtitle) certSubtitle.textContent = data.sections.certificatesSubtitle;
    if (certHint) certHint.textContent = data.sections.certificatesHint;
    if (galleryHeading) galleryHeading.textContent = data.sections.galleryTitle;
    if (gallerySubtitle) gallerySubtitle.textContent = data.sections.gallerySubtitle;
    if (galleryHint) galleryHint.textContent = data.sections.galleryHint;
    if (contactHeading) contactHeading.textContent = data.sections.contactTitle;
  }

  const footerCopy = document.getElementById('footer-copy');
  if (footerCopy) footerCopy.textContent = data.footer.copyright;
}

export function initPortfolioSection(initialProjects, initialUi, onSelectProject) {
  const grid = document.getElementById('projects-grid');
  const filterWrap = document.getElementById('projects-filter-wrap');
  const filterBtn = document.getElementById('projects-filter-btn');
  const filterDot = document.getElementById('projects-filter-dot');
  const filterPopover = document.getElementById('projects-filter-popover');
  const filterBackdrop = document.getElementById('projects-filter-backdrop');
  const filterList = document.getElementById('projects-filter-list');
  if (!grid) return { update: function () {} };

  let activeProjects = initialProjects || [];
  let activeUi = initialUi || {};
  let activeCategoryKey = 'all';
  let filterTimer = null;
  let filterLayerTimer = null;

  function getCategoryKey(project) {
    return project.categoryKey || project.category;
  }

  function getCategories(items) {
    const seen = { all: true };
    const list = [{ key: 'all', label: activeUi.allLabel || 'All' }];
    items.forEach(function (project) {
      const key = getCategoryKey(project);
      if (key && !seen[key]) {
        seen[key] = true;
        list.push({ key: key, label: project.category });
      }
    });
    return list;
  }

  function syncFilterUI() {
    const hasFilter = activeCategoryKey !== 'all';
    const categories = getCategories(activeProjects);
    const currentCat = categories.find(function (c) {
      return c.key === activeCategoryKey;
    });
    const activeLabel = currentCat ? currentCat.label : activeUi.allLabel || 'All';

    if (filterDot) {
      filterDot.classList.toggle('opacity-100', hasFilter);
      filterDot.classList.toggle('scale-100', hasFilter);
      filterDot.classList.toggle('opacity-0', !hasFilter);
      filterDot.classList.toggle('scale-75', !hasFilter);
    }
    if (filterBtn) {
      filterBtn.setAttribute(
        'aria-label',
        hasFilter
          ? (activeUi.filterAriaActivePrefix || 'Filter projects by category (Active: ') +
              activeLabel +
              ')'
          : activeUi.filterAriaDefault || 'Filter projects by category'
      );
    }
    if (filterList) {
      filterList.querySelectorAll('.project-filter-option').forEach(function (btn) {
        const isSelected = btn.dataset.categoryKey === activeCategoryKey;
        btn.dataset.active = String(isSelected);
        btn.setAttribute('aria-checked', String(isSelected));
      });
    }
  }

  function setPopoverOpen(open) {
    if (!filterPopover || !filterBtn) return;
    filterPopover.dataset.open = String(open);
    filterPopover.setAttribute('aria-hidden', String(!open));
    filterBtn.setAttribute('aria-expanded', String(open));

    if (filterBackdrop) {
      filterBackdrop.dataset.open = String(open);
      filterBackdrop.setAttribute('aria-hidden', String(!open));
    }

    if (filterWrap) {
      if (filterLayerTimer) {
        window.clearTimeout(filterLayerTimer);
        filterLayerTimer = null;
      }
      if (open) {
        filterWrap.classList.remove('z-20');
        filterWrap.classList.add('z-40');
      } else {
        filterLayerTimer = window.setTimeout(function () {
          if (filterPopover.dataset.open !== 'true') {
            filterWrap.classList.remove('z-40');
            filterWrap.classList.add('z-20');
          }
        }, 300);
      }
    }
  }

  function getFilteredProjects() {
    return activeCategoryKey === 'all'
      ? activeProjects.slice(0, 4)
      : activeProjects.filter(function (project) {
          return getCategoryKey(project) === activeCategoryKey;
        });
  }

  function buildProjectCards(items, isFilterTransition) {
    grid.innerHTML = '';

    items.forEach(function (project, idx) {
      const revealWrap = document.createElement('div');
      revealWrap.className = isFilterTransition
        ? 'project-reveal is-filter-anim is-filtering-in flex'
        : 'project-reveal flex';
      revealWrap.style.transitionDelay = isFilterTransition ? idx * 90 + 'ms' : idx * 180 + 'ms';

      const card = document.createElement('article');
      card.className =
        'group glass-card-lite glass-card-lite-interactive w-full p-6 sm:p-7 flex flex-col justify-between cursor-pointer';

      const topBlock = document.createElement('div');

      const meta = document.createElement('div');
      meta.className = 'text-xs font-medium tracking-wide mb-3 tabular-nums';
      meta.style.color = 'var(--text-muted)';
      meta.textContent = project.year + ' • ' + project.category;

      const title = document.createElement('h3');
      title.className = 'text-lg sm:text-xl font-bold tracking-tight mb-2';
      title.style.color = 'var(--text-primary)';
      title.textContent = project.title;

      const summary = document.createElement('p');
      summary.className = 'text-sm leading-relaxed line-clamp-1 mb-6';
      summary.style.color = 'var(--text-secondary)';
      summary.textContent = project.summary;

      topBlock.appendChild(meta);
      topBlock.appendChild(title);
      topBlock.appendChild(summary);
      card.appendChild(topBlock);

      const bottomRow = document.createElement('div');
      bottomRow.className = 'pt-4 border-t flex flex-wrap items-center justify-between gap-3';
      bottomRow.style.borderColor = 'var(--border-hairline)';

      const tagsRow = document.createElement('div');
      tagsRow.className = 'flex flex-wrap items-center gap-1.5';

      project.stack.slice(0, 3).forEach(function (tech) {
        const tag = document.createElement('span');
        tag.className = 'px-2.5 py-0.5 rounded-md text-[11px] font-mono font-medium whitespace-nowrap';
        tag.style.border = '0.5px solid var(--border-hairline)';
        tag.style.color = 'var(--text-secondary)';
        tag.textContent = tech;
        tagsRow.appendChild(tag);
      });

      const actionBtn = document.createElement('button');
      actionBtn.type = 'button';
      actionBtn.className =
        'text-xs sm:text-sm font-semibold whitespace-nowrap shrink-0 cursor-pointer transition-transform duration-200 group-hover:translate-x-0.5';
      actionBtn.style.color = 'var(--accent-primary)';
      actionBtn.textContent = activeUi.viewDetail || 'View Detail →';
      actionBtn.setAttribute(
        'aria-label',
        (activeUi.viewDetailAriaPrefix || 'View detail for ') + project.title
      );

      actionBtn.addEventListener('click', function (event) {
        event.stopPropagation();
        onSelectProject(project, actionBtn);
      });

      card.addEventListener('click', function () {
        onSelectProject(project, actionBtn);
      });

      bottomRow.appendChild(tagsRow);
      bottomRow.appendChild(actionBtn);
      card.appendChild(bottomRow);
      revealWrap.appendChild(card);
      grid.appendChild(revealWrap);
    });

    if (isFilterTransition) {
      void grid.offsetHeight;
      window.requestAnimationFrame(function () {
        window.requestAnimationFrame(function () {
          grid.querySelectorAll('.project-reveal.is-filtering-in').forEach(function (el) {
            el.classList.remove('is-filtering-in');
          });
        });
      });
    }
  }

  function applyCategoryFilter(nextCategoryKey) {
    setPopoverOpen(false);
    if (nextCategoryKey === activeCategoryKey) return;
    activeCategoryKey = nextCategoryKey;
    syncFilterUI();

    const filtered = getFilteredProjects();
    if (filterTimer) window.clearTimeout(filterTimer);
    const currentCards = grid.querySelectorAll('.project-reveal');

    if (currentCards.length > 0) {
      currentCards.forEach(function (el) {
        el.classList.add('is-filtering-out');
      });
      filterTimer = window.setTimeout(function () {
        buildProjectCards(filtered, true);
      }, 155);
    } else {
      buildProjectCards(filtered, true);
    }
  }

  function renderFilterOptions() {
    if (!filterList) return;
    filterList.innerHTML = '';
    const categories = getCategories(activeProjects);
    categories.forEach(function (cat) {
      const optionBtn = document.createElement('button');
      optionBtn.type = 'button';
      optionBtn.setAttribute('role', 'menuitemradio');
      optionBtn.dataset.categoryKey = cat.key;
      optionBtn.dataset.active = String(cat.key === activeCategoryKey);
      optionBtn.setAttribute('aria-checked', String(cat.key === activeCategoryKey));
      optionBtn.className =
        'project-filter-option w-full flex items-center justify-between gap-3 px-3 py-2 rounded-xl text-xs sm:text-[13px] font-medium text-left whitespace-nowrap cursor-pointer';

      const labelSpan = document.createElement('span');
      labelSpan.textContent = cat.label;

      const countSpan = document.createElement('span');
      countSpan.className = 'text-[11px] tabular-nums opacity-70';
      countSpan.textContent =
        cat.key === 'all'
          ? String(activeProjects.slice(0, 4).length)
          : String(
              activeProjects.filter(function (p) {
                return getCategoryKey(p) === cat.key;
              }).length
            );

      optionBtn.appendChild(labelSpan);
      optionBtn.appendChild(countSpan);

      optionBtn.addEventListener('click', function () {
        applyCategoryFilter(cat.key);
      });

      filterList.appendChild(optionBtn);
    });
  }

  if (filterBtn && filterPopover) {
    filterBtn.addEventListener('click', function (event) {
      event.stopPropagation();
      const isOpen = filterPopover.dataset.open === 'true';
      setPopoverOpen(!isOpen);
    });

    if (filterBackdrop) {
      filterBackdrop.addEventListener('click', function () {
        setPopoverOpen(false);
      });
    }

    document.addEventListener('click', function (event) {
      if (
        filterPopover.dataset.open === 'true' &&
        filterWrap &&
        !filterWrap.contains(event.target)
      ) {
        setPopoverOpen(false);
      }
    });

    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape' && filterPopover.dataset.open === 'true') {
        setPopoverOpen(false);
        filterBtn.focus();
      }
    });
  }

  renderFilterOptions();
  syncFilterUI();
  buildProjectCards(getFilteredProjects(), false);

  return {
    update: function (nextProjects, nextUi) {
      activeProjects = nextProjects || [];
      activeUi = nextUi || activeUi;
      renderFilterOptions();
      syncFilterUI();
      buildProjectCards(getFilteredProjects(), false);
    },
  };
}

export function initJourneySection(initialJourney, initialUi, initialLang) {
  const timelineEl = document.getElementById('journey-timeline');
  const capEl = document.getElementById('journey-capabilities');
  let currentLang = initialLang || document.documentElement.lang || 'en';
  let activeCurveDrawer = null;

  function render(journey, journeyUi, nextLang) {
    if (nextLang === 'en' || nextLang === 'id') {
      currentLang = nextLang;
    } else if (document.documentElement.lang === 'id' || document.documentElement.lang === 'en') {
      currentLang = document.documentElement.lang;
    }

    const activeJourney = journey || { timeline: [], capabilities: [] };
    const ui = journeyUi || {
      stepPrefix: currentLang === 'id' ? 'TAHAP 0' : 'STEP 0',
    };

    if (timelineEl) {
      const alreadyVisible = timelineEl.classList.contains('is-visible');
      timelineEl.innerHTML = '';

      const svgNS = 'http://www.w3.org/2000/svg';
      const svg = document.createElementNS(svgNS, 'svg');
      svg.setAttribute(
        'class',
        'journey-svg-layer hidden md:block pointer-events-none absolute inset-0 w-full h-full overflow-visible z-0'
      );
      svg.setAttribute('aria-hidden', 'true');

      const defs = document.createElementNS(svgNS, 'defs');
      const grad = document.createElementNS(svgNS, 'linearGradient');
      grad.setAttribute('id', 'journey-path-gradient');
      grad.setAttribute('x1', '0%');
      grad.setAttribute('y1', '0%');
      grad.setAttribute('x2', '0%');
      grad.setAttribute('y2', '100%');

      const stop1 = document.createElementNS(svgNS, 'stop');
      stop1.setAttribute('offset', '0%');
      stop1.setAttribute('stop-color', 'var(--accent-primary)');
      stop1.setAttribute('stop-opacity', '0.55');

      const stop2 = document.createElementNS(svgNS, 'stop');
      stop2.setAttribute('offset', '50%');
      stop2.setAttribute('stop-color', 'var(--accent-primary)');
      stop2.setAttribute('stop-opacity', '0.25');

      const stop3 = document.createElementNS(svgNS, 'stop');
      stop3.setAttribute('offset', '100%');
      stop3.setAttribute('stop-color', 'var(--accent-primary)');
      stop3.setAttribute('stop-opacity', '0.6');

      grad.appendChild(stop1);
      grad.appendChild(stop2);
      grad.appendChild(stop3);
      defs.appendChild(grad);
      svg.appendChild(defs);

      const baseCurve = document.createElementNS(svgNS, 'path');
      baseCurve.setAttribute('fill', 'none');
      baseCurve.setAttribute('stroke', 'url(#journey-path-gradient)');
      baseCurve.setAttribute('stroke-width', '2');
      baseCurve.setAttribute('stroke-linecap', 'round');

      const dashCurve = document.createElementNS(svgNS, 'path');
      dashCurve.setAttribute('fill', 'none');
      dashCurve.setAttribute('stroke', 'var(--accent-primary)');
      dashCurve.setAttribute('stroke-opacity', '0.45');
      dashCurve.setAttribute('stroke-width', '1.25');
      dashCurve.setAttribute('stroke-dasharray', '5 7');
      dashCurve.setAttribute('stroke-linecap', 'round');

      svg.appendChild(baseCurve);
      svg.appendChild(dashCurve);
      timelineEl.appendChild(svg);

      const stepsStack = document.createElement('div');
      stepsStack.className = 'relative z-10 space-y-6 md:space-y-10';
      timelineEl.appendChild(stepsStack);

      const desktopBadges = [];

      (activeJourney.timeline || []).forEach(function (item, idx) {
        const isRight = idx % 2 === 1;
        const badgeDelay = idx * 240 + 'ms';
        const cardDelay = idx * 240 + 90 + 'ms';

        const displayPeriod = resolveJourneyText(item.period, currentLang);
        const displayOrg = resolveJourneyText(item.organization, currentLang);
        const displayRole = resolveJourneyText(item.role, currentLang);
        const displaySummary = resolveJourneyText(item.summary, currentLang);

        const stepRow = document.createElement('div');
        stepRow.className =
          'journey-step relative grid grid-cols-1 md:grid-cols-12 items-center gap-4 md:gap-0 pl-12 md:pl-0' +
          (alreadyVisible ? ' is-visible' : '');
        stepRow.dataset.side = isRight ? 'right' : 'left';

        const mobileBadge = document.createElement('span');
        mobileBadge.className = 'journey-badge md:hidden absolute left-0 top-5';
        mobileBadge.style.transitionDelay = badgeDelay;
        mobileBadge.textContent = '0' + (idx + 1);

        const cardCol = document.createElement('div');
        cardCol.className = isRight
          ? 'md:col-span-5 md:col-start-8 relative'
          : 'md:col-span-5 md:col-start-1 relative';

        const desktopBadgeAnchor = document.createElement('div');
        desktopBadgeAnchor.className =
          'hidden md:flex items-center justify-center absolute top-1/2 -translate-y-1/2 z-20 ' +
          (isRight ? '-left-11 lg:-left-12' : '-right-11 lg:-right-12');

        const desktopBadge = document.createElement('span');
        desktopBadge.className = 'journey-badge';
        desktopBadge.style.transitionDelay = badgeDelay;
        desktopBadge.textContent = '0' + (idx + 1);
        desktopBadgeAnchor.appendChild(desktopBadge);
        desktopBadges.push(desktopBadgeAnchor);

        const revealWrap = document.createElement('div');
        revealWrap.className = 'journey-card-reveal';
        revealWrap.style.transitionDelay = cardDelay;

        const card = document.createElement('article');
        card.className = 'glass-card-lite p-5 sm:p-6';

        const topMeta = document.createElement('div');
        topMeta.className = 'flex items-center justify-between gap-3 mb-2';

        const period = document.createElement('span');
        period.className = 'text-xs font-semibold tabular-nums';
        period.style.color = 'var(--accent-primary)';
        period.textContent = displayPeriod;

        const stepTag = document.createElement('span');
        stepTag.className = 'text-[11px] font-mono tabular-nums hidden md:inline';
        stepTag.style.color = 'var(--text-muted)';
        stepTag.textContent = (ui.stepPrefix || 'STEP 0') + (idx + 1);

        topMeta.appendChild(period);
        topMeta.appendChild(stepTag);

        const org = document.createElement('h3');
        org.className = 'text-base sm:text-lg font-bold tracking-tight';
        org.style.color = 'var(--text-primary)';
        org.textContent = displayOrg;

        const role = document.createElement('p');
        role.className = 'text-xs sm:text-sm font-medium italic mt-0.5 mb-2.5';
        role.style.color = 'var(--text-secondary)';
        role.textContent = displayRole;

        const summary = document.createElement('p');
        summary.className = 'text-sm leading-relaxed';
        summary.style.color = 'var(--text-secondary)';
        summary.textContent = displaySummary;

        card.appendChild(topMeta);
        card.appendChild(org);
        card.appendChild(role);
        card.appendChild(summary);

        revealWrap.appendChild(card);
        cardCol.appendChild(desktopBadgeAnchor);
        cardCol.appendChild(revealWrap);
        stepRow.appendChild(mobileBadge);
        stepRow.appendChild(cardCol);
        stepsStack.appendChild(stepRow);
      });

      activeCurveDrawer = function drawWindingCurve() {
        if (window.innerWidth < 768) {
          baseCurve.setAttribute('d', '');
          dashCurve.setAttribute('d', '');
          return;
        }

        const trackRect = timelineEl.getBoundingClientRect();
        if (trackRect.width === 0) return;

        const points = desktopBadges
          .map(function (badge) {
            const r = badge.getBoundingClientRect();
            return {
              x: r.left - trackRect.left + r.width / 2,
              y: r.top - trackRect.top + r.height / 2,
            };
          })
          .filter(function (pt) {
            return pt.x > 0 && pt.y > 0;
          });

        if (points.length < 2) return;

        let d = 'M ' + points[0].x.toFixed(1) + ' ' + points[0].y.toFixed(1);
        for (let i = 0; i < points.length - 1; i++) {
          const p1 = points[i];
          const p2 = points[i + 1];
          const midY = ((p1.y + p2.y) / 2).toFixed(1);
          d +=
            ' C ' +
            p1.x.toFixed(1) +
            ' ' +
            midY +
            ', ' +
            p2.x.toFixed(1) +
            ' ' +
            midY +
            ', ' +
            p2.x.toFixed(1) +
            ' ' +
            p2.y.toFixed(1);
        }

        baseCurve.setAttribute('d', d);
        dashCurve.setAttribute('d', d);
      };

      window.requestAnimationFrame(activeCurveDrawer);
      if (document.fonts && document.fonts.ready) {
        document.fonts.ready.then(function () {
          if (activeCurveDrawer) activeCurveDrawer();
        });
      }
    }

    if (capEl) {
      capEl.innerHTML = '';
      (activeJourney.capabilities || []).forEach(function (group, idx) {
        const revealWrap = document.createElement('div');
        revealWrap.className = 'capability-reveal shrink-0 w-[270px] sm:w-[300px] md:w-[320px] flex';
        revealWrap.style.transitionDelay = idx * 160 + 'ms';

        const card = document.createElement('div');
        card.className = 'glass-card-lite w-full p-5 sm:p-6';

        const heading = document.createElement('h4');
        heading.className = 'text-sm font-bold tracking-tight mb-3';
        heading.style.color = 'var(--text-primary)';
        heading.textContent = resolveJourneyText(group.group, currentLang);

        const list = document.createElement('ul');
        list.className = 'space-y-1.5 text-xs sm:text-sm';
        list.style.color = 'var(--text-secondary)';

        (group.items || []).forEach(function (skill) {
          const li = document.createElement('li');
          li.className = 'flex items-baseline gap-2';
          const mark = document.createElement('span');
          mark.setAttribute('aria-hidden', 'true');
          mark.style.color = 'var(--accent-primary)';
          mark.textContent = '·';
          const label = document.createElement('span');
          label.textContent = resolveJourneyText(skill, currentLang);
          li.appendChild(mark);
          li.appendChild(label);
          list.appendChild(li);
        });

        card.appendChild(heading);
        card.appendChild(list);
        revealWrap.appendChild(card);
        capEl.appendChild(revealWrap);
      });
      bindSliderArrows(capEl, null, null);
    }
  }

  window.addEventListener('resize', function () {
    window.requestAnimationFrame(function () {
      if (activeCurveDrawer) activeCurveDrawer();
    });
  });

  render(initialJourney, initialUi, currentLang);

  return {
    update: render,
  };
}

function bindSliderArrows(trackEl, prevBtn, nextBtn) {
  if (!trackEl) return;

  function getStepWidth() {
    const firstSlide = trackEl.firstElementChild;
    if (!firstSlide) return 340;
    const gap = parseFloat(window.getComputedStyle(trackEl).gap) || 20;
    return firstSlide.getBoundingClientRect().width + gap;
  }

  if (prevBtn && !prevBtn.dataset.sliderBound) {
    prevBtn.dataset.sliderBound = 'true';
    prevBtn.addEventListener('click', function () {
      trackEl.scrollBy({ left: -getStepWidth(), behavior: 'smooth' });
    });
  }

  if (nextBtn && !nextBtn.dataset.sliderBound) {
    nextBtn.dataset.sliderBound = 'true';
    nextBtn.addEventListener('click', function () {
      trackEl.scrollBy({ left: getStepWidth(), behavior: 'smooth' });
    });
  }

  if (!trackEl.dataset.dragBound) {
    trackEl.dataset.dragBound = 'true';
    let isDragging = false;
    let hasDragged = false;
    let startX = 0;
    let startScrollLeft = 0;

    trackEl.addEventListener('pointerdown', function (event) {
      if (event.pointerType === 'mouse' && event.button !== 0) return;
      if (event.pointerType === 'touch') return;

      isDragging = true;
      hasDragged = false;
      startX = event.clientX;
      startScrollLeft = trackEl.scrollLeft;
      trackEl.style.scrollBehavior = 'auto';
      trackEl.style.scrollSnapType = 'none';
    });

    window.addEventListener('pointermove', function (event) {
      if (!isDragging) return;
      const dx = event.clientX - startX;
      if (Math.abs(dx) > 5) {
        hasDragged = true;
      }
      if (hasDragged) {
        trackEl.scrollLeft = startScrollLeft - dx;
      }
    });

    function endDrag() {
      if (!isDragging) return;
      isDragging = false;
      trackEl.style.scrollBehavior = 'smooth';
      trackEl.style.scrollSnapType = '';

      if (hasDragged) {
        const preventClickOnce = function (clickEvent) {
          clickEvent.preventDefault();
          clickEvent.stopPropagation();
        };
        trackEl.addEventListener('click', preventClickOnce, { capture: true, once: true });
        window.setTimeout(function () {
          trackEl.removeEventListener('click', preventClickOnce, { capture: true });
        }, 40);
      }
    }

    window.addEventListener('pointerup', endDrag);
    window.addEventListener('pointercancel', endDrag);
  }
}

const GALLERY_TEXT_MAP = {
  'dokumentasi wisuda': {
    en: 'Graduation Documentation',
    id: 'Dokumentasi Wisuda',
  },
  'graduation documentation': {
    en: 'Graduation Documentation',
    id: 'Dokumentasi Wisuda',
  },
  'studi prisma refraksi': {
    en: 'Refraction Prism Study',
    id: 'Studi Prisma Refraksi',
  },
  'refraction prism study': {
    en: 'Refraction Prism Study',
    id: 'Studi Prisma Refraksi',
  },
  'aspal fajar — lari pagi': {
    en: 'Dawn Asphalt — Morning Run',
    id: 'Aspal Fajar — Lari Pagi',
  },
  'dawn asphalt — morning run': {
    en: 'Dawn Asphalt — Morning Run',
    id: 'Aspal Fajar — Lari Pagi',
  },
  'meja rekayasa harian': {
    en: 'Daily Engineering Desk',
    id: 'Meja Rekayasa Harian',
  },
  'daily engineering desk': {
    en: 'Daily Engineering Desk',
    id: 'Meja Rekayasa Harian',
  },
  'simetri peron saat senja': {
    en: 'Platform Symmetry at Dusk',
    id: 'Simetri Peron Saat Senja',
  },
  'platform symmetry at dusk': {
    en: 'Platform Symmetry at Dusk',
    id: 'Simetri Peron Saat Senja',
  },
  'edge node & switch ringkas': {
    en: 'Compact Edge Node & Switch',
    id: 'Edge Node & Switch Ringkas',
  },
  'compact edge node & switch': {
    en: 'Compact Edge Node & Switch',
    id: 'Edge Node & Switch Ringkas',
  },
  'buku sketsa grid 6-kolom': {
    en: '6-Column Grid Sketchbook',
    id: 'Buku Sketsa Grid 6-Kolom',
  },
  '6-column grid sketchbook': {
    en: '6-Column Grid Sketchbook',
    id: 'Buku Sketsa Grid 6-Kolom',
  },
};

function resolveGalleryText(rawText, lang) {
  const cleaned = String(rawText || '').trim();
  if (!cleaned) return '';
  const mapped = GALLERY_TEXT_MAP[cleaned.toLowerCase()];
  if (mapped) {
    return lang === 'id' ? mapped.id : mapped.en;
  }
  return cleaned;
}

export function initGallerySection(initialItems, initialUi, onSelectFrame, initialLang) {
  const grid = document.getElementById('gallery-grid');
  const prevBtn = document.getElementById('gallery-prev-btn');
  const nextBtn = document.getElementById('gallery-next-btn');
  if (!grid) return { update: function () {} };

  let currentItems = initialItems || [];
  let currentUi = initialUi || { frameAriaPrefix: 'View gallery frame: ' };
  let currentLang = initialLang || document.documentElement.lang || 'en';

  function render(galleryItems, galleryUi, nextLang) {
    if (Array.isArray(galleryItems)) {
      currentItems = galleryItems;
    }
    if (galleryUi) {
      currentUi = galleryUi;
    }
    if (nextLang === 'en' || nextLang === 'id') {
      currentLang = nextLang;
    }

    const ui = currentUi || { frameAriaPrefix: 'View gallery frame: ' };
    grid.innerHTML = '';

    (currentItems || []).forEach(function (item, idx) {
      const displayTitle = resolveGalleryText(item.title, currentLang);
      const displayCategory = resolveGalleryText(item.category, currentLang);
      const displayCaption = resolveGalleryText(item.caption, currentLang);
      const localizedItem = {
        ...item,
        title: displayTitle,
        category: displayCategory,
        caption: displayCaption,
      };

      const revealWrap = document.createElement('div');
      revealWrap.className =
        'gallery-reveal shrink-0 snap-start w-[78%] sm:w-[320px] md:w-[350px] lg:w-[370px]';
      revealWrap.style.transitionDelay = idx * 150 + 'ms';

      const card = document.createElement('figure');
      card.className =
        'group glass-card-lite glass-card-lite-interactive p-2.5 sm:p-3 cursor-pointer h-full';
      card.tabIndex = 0;
      card.setAttribute('role', 'button');
      card.setAttribute('aria-label', (ui.frameAriaPrefix || 'View gallery frame: ') + displayTitle);

      const mediaBox = document.createElement('div');
      mediaBox.className = 'relative w-full aspect-[4/3] rounded-[0.875rem] overflow-hidden';
      mediaBox.style.background = 'var(--bg-surface)';

      const fallback = document.createElement('div');
      fallback.className =
        'hidden absolute inset-0 flex flex-col items-center justify-center p-4 text-center';
      fallback.style.color = 'var(--text-muted)';
      fallback.textContent = displayTitle;

      const resolvedSrc = item.imageUrl || item.image_url || item.src || '';

      if (resolvedSrc) {
        const img = document.createElement('img');
        img.src = resolvedSrc;
        img.alt = displayTitle + (displayCategory ? ' — ' + displayCategory : '');
        img.loading = 'lazy';
        img.decoding = 'async';
        img.setAttribute('referrerpolicy', 'no-referrer');
        img.className =
          'w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.03]';
        img.addEventListener(
          'error',
          function () {
            img.classList.add('hidden');
            fallback.classList.remove('hidden');
          },
          { once: true }
        );
        mediaBox.appendChild(img);
      } else {
        fallback.classList.remove('hidden');
      }

      mediaBox.appendChild(fallback);

      const captionBar = document.createElement('figcaption');
      captionBar.className = 'pt-2.5 px-1 flex items-baseline justify-between gap-2';

      const title = document.createElement('span');
      title.className = 'text-xs sm:text-[13px] font-semibold truncate';
      title.style.color = 'var(--text-primary)';
      title.textContent = displayTitle;

      captionBar.appendChild(title);

      if (displayCategory) {
        const cat = document.createElement('span');
        cat.className = 'text-[11px] shrink-0 hidden sm:inline';
        cat.style.color = 'var(--text-muted)';
        cat.textContent = displayCategory;
        captionBar.appendChild(cat);
      }

      card.appendChild(mediaBox);
      card.appendChild(captionBar);

      card.addEventListener('click', function () {
        onSelectFrame(localizedItem, card);
      });
      card.addEventListener('keydown', function (event) {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault();
          onSelectFrame(localizedItem, card);
        }
      });

      revealWrap.appendChild(card);
      grid.appendChild(revealWrap);
    });

    bindSliderArrows(grid, prevBtn, nextBtn);
  }

  render(currentItems, currentUi, currentLang);
  return {
    update: function (nextItems, nextUi, nextLang) {
      render(nextItems, nextUi, nextLang);
    },
  };
}

export function initContactSection(initialContact) {
  const calloutEl = document.getElementById('contact-callout');
  const emailDisplayEl = document.getElementById('contact-email-display');
  const emailLinkEl = document.getElementById('contact-email-link');
  const emailLabelEl = document.getElementById('contact-email-label');
  const whatsappLinkEl = document.getElementById('contact-whatsapp-link');
  const whatsappLabelEl = document.getElementById('contact-whatsapp-label');
  const whatsappNumberEl = document.getElementById('contact-whatsapp-number');
  const cvLinkEl = document.getElementById('contact-cv-link');
  const cvLabelEl = document.getElementById('contact-cv-label');
  const heroCvLinkEl = document.getElementById('hero-cv-link');
  const heroCvLabelEl = document.getElementById('hero-cv-label');
  const copyBtn = document.getElementById('contact-copy-btn');
  const copyLabelEl = document.getElementById('contact-copy-label');
  const copyToast = document.getElementById('contact-copy-toast');
  const socialContainer = document.getElementById('contact-social-links');

  let activeEmail = initialContact.email;
  let toastTimer = null;

  function render(contact) {
    activeEmail = contact.email;
    if (calloutEl) calloutEl.textContent = contact.callout;
    if (emailDisplayEl) emailDisplayEl.textContent = contact.email;
    if (emailLinkEl) emailLinkEl.href = 'mailto:' + contact.email;
    if (emailLabelEl && contact.sendEmailLabel) emailLabelEl.textContent = contact.sendEmailLabel;
    if (copyLabelEl && contact.copyEmailLabel) copyLabelEl.textContent = contact.copyEmailLabel;
    if (copyToast && contact.copiedToast) copyToast.textContent = contact.copiedToast;
    if (cvLinkEl && contact.cvUrl) cvLinkEl.href = contact.cvUrl;
    if (cvLabelEl && contact.cvLabel) cvLabelEl.textContent = contact.cvLabel;
    if (heroCvLinkEl && contact.cvUrl) heroCvLinkEl.href = contact.cvUrl;
    if (heroCvLabelEl && contact.cvLabel) heroCvLabelEl.textContent = contact.cvLabel;

    if (contact.whatsapp && whatsappLinkEl) {
      whatsappLinkEl.href = contact.whatsapp.href;
      whatsappLinkEl.setAttribute(
        'aria-label',
        contact.whatsapp.label + ' (' + contact.whatsapp.display + ')'
      );
      if (whatsappLabelEl) whatsappLabelEl.textContent = contact.whatsapp.label;
      if (whatsappNumberEl) whatsappNumberEl.textContent = contact.whatsapp.display;
    }

    if (socialContainer) {
      socialContainer.innerHTML = '';
      contact.links.forEach(function (item, idx) {
        const pillWrap = document.createElement('span');
        pillWrap.className = 'contact-pill-reveal inline-flex';
        pillWrap.style.transitionDelay = 800 + idx * 140 + 'ms';

        const link = document.createElement('a');
        link.href = item.href;
        link.target = '_blank';
        link.rel = 'noopener noreferrer';
        link.className =
          'liquid-glass-pill inline-flex items-center gap-1.5 px-4 py-2.5 text-xs sm:text-sm font-semibold whitespace-nowrap shrink-0';
        link.style.color = 'var(--text-primary)';

        const lbl = document.createElement('span');
        lbl.textContent = item.label;

        const arrow = document.createElement('span');
        arrow.setAttribute('aria-hidden', 'true');
        arrow.style.color = 'var(--text-muted)';
        arrow.textContent = '↗';

        link.appendChild(lbl);
        link.appendChild(arrow);
        pillWrap.appendChild(link);
        socialContainer.appendChild(pillWrap);
      });
    }
  }

  function showCopiedToast() {
    if (!copyToast) return;
    copyToast.classList.remove('opacity-0', 'translate-y-1');
    copyToast.classList.add('opacity-100', 'translate-y-0');
    if (toastTimer) window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(function () {
      copyToast.classList.remove('opacity-100', 'translate-y-0');
      copyToast.classList.add('opacity-0', 'translate-y-1');
    }, 1800);
  }

  function fallbackCopy(text) {
    const input = document.createElement('textarea');
    input.value = text;
    input.setAttribute('readonly', '');
    input.style.position = 'fixed';
    input.style.opacity = '0';
    document.body.appendChild(input);
    input.select();
    try {
      document.execCommand('copy');
    } catch (e) {}
    document.body.removeChild(input);
  }

  if (copyBtn) {
    copyBtn.addEventListener('click', function () {
      if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
        navigator.clipboard
          .writeText(activeEmail)
          .then(showCopiedToast)
          .catch(function () {
            fallbackCopy(activeEmail);
            showCopiedToast();
          });
      } else {
        fallbackCopy(activeEmail);
        showCopiedToast();
      }
    });
  }

  render(initialContact);
  return { update: render };
}

const CERT_TEXT_MAP = {
  'sertifikat magang kemhan': {
    en: 'Ministry of Defense Internship Certificate',
    id: 'Sertifikat MAGANG KEMHAN',
  },
  'sertifikat database administrator': {
    en: 'Database Administrator Certificate',
    id: 'Sertifikat Database Administrator',
  },
  'sertifikat administrator basis data': {
    en: 'Database Administrator Certificate',
    id: 'Sertifikat Administrator Basis Data',
  },
  'sertifikat junior web programmer': {
    en: 'Junior Web Programmer Certificate',
    id: 'Sertifikat Junior Web Programmer',
  },
  'sertifikat tenaga operator komputer': {
    en: 'Computer Operator Certificate',
    id: 'Sertifikat Tenaga Operator Komputer',
  },
  'sertifikat toeic': {
    en: 'TOEIC English Proficiency Certificate',
    id: 'Sertifikat TOEIC',
  },
};

function resolveDriveCertificateDescription(cert, lang) {
  const rawText = (cert.description || cert.title || '').trim();
  if (!rawText) return '';
  const normalized = rawText.toLowerCase();
  const mapped = CERT_TEXT_MAP[normalized];
  if (mapped) {
    return lang === 'id' ? mapped.id : mapped.en;
  }
  return rawText;
}

export function initCertificatesSection(initialCertificates, initialUi, initialLang) {
  const grid = document.getElementById('certificates-grid');
  const prevBtn = document.getElementById('certificates-prev-btn');
  const nextBtn = document.getElementById('certificates-next-btn');
  if (!grid) return { update: function () {} };

  let currentCertificates = initialCertificates || [];
  let currentLang = initialLang || document.documentElement.lang || 'en';

  function render(certificates, _ui, nextLang) {
    if (Array.isArray(certificates)) {
      currentCertificates = certificates;
    }
    if (nextLang === 'en' || nextLang === 'id') {
      currentLang = nextLang;
    }

    grid.innerHTML = '';

    (currentCertificates || []).forEach(function (cert, idx) {
      const displayTitle = cert.driveUrl
        ? resolveDriveCertificateDescription(cert, currentLang)
        : cert.description || cert.title || 'Certificate';

      const revealWrap = document.createElement('div');
      revealWrap.className =
        'certificate-reveal shrink-0 snap-start w-[78%] sm:w-[320px] md:w-[350px] lg:w-[370px] flex';
      revealWrap.style.transitionDelay = idx * 150 + 'ms';

      const card = document.createElement(cert.driveUrl ? 'a' : 'article');
      card.className =
        'group glass-card-lite glass-card-lite-interactive w-full p-2.5 sm:p-3 flex flex-col h-full' +
        (cert.driveUrl ? ' cursor-pointer' : '');

      if (cert.driveUrl) {
        card.href = cert.driveUrl;
        card.target = '_blank';
        card.rel = 'noopener noreferrer';
        card.setAttribute('aria-label', 'Open certificate: ' + displayTitle);
      }

      const mediaBox = document.createElement('div');
      mediaBox.className = 'cert-media-box relative w-full aspect-[4/3]';

      const fallback = document.createElement('div');
      fallback.className =
        'hidden absolute inset-0 flex flex-col items-center justify-center p-4 text-center';
      fallback.style.color = 'var(--text-muted)';
      fallback.textContent = displayTitle;

      const resolvedSrc = cert.imageUrl || cert.image_url || cert.src || '';

      if (resolvedSrc) {
        const img = document.createElement('img');
        img.src = resolvedSrc;
        img.alt = displayTitle;
        img.loading = 'lazy';
        img.decoding = 'async';
        img.setAttribute('referrerpolicy', 'no-referrer');
        img.className = 'cert-media-img';
        img.addEventListener(
          'error',
          function () {
            img.classList.add('hidden');
            fallback.classList.remove('hidden');
          },
          { once: true }
        );
        mediaBox.appendChild(img);
      } else {
        fallback.classList.remove('hidden');
      }

      mediaBox.appendChild(fallback);

      const captionBar = document.createElement('div');
      captionBar.className = 'pt-2.5 px-1 flex items-baseline justify-between gap-2';

      const title = document.createElement('span');
      title.className = 'text-xs sm:text-[13px] font-semibold truncate';
      title.style.color = 'var(--text-primary)';
      title.textContent = displayTitle;

      captionBar.appendChild(title);

      if (cert.driveUrl) {
        const badge = document.createElement('span');
        badge.className = 'text-[11px] shrink-0 hidden sm:inline';
        badge.style.color = 'var(--accent-primary)';
        badge.textContent = 'Drive ↗';
        captionBar.appendChild(badge);
      }

      card.appendChild(mediaBox);
      card.appendChild(captionBar);

      revealWrap.appendChild(card);
      grid.appendChild(revealWrap);
    });

    bindSliderArrows(grid, prevBtn, nextBtn);
  }

  render(currentCertificates, initialUi, currentLang);
  return {
    update: function (nextCertificates, nextUi, nextLang) {
      render(nextCertificates, nextUi, nextLang);
    },
  };
}