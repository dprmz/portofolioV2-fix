/**
 * Theme Controller (Light / Dark Mode)
 */
export function initThemeController() {
  const toggleBtn = document.getElementById('theme-toggle-btn');
  const sunIcon = document.getElementById('icon-sun');
  const moonIcon = document.getElementById('icon-moon');

  function syncThemeUI() {
    const isDark = document.documentElement.classList.contains('dark');
    if (sunIcon) sunIcon.classList.toggle('hidden', !isDark);
    if (moonIcon) moonIcon.classList.toggle('hidden', isDark);
    if (toggleBtn) {
      toggleBtn.setAttribute('aria-pressed', String(isDark));
      toggleBtn.setAttribute('aria-label', isDark ? 'Switch to light mode' : 'Switch to dark mode');
    }
  }

  syncThemeUI();

  if (toggleBtn) {
    toggleBtn.addEventListener('click', function () {
      const nextIsDark = !document.documentElement.classList.contains('dark');
      document.documentElement.classList.toggle('dark', nextIsDark);
      try {
        localStorage.setItem('memarsx_theme', nextIsDark ? 'dark' : 'light');
      } catch (e) {
        /* Ignore storage errors */
      }
      syncThemeUI();
    });
  }
}