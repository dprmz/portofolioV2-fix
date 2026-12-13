/**
 * Create a clean aspect-video preview image for the Project Detail Modal.
 */
function buildProjectPreview(project) {
  const img = document.createElement('img');
  img.src = project.thumbnail;
  img.alt = project.title + ' preview';
  img.loading = 'lazy';
  img.decoding = 'async';
  img.setAttribute('referrerpolicy', 'no-referrer');
  img.className = 'w-full h-full object-cover';

  const fallback = document.createElement('div');
  fallback.className =
    'hidden absolute inset-0 flex flex-col items-center justify-center p-6 text-center select-none';
  fallback.style.color = 'var(--text-muted)';
  fallback.textContent = project.title;

  img.addEventListener(
    'error',
    function () {
      img.classList.add('hidden');
      fallback.classList.remove('hidden');
    },
    { once: true }
  );

  const frag = document.createDocumentFragment();
  frag.appendChild(fallback);
  frag.appendChild(img);
  return frag;
}

/**
 * Glass Preview Media Helper for Certificates (with Credential Seal Fallback)
 */
export function buildCertificateMedia(cert, ui, isModal) {
  const frag = document.createDocumentFragment();

  const fallback = document.createElement('div');
  fallback.className =
    'hidden absolute inset-0 flex flex-col items-center justify-center p-5 text-center select-none';
  fallback.style.background =
    'radial-gradient(circle at 50% 25%, var(--accent-soft), transparent 75%), var(--bg-surface)';

  const sealRing = document.createElement('div');
  sealRing.className =
    (isModal ? 'w-14 h-14' : 'w-11 h-11') +
    ' rounded-full flex items-center justify-center mb-3 border';
  sealRing.style.borderColor = 'var(--border-hairline)';
  sealRing.style.background = 'var(--accent-soft)';
  sealRing.style.color = 'var(--accent-primary)';
  sealRing.innerHTML =
    '<svg class="' +
    (isModal ? 'w-6 h-6' : 'w-5 h-5') +
    '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
    '<circle cx="12" cy="8" r="6"></circle>' +
    '<path d="M15.477 12.89 17 22l-5-3-5 3 1.523-9.11"></path>' +
    '</svg>';

  const tag = document.createElement('span');
  tag.className = 'text-[10px] font-bold tracking-[0.14em] uppercase mb-1';
  tag.style.color = 'var(--accent-primary)';
  tag.textContent = (ui && ui.fallbackTag) || 'VERIFIED CREDENTIAL';

  const issuerLine = document.createElement('span');
  issuerLine.className =
    (isModal ? 'text-sm' : 'text-xs') + ' font-semibold max-w-[85%] truncate';
  issuerLine.style.color = 'var(--text-primary)';
  issuerLine.textContent = cert.issuer;

  const idLine = document.createElement('span');
  idLine.className = 'mt-1 text-[11px] font-mono tabular-nums';
  idLine.style.color = 'var(--text-muted)';
  idLine.textContent = cert.credentialId;

  fallback.appendChild(sealRing);
  fallback.appendChild(tag);
  fallback.appendChild(issuerLine);
  fallback.appendChild(idLine);

  const img = document.createElement('img');
  img.src = cert.imageUrl;
  img.alt = cert.title + ' — ' + cert.issuer;
  img.loading = isModal ? 'eager' : 'lazy';
  img.decoding = 'async';
  img.setAttribute('referrerpolicy', 'no-referrer');
  img.className = isModal
    ? 'w-full h-full object-cover'
    : 'w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.02]';

  img.addEventListener(
    'error',
    function () {
      img.classList.add('hidden');
      fallback.classList.remove('hidden');
    },
    { once: true }
  );

  frag.appendChild(fallback);
  frag.appendChild(img);
  return frag;
}

/**
 * Minimalist High-Contrast Project Detail Modal Controller
 */
export function initProjectModal(initialUi) {
  const backdrop = document.getElementById('project-modal-backdrop');
  const closeBtn = document.getElementById('project-modal-close');
  const metaEl = document.getElementById('project-modal-meta');
  const titleEl = document.getElementById('project-modal-title');
  const mediaEl = document.getElementById('project-modal-media');
  const descEl = document.getElementById('project-modal-description');
  const stackEl = document.getElementById('project-modal-stack');
  const demoLink = document.getElementById('project-modal-demo');
  const demoLabel = document.getElementById('project-modal-demo-label');
  const sourceLink = document.getElementById('project-modal-source');
  const sourceLabel = document.getElementById('project-modal-source-label');
  const feedbackEl = document.getElementById('project-modal-feedback');

  let lastTriggerEl = null;
  let currentUi = initialUi || {};

  function syncModalLabels() {
    if (demoLabel) demoLabel.textContent = currentUi.liveDemo || 'Live Demo ↗';
    if (sourceLabel) sourceLabel.textContent = currentUi.sourceCode || 'Source Code';
  }
  syncModalLabels();

  function closeProjectModal() {
    if (!backdrop) return;
    backdrop.dataset.open = 'false';
    backdrop.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
    if (lastTriggerEl && typeof lastTriggerEl.focus === 'function') {
      lastTriggerEl.focus();
    }
  }

  function openProjectModal(project, sourceEl) {
    if (!backdrop) return;
    lastTriggerEl = sourceEl || null;
    syncModalLabels();

    if (metaEl) {
      metaEl.textContent =
        project.category + ' • ' + project.year + (project.role ? ' • ' + project.role : '');
    }
    if (titleEl) titleEl.textContent = project.title;
    if (descEl) descEl.textContent = project.overview || project.summary;

    if (mediaEl) {
      mediaEl.innerHTML = '';
      mediaEl.appendChild(buildProjectPreview(project));
    }

    if (stackEl) {
      stackEl.innerHTML = '';
      project.stack.slice(0, 3).forEach(function (tech) {
        const tag = document.createElement('span');
        tag.className = 'px-3 py-1 rounded-full text-xs font-medium border whitespace-nowrap';
        tag.style.borderColor = 'var(--border-hairline)';
        tag.style.color = 'var(--text-secondary)';
        tag.textContent = tech;
        stackEl.appendChild(tag);
      });
    }

    if (feedbackEl) {
      feedbackEl.classList.add('hidden');
      feedbackEl.textContent = '';
    }

    if (demoLink) {
      demoLink.dataset.hasDemo = project.demoUrl ? 'true' : 'false';
      demoLink.href = project.demoUrl || '#projects';
      if (project.demoUrl && project.demoUrl.startsWith('#')) {
        demoLink.removeAttribute('target');
        demoLink.removeAttribute('rel');
      } else if (project.demoUrl) {
        demoLink.setAttribute('target', '_blank');
        demoLink.setAttribute('rel', 'noopener noreferrer');
      }
    }

    if (sourceLink) {
      sourceLink.href = project.sourceUrl || 'https://github.com/memarsx';
    }

    backdrop.dataset.open = 'true';
    backdrop.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';

    window.setTimeout(function () {
      if (closeBtn) closeBtn.focus();
    }, 80);
  }

  if (demoLink && feedbackEl) {
    demoLink.addEventListener('click', function (event) {
      if (demoLink.dataset.hasDemo !== 'true') {
        event.preventDefault();
        feedbackEl.textContent =
          currentUi.demoUnavailable ||
          'Interactive live sandbox URL will link here once the Rust API deployment is connected.';
        feedbackEl.classList.remove('hidden');
      } else if (demoLink.getAttribute('href') && demoLink.getAttribute('href').startsWith('#')) {
        closeProjectModal();
      }
    });
  }

  if (closeBtn) closeBtn.addEventListener('click', closeProjectModal);

  if (backdrop) {
    backdrop.addEventListener('click', function (event) {
      if (event.target === backdrop) {
        closeProjectModal();
      }
    });
  }

  document.addEventListener('keydown', function (event) {
    if (event.key === 'Escape' && backdrop && backdrop.dataset.open === 'true') {
      closeProjectModal();
    }
  });

  return {
    openProjectModal: openProjectModal,
    updateUi: function (nextUi) {
      currentUi = nextUi || currentUi;
      syncModalLabels();
    },
  };
}

/**
 * Gallery Lightbox & Note Reader Modal Controller
 */
export function initReaderModal() {
  const backdrop = document.getElementById('reader-modal-backdrop');
  const closeBtn = document.getElementById('reader-modal-close');
  const metaEl = document.getElementById('reader-modal-meta');
  const titleEl = document.getElementById('reader-modal-title');
  const bodyEl = document.getElementById('reader-modal-body');

  let lastTriggerEl = null;

  function closeReaderModal() {
    if (!backdrop) return;
    backdrop.dataset.open = 'false';
    backdrop.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
    if (lastTriggerEl && typeof lastTriggerEl.focus === 'function') {
      lastTriggerEl.focus();
    }
  }

  function openGalleryLightbox(frame, sourceEl) {
    if (!backdrop || !bodyEl) return;
    lastTriggerEl = sourceEl || null;

    const metaParts = [frame.category, frame.year].filter(Boolean);
    if (metaEl) {
      if (metaParts.length > 0) {
        metaEl.textContent = metaParts.join(' · ');
        metaEl.classList.remove('hidden');
      } else {
        metaEl.textContent = '';
        metaEl.classList.add('hidden');
      }
    }

    if (titleEl) titleEl.textContent = frame.title || '';

    bodyEl.innerHTML = '';

    const resolvedSrc = frame.imageUrl || frame.image_url || frame.src || '';

    if (resolvedSrc) {
      const imgWrap = document.createElement('div');
      imgWrap.className = 'relative w-full aspect-[4/3] rounded-2xl overflow-hidden border';
      imgWrap.style.borderColor = 'var(--border-hairline)';
      imgWrap.style.background = 'var(--bg-surface)';

      const img = document.createElement('img');
      img.src = resolvedSrc;
      img.alt = frame.title || 'Gallery photo';
      img.setAttribute('referrerpolicy', 'no-referrer');
      img.className = 'w-full h-full object-cover';
      imgWrap.appendChild(img);
      bodyEl.appendChild(imgWrap);
    }

    if (frame.caption) {
      const caption = document.createElement('p');
      caption.className = 'text-sm leading-relaxed';
      caption.style.color = 'var(--text-secondary)';
      caption.textContent = frame.caption;
      bodyEl.appendChild(caption);
    }

    backdrop.dataset.open = 'true';
    backdrop.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    window.setTimeout(function () {
      if (closeBtn) closeBtn.focus();
    }, 80);
  }

  if (closeBtn) closeBtn.addEventListener('click', closeReaderModal);

  if (backdrop) {
    backdrop.addEventListener('click', function (event) {
      if (event.target === backdrop) {
        closeReaderModal();
      }
    });
  }

  document.addEventListener('keydown', function (event) {
    if (event.key === 'Escape' && backdrop && backdrop.dataset.open === 'true') {
      closeReaderModal();
    }
  });

  return {
    openGalleryLightbox: openGalleryLightbox,
  };
}

/**
 * Certificates: Liquid Glass Lightbox & Credential Detail Modal
 */
export function initCertificateModal(initialUi) {
  const backdrop = document.getElementById('certificate-modal-backdrop');
  const closeBtn = document.getElementById('certificate-modal-close');
  const metaEl = document.getElementById('certificate-modal-meta');
  const titleEl = document.getElementById('certificate-modal-title');
  const mediaEl = document.getElementById('certificate-modal-media');
  const issuerLabelEl = document.getElementById('certificate-modal-issuer-label');
  const issuerEl = document.getElementById('certificate-modal-issuer');
  const dateLabelEl = document.getElementById('certificate-modal-date-label');
  const dateEl = document.getElementById('certificate-modal-date');
  const idLabelEl = document.getElementById('certificate-modal-id-label');
  const idEl = document.getElementById('certificate-modal-id');
  const summaryEl = document.getElementById('certificate-modal-summary');
  const categoryEl = document.getElementById('certificate-modal-category');
  const verifyLink = document.getElementById('certificate-modal-verify');
  const verifyLabel = document.getElementById('certificate-modal-verify-label');

  let lastTriggerEl = null;
  let currentUi = initialUi || {};

  function syncLabels() {
    if (issuerLabelEl) issuerLabelEl.textContent = currentUi.issuerLabel || 'Issuer';
    if (dateLabelEl) dateLabelEl.textContent = currentUi.dateLabel || 'Issued';
    if (idLabelEl) idLabelEl.textContent = currentUi.credentialLabel || 'Credential ID';
    if (verifyLabel) verifyLabel.textContent = currentUi.verifyLabel || 'Verify Credential ↗';
  }
  syncLabels();

  function closeModal() {
    if (!backdrop) return;
    backdrop.dataset.open = 'false';
    backdrop.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
    if (lastTriggerEl && typeof lastTriggerEl.focus === 'function') {
      lastTriggerEl.focus();
    }
  }

  function openCertificateModal(cert, sourceEl) {
    if (!backdrop) return;
    lastTriggerEl = sourceEl || null;
    syncLabels();

    if (metaEl) metaEl.textContent = cert.issuer + ' · ' + cert.date;
    if (titleEl) titleEl.textContent = cert.title;
    if (issuerEl) issuerEl.textContent = cert.issuer;
    if (dateEl) dateEl.textContent = cert.date;
    if (idEl) idEl.textContent = cert.credentialId;
    if (summaryEl) summaryEl.textContent = cert.summary;
    if (categoryEl) categoryEl.textContent = cert.category;

    if (mediaEl) {
      mediaEl.innerHTML = '';
      mediaEl.appendChild(buildCertificateMedia(cert, currentUi, true));
    }

    if (verifyLink) {
      if (cert.verifyUrl) {
        verifyLink.href = cert.verifyUrl;
        verifyLink.classList.remove('hidden');
      } else {
        verifyLink.href = '#';
        verifyLink.classList.add('hidden');
      }
    }

    backdrop.dataset.open = 'true';
    backdrop.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';

    window.setTimeout(function () {
      if (closeBtn) closeBtn.focus();
    }, 80);
  }

  if (closeBtn) closeBtn.addEventListener('click', closeModal);

  if (backdrop) {
    backdrop.addEventListener('click', function (event) {
      if (event.target === backdrop) {
        closeModal();
      }
    });
  }

  document.addEventListener('keydown', function (event) {
    if (event.key === 'Escape' && backdrop && backdrop.dataset.open === 'true') {
      closeModal();
    }
  });

  return {
    openCertificateModal: openCertificateModal,
    updateUi: function (nextUi) {
      currentUi = nextUi || currentUi;
      syncLabels();
    },
  };
}