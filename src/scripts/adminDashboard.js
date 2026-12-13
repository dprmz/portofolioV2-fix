import { getAdminSession, logoutAdmin, initAdminIdleGuard } from '/src/scripts/adminAuth.js';
import { initThemeController } from '/src/scripts/theme.js';
import { renderHeroModule } from '/src/scripts/admin/heroModule.js';
import { renderProjectsModule } from '/src/scripts/admin/projectsModule.js';
import { renderJourneyModule } from '/src/scripts/admin/journeyModule.js';
import { renderCertificatesModule } from '/src/scripts/admin/certificatesModule.js';
import { renderGalleryModule } from '/src/scripts/admin/galleryModule.js';
import { renderContactModule } from '/src/scripts/admin/contactModule.js';

const MODULE_RENDERERS = {
  hero: renderHeroModule,
  projects: renderProjectsModule,
  journey: renderJourneyModule,
  certificates: renderCertificatesModule,
  gallery: renderGalleryModule,
  contact: renderContactModule,
};

document.addEventListener('DOMContentLoaded', async function () {
  initThemeController();

  const authLoader = document.getElementById('admin-auth-loader');
  const session = await getAdminSession();

  if (!session) {
    window.location.href = '/';
    return;
  }

  initAdminIdleGuard();

  if (authLoader) {
    authLoader.classList.add('opacity-0', 'pointer-events-none');
    window.setTimeout(() => authLoader.remove(), 320);
  }

  const logoutBtn = document.getElementById('admin-logout-btn');
  if (logoutBtn) {
    logoutBtn.addEventListener('click', logoutAdmin);
  }

  const workspaceEl = document.getElementById('admin-workspace');
  const navTabs = document.querySelectorAll('.admin-nav-tab');

  async function switchTab(targetTab) {
    const renderer = MODULE_RENDERERS[targetTab];
    if (!renderer) return;

    navTabs.forEach((btn) => {
      const isMatch = btn.dataset.tab === targetTab;
      btn.style.background = isMatch ? 'var(--accent-soft)' : 'transparent';
      btn.style.color = isMatch ? 'var(--accent-primary)' : 'var(--text-secondary)';
      btn.classList.toggle('font-bold', isMatch);
      btn.classList.toggle('font-medium', !isMatch);
    });

    await renderer(workspaceEl);
  }

  navTabs.forEach((btn) => {
    btn.addEventListener('click', () => {
      if (!btn.disabled && btn.dataset.tab) {
        switchTab(btn.dataset.tab);
      }
    });
  });

  // Muat Hero & Bio saat pertama kali dibuka
  await switchTab('hero');
});