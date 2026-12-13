import { supabase } from '/src/lib/supabase.js';

const IDLE_TIMEOUT_MS = 15 * 60 * 1000; // 15 menit tidak ada aktivitas = auto logout

/**
 * Verifikasi sesi dan validitas token langsung ke server Supabase Auth
 */
export async function getAdminSession() {
  const { data: sessionData, error: sessionError } = await supabase.auth.getSession();
  if (sessionError || !sessionData.session) return null;

  const { data: userData, error: userError } = await supabase.auth.getUser();
  if (userError || !userData.user) {
    await supabase.auth.signOut();
    return null;
  }

  return sessionData.session;
}

/**
 * Logout dari Studio Admin
 */
export async function logoutAdmin() {
  await supabase.auth.signOut();
  try {
    sessionStorage.clear();
  } catch (e) {
    /* Ignore storage errors */
  }
  window.location.href = '/';
}

/**
 * Guard Keamanan di Halaman Admin:
 * 1. Auto-logout jika sesi berakhir / dicabut
 * 2. Auto-logout jika tidak ada aktivitas selama 15 menit
 */
export function initAdminIdleGuard() {
  let idleTimer = null;

  function resetIdleTimer() {
    if (idleTimer) window.clearTimeout(idleTimer);
    idleTimer = window.setTimeout(async function () {
      await logoutAdmin();
    }, IDLE_TIMEOUT_MS);
  }

  const activityEvents = ['mousemove', 'mousedown', 'keydown', 'scroll', 'touchstart'];
  activityEvents.forEach(function (eventName) {
    window.addEventListener(eventName, resetIdleTimer, { passive: true });
  });

  // Pantau perubahan status auth secara real-time
  supabase.auth.onAuthStateChange(function (event, session) {
    if (event === 'SIGNED_OUT' || !session) {
      window.location.href = '/';
    }
  });

  resetIdleTimer();
}

/**
 * Controller Modal Login di Halaman Utama (index.html)
 */
export function initAdminAuth() {
  const triggerBtn = document.getElementById('admin-login-trigger');
  const backdrop = document.getElementById('admin-login-backdrop');
  const closeBtn = document.getElementById('admin-login-close');
  const cancelBtn = document.getElementById('admin-login-cancel');
  const form = document.getElementById('admin-login-form');
  const emailInput = document.getElementById('admin-email-input');
  const passInput = document.getElementById('admin-password-input');
  const submitBtn = document.getElementById('admin-login-submit');
  const togglePassBtn = document.getElementById('admin-toggle-password');
  const iconEyeShow = document.getElementById('admin-icon-eye-show');
  const iconEyeHide = document.getElementById('admin-icon-eye-hide');
  const errorEl = document.getElementById('admin-login-error');

  if (!triggerBtn || !backdrop) return;

  function setPasswordVisible(visible) {
    if (!passInput || !togglePassBtn) return;
    passInput.type = visible ? 'text' : 'password';
    togglePassBtn.setAttribute('aria-pressed', String(visible));
    togglePassBtn.setAttribute('aria-label', visible ? 'Hide password' : 'Show password');

    if (iconEyeShow && iconEyeHide) {
      if (visible) {
        iconEyeShow.classList.remove('opacity-100', 'scale-100', 'rotate-0');
        iconEyeShow.classList.add('opacity-0', 'scale-50', '-rotate-45', 'pointer-events-none');

        iconEyeHide.classList.remove('opacity-0', 'scale-50', 'rotate-45', 'pointer-events-none');
        iconEyeHide.classList.add('opacity-100', 'scale-100', 'rotate-0');
      } else {
        iconEyeHide.classList.remove('opacity-100', 'scale-100', 'rotate-0');
        iconEyeHide.classList.add('opacity-0', 'scale-50', 'rotate-45', 'pointer-events-none');

        iconEyeShow.classList.remove('opacity-0', 'scale-50', '-rotate-45', 'pointer-events-none');
        iconEyeShow.classList.add('opacity-100', 'scale-100', 'rotate-0');
      }
    }
  }

  if (togglePassBtn && passInput) {
    togglePassBtn.addEventListener('click', function () {
      const isCurrentlyHidden = passInput.type === 'password';
      setPasswordVisible(isCurrentlyHidden);
      passInput.focus();
    });
  }

  async function openLoginModal() {
    const session = await getAdminSession();
    if (session) {
      window.location.href = '/admin.html';
      return;
    }

    setPasswordVisible(false);
    if (errorEl) {
      errorEl.classList.add('hidden');
      errorEl.textContent = '';
    }
    backdrop.dataset.open = 'true';
    backdrop.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';

    window.setTimeout(function () {
      if (emailInput) emailInput.focus();
    }, 80);
  }

  function closeLoginModal() {
    backdrop.dataset.open = 'false';
    backdrop.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
    setPasswordVisible(false);
    triggerBtn.focus();
  }

  triggerBtn.addEventListener('click', openLoginModal);
  if (closeBtn) closeBtn.addEventListener('click', closeLoginModal);
  if (cancelBtn) cancelBtn.addEventListener('click', closeLoginModal);

  backdrop.addEventListener('click', function (event) {
    if (event.target === backdrop) {
      closeLoginModal();
    }
  });

  document.addEventListener('keydown', function (event) {
    if (event.key === 'Escape' && backdrop.dataset.open === 'true') {
      closeLoginModal();
    }
  });

  if (form) {
    form.addEventListener('submit', async function (event) {
      event.preventDefault();
      const email = (emailInput && emailInput.value ? emailInput.value : '').trim();
      const password = passInput && passInput.value ? passInput.value : '';

      if (!email || !password) {
        if (errorEl) {
          errorEl.textContent = 'Masukkan email dan password admin.';
          errorEl.classList.remove('hidden');
        }
        return;
      }

      if (errorEl) errorEl.classList.add('hidden');
      const originalBtnHtml = submitBtn ? submitBtn.innerHTML : '';
      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.innerHTML = '<span>Signing in...</span>';
      }

      const { error } = await supabase.auth.signInWithPassword({ email, password });

      if (error) {
        if (errorEl) {
          errorEl.textContent = 'Login gagal: ' + error.message;
          errorEl.classList.remove('hidden');
        }
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.innerHTML = originalBtnHtml;
        }
        return;
      }

      window.location.href = '/admin.html';
    });
  }
}