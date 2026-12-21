import { supabase } from '/src/lib/supabase.js';
import { currentLanguage } from '/src/data/siteData.js';
import {
  applyLiveHeroFromSupabase,
  loadProjectsWithFallback,
  loadJourneyLive,
  loadCertificatesLive,
  loadGalleryLive,
  loadAllPortfolioData,
} from '/src/scripts/liveData.js';
import { mountAppModals } from '/src/scripts/modalsMarkup.js';
import { initThemeController } from '/src/scripts/theme.js';
import {
  initMobileMenu,
  initScrollSpy,
  initLanguageController,
} from '/src/scripts/navigation.js';
import {
  initRevealAnimations,
  initCardOpticalSpotlight,
} from '/src/scripts/effects.js';
import {
  initProjectModal,
  initCertificateModal,
  initReaderModal,
} from '/src/scripts/modals.js';
import {
  hydrateSiteContent,
  initPortfolioSection,
  initJourneySection,
  initCertificatesSection,
  initGallerySection,
  initContactSection,
} from '/src/scripts/sections.js';
import { initAdminAuth } from '/src/scripts/adminAuth.js';
import { initRoleScrambleController } from '/src/scripts/textScramble.js';

function syncNavPillNow(options = {}) {
  if (typeof window.__memarsxSyncNavPill === 'function') {
    window.__memarsxSyncNavPill({
      animateStretch: Boolean(options.animateStretch),
    });
  }
}

document.addEventListener('DOMContentLoaded', async function () {
  mountAppModals();

  initThemeController();
  initMobileMenu();

  const scrambleApi = initRoleScrambleController();
  syncNavPillNow({ animateStretch: false });

  let activeLang = currentLanguage;
  let bundle = await loadAllPortfolioData(activeLang);

  const headlineEl = document.getElementById('hero-headline');
  const prevHeadline = (headlineEl?.dataset.scrambleTarget || headlineEl?.textContent || '').trim();

  hydrateSiteContent(bundle.siteData);
  syncNavPillNow({ animateStretch: false });

  const nextHeadline = (bundle.siteData?.hero?.headline || '').trim();
  if (
    headlineEl &&
    !headlineEl.dataset.scramblePlayed &&
    nextHeadline &&
    nextHeadline !== prevHeadline &&
    scrambleApi &&
    typeof scrambleApi.trigger === 'function'
  ) {
    scrambleApi.trigger();
  }

  const projectModalApi = initProjectModal(bundle.siteData.projectUi);
  const certificateModalApi = initCertificateModal(bundle.siteData.certificateUi);
  const readerModalApi = initReaderModal();

  const portfolioApi = initPortfolioSection(
    bundle.projects,
    bundle.siteData.projectUi,
    projectModalApi.openProjectModal
  );
  const journeyApi = initJourneySection(
    bundle.journey,
    bundle.siteData.journeyUi,
    activeLang
  );
  const certificatesApi = initCertificatesSection(
    bundle.certificates,
    bundle.siteData.certificateUi,
    activeLang
  );
  const galleryApi = initGallerySection(
    bundle.gallery,
    bundle.siteData.galleryUi,
    readerModalApi.openGalleryLightbox,
    activeLang
  );
  const contactApi = initContactSection(bundle.contact);

  const spotlightApi = initCardOpticalSpotlight();
  const scrollSpyApi = initScrollSpy();
  syncNavPillNow({ animateStretch: false });

  if (document.fonts && document.fonts.ready) {
    document.fonts.ready
      .then(function () {
        syncNavPillNow({ animateStretch: false });
      })
      .catch(function () {});
  }

  initRevealAnimations();
  initAdminAuth();

  initLanguageController(async function (nextLang) {
    activeLang = nextLang;
    bundle = await loadAllPortfolioData(nextLang);

    hydrateSiteContent(bundle.siteData);

    if (scrambleApi && typeof scrambleApi.trigger === 'function') {
      window.requestAnimationFrame(function () {
        scrambleApi.trigger();
      });
    }

    projectModalApi.updateUi(bundle.siteData.projectUi);
    certificateModalApi.updateUi(bundle.siteData.certificateUi);
    portfolioApi.update(bundle.projects, bundle.siteData.projectUi);
    journeyApi.update(bundle.journey, bundle.siteData.journeyUi, nextLang);
    certificatesApi.update(bundle.certificates, bundle.siteData.certificateUi, activeLang);
    galleryApi.update(bundle.gallery, bundle.siteData.galleryUi, activeLang);
    contactApi.update(bundle.contact);

    scrollSpyApi.refresh();
    syncNavPillNow({ animateStretch: false });

    if (spotlightApi && typeof spotlightApi.refreshCards === 'function') {
      spotlightApi.refreshCards();
    }
  });

  async function refreshProjectsLive() {
    const [refreshedProjects] = await Promise.all([
      loadProjectsWithFallback(activeLang),
      applyLiveHeroFromSupabase(activeLang),
    ]);
    portfolioApi.update(refreshedProjects, bundle.siteData.projectUi);
    syncNavPillNow({ animateStretch: false });
    if (spotlightApi && typeof spotlightApi.refreshCards === 'function') {
      spotlightApi.refreshCards();
    }
  }

  async function refreshJourneyLive() {
    const [refreshedJourney] = await Promise.all([
      loadJourneyLive(activeLang),
      applyLiveHeroFromSupabase(activeLang),
    ]);
    journeyApi.update(refreshedJourney, bundle.siteData.journeyUi, activeLang);
    if (spotlightApi && typeof spotlightApi.refreshCards === 'function') {
      spotlightApi.refreshCards();
    }
  }

  async function refreshCertificatesLive() {
    const [refreshedCerts] = await Promise.all([
      loadCertificatesLive(activeLang),
      applyLiveHeroFromSupabase(activeLang),
    ]);
    certificatesApi.update(refreshedCerts, bundle.siteData.certificateUi, activeLang);
    if (spotlightApi && typeof spotlightApi.refreshCards === 'function') {
      spotlightApi.refreshCards();
    }
  }

  async function refreshGalleryLive() {
    const refreshedGallery = await loadGalleryLive(activeLang);
    galleryApi.update(refreshedGallery, bundle.siteData.galleryUi, activeLang);
    if (spotlightApi && typeof spotlightApi.refreshCards === 'function') {
      spotlightApi.refreshCards();
    }
  }

  try {
    const liveSyncChannel = new BroadcastChannel('memarsx_live_sync');
    liveSyncChannel.addEventListener('message', async function (event) {
      if (event.data && event.data.type === 'STUDIO_UPDATED') {
        const section = event.data.section;
        if (!section || section === 'hero') await applyLiveHeroFromSupabase(activeLang);
        if (!section || section === 'projects') await refreshProjectsLive();
        if (!section || section === 'journey') await refreshJourneyLive();
        if (!section || section === 'certificates') await refreshCertificatesLive();
        if (!section || section === 'gallery') await refreshGalleryLive();
      }
    });
  } catch (e) {}

  supabase
    .channel('public:site_settings')
    .on(
      'postgres_changes',
      { event: '*', schema: 'public', table: 'site_settings' },
      async function () {
        await applyLiveHeroFromSupabase(activeLang);
        syncNavPillNow({ animateStretch: false });
      }
    )
    .subscribe();

  supabase
    .channel('public:projects')
    .on(
      'postgres_changes',
      { event: '*', schema: 'public', table: 'projects' },
      async function () {
        await refreshProjectsLive();
      }
    )
    .subscribe();

  supabase
    .channel('public:journey_items')
    .on(
      'postgres_changes',
      { event: '*', schema: 'public', table: 'journey_items' },
      async function () {
        await refreshJourneyLive();
      }
    )
    .subscribe();

  supabase
    .channel('public:journey_capabilities')
    .on(
      'postgres_changes',
      { event: '*', schema: 'public', table: 'journey_capabilities' },
      async function () {
        await refreshJourneyLive();
      }
    )
    .subscribe();

  supabase
    .channel('public:certificates')
    .on(
      'postgres_changes',
      { event: '*', schema: 'public', table: 'certificates' },
      async function () {
        await refreshCertificatesLive();
      }
    )
    .subscribe();

  supabase
    .channel('public:gallery')
    .on(
      'postgres_changes',
      { event: '*', schema: 'public', table: 'gallery' },
      async function () {
        await refreshGalleryLive();
      }
    )
    .subscribe();
});