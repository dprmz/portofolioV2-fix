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

document.addEventListener('DOMContentLoaded', async function () {
  mountAppModals();

  let activeLang = currentLanguage;
  let bundle = await loadAllPortfolioData(activeLang);

  hydrateSiteContent(bundle.siteData);
  await applyLiveHeroFromSupabase(activeLang);

  initThemeController();
  initMobileMenu();

  const projectModalApi = initProjectModal(bundle.siteData.projectUi);
  const certificateModalApi = initCertificateModal(bundle.siteData.certificateUi);
  const readerModalApi = initReaderModal();

  const portfolioApi = initPortfolioSection(
    bundle.projects,
    bundle.siteData.projectUi,
    projectModalApi.openProjectModal
  );
  const journeyApi = initJourneySection(bundle.journey, bundle.siteData.journeyUi);
  const certificatesApi = initCertificatesSection(
    bundle.certificates,
    bundle.siteData.certificateUi,
    certificateModalApi.openCertificateModal
  );
  const galleryApi = initGallerySection(
    bundle.gallery,
    bundle.siteData.galleryUi,
    readerModalApi.openGalleryLightbox
  );
  const contactApi = initContactSection(bundle.contact);

  const spotlightApi = initCardOpticalSpotlight();
  const scrollSpyApi = initScrollSpy();

  const fontsReady =
    document.fonts && document.fonts.ready
      ? Promise.race([
          document.fonts.ready,
          new Promise(function (resolve) {
            setTimeout(resolve, 600);
          }),
        ])
      : Promise.resolve();

  await fontsReady;
  const revealApi = initRevealAnimations();
  initAdminAuth();

  initLanguageController(async function (nextLang) {
    activeLang = nextLang;
    bundle = await loadAllPortfolioData(nextLang);

    hydrateSiteContent(bundle.siteData);
    await applyLiveHeroFromSupabase(nextLang);

    projectModalApi.updateUi(bundle.siteData.projectUi);
    certificateModalApi.updateUi(bundle.siteData.certificateUi);
    portfolioApi.update(bundle.projects, bundle.siteData.projectUi);
    journeyApi.update(bundle.journey, bundle.siteData.journeyUi);
    certificatesApi.update(bundle.certificates, bundle.siteData.certificateUi);
    galleryApi.update(bundle.gallery, bundle.siteData.galleryUi);
    contactApi.update(bundle.contact);

    scrollSpyApi.refresh();
    if (revealApi && typeof revealApi.refreshReveals === 'function') {
      revealApi.refreshReveals();
    }
    if (spotlightApi && typeof spotlightApi.refreshCards === 'function') {
      spotlightApi.refreshCards();
    }
  });

  async function refreshProjectsLive() {
    const refreshedProjects = await loadProjectsWithFallback(activeLang);
    portfolioApi.update(refreshedProjects, bundle.siteData.projectUi);
    if (revealApi && typeof revealApi.refreshReveals === 'function') {
      revealApi.refreshReveals();
    }
    if (spotlightApi && typeof spotlightApi.refreshCards === 'function') {
      spotlightApi.refreshCards();
    }
  }

  async function refreshJourneyLive() {
    const refreshedJourney = await loadJourneyLive(activeLang);
    journeyApi.update(refreshedJourney, bundle.siteData.journeyUi);
    if (revealApi && typeof revealApi.refreshReveals === 'function') {
      revealApi.refreshReveals();
    }
    if (spotlightApi && typeof spotlightApi.refreshCards === 'function') {
      spotlightApi.refreshCards();
    }
  }

  async function refreshCertificatesLive() {
    const refreshedCerts = await loadCertificatesLive(activeLang);
    certificatesApi.update(refreshedCerts, bundle.siteData.certificateUi);
    if (revealApi && typeof revealApi.refreshReveals === 'function') {
      revealApi.refreshReveals();
    }
    if (spotlightApi && typeof spotlightApi.refreshCards === 'function') {
      spotlightApi.refreshCards();
    }
  }

  async function refreshGalleryLive() {
    const refreshedGallery = await loadGalleryLive(activeLang);
    galleryApi.update(refreshedGallery, bundle.siteData.galleryUi);
    if (revealApi && typeof revealApi.refreshReveals === 'function') {
      revealApi.refreshReveals();
    }
    if (spotlightApi && typeof spotlightApi.refreshCards === 'function') {
      spotlightApi.refreshCards();
    }
  }

  // Auto-sync instan jika Save Changes diklik dari tab Studio Admin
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

  // Auto-sync real-time untuk semua pengunjung aktif via Supabase Realtime
  supabase
    .channel('public:site_settings')
    .on(
      'postgres_changes',
      { event: '*', schema: 'public', table: 'site_settings' },
      async function () {
        await applyLiveHeroFromSupabase(activeLang);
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