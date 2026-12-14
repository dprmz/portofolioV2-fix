import { supabase } from '/src/lib/supabase.js';

const IDLE_TIMEOUT_MS = 15 * 60 * 1000;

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

export async function logoutAdmin() {
  await supabase.auth.signOut();
  try {
    sessionStorage.clear();
  } catch (e) {}
  window.location.href = '/';
}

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

  supabase.auth.onAuthStateChange(function (event, session) {
    if (event === 'SIGNED_OUT' || !session) {
      window.location.href = '/';
    }
  });

  resetIdleTimer();
}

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

  if (!backdrop) return;

  // Sembunyikan tombol trigger lama jika masih ada di DOM
  if (triggerBtn) {
    triggerBtn.classList.add('hidden');
    triggerBtn.setAttribute('aria-hidden', 'true');
  }

  function setModalClosedState() {
    backdrop.dataset.open = 'false';
    backdrop.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  }

  setModalClosedState();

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
    setModalClosedState();
    setPasswordVisible(false);
  }

  // =========================================================================
  // SECRET TRIGGER: Klik 5x pada teks copyright footer -> Notif -> Modal Login
  // =========================================================================
  function showStudioUnlockToast() {
    let toast = document.getElementById('studio-cms-unlock-toast');
    if (!toast) {
      toast = document.createElement('div');
      toast.id = 'studio-cms-unlock-toast';
      toast.setAttribute('role', 'status');
      toast.setAttribute('aria-live', 'polite');
      toast.className =
        'fixed bottom-5 right-5 z-[60] inline-flex items-center gap-2 px-4 py-2.5 rounded-full text-xs font-semibold border shadow-lg backdrop-blur-md transition-all duration-300 opacity-0 translate-y-2 pointer-events-none';
      toast.style.background = 'var(--bg-surface, rgba(255, 255, 255, 0.9))';
      toast.style.borderColor = 'var(--border-hairline)';
      toast.style.color = 'var(--text-primary)';
      document.body.appendChild(toast);
    }

    const isId = document.documentElement.lang === 'id';
    toast.innerHTML = `<span style="color: var(--accent-primary);">✦</span><span>${
      isId ? 'Membuka Login Studio CMS...' : 'Opening Studio CMS Login...'
    }</span>`;

    window.requestAnimationFrame(function () {
      toast.classList.remove('opacity-0', 'translate-y-2');
      toast.classList.add('opacity-100', 'translate-y-0');
    });

    window.setTimeout(function () {
      toast.classList.remove('opacity-100', 'translate-y-0');
      toast.classList.add('opacity-0', 'translate-y-2');
    }, 1500);
  }

  let isUnlocking = false;
  function triggerStudioLoginFlow() {
    if (isUnlocking || backdrop.dataset.open === 'true') return;
    isUnlocking = true;
    showStudioUnlockToast();

    window.setTimeout(async function () {
      isUnlocking = false;
      await openLoginModal();
    }, 600);
  }

  const footerCopyEl =
    document.getElementById('footer-copy') || document.querySelector('footer');
  let footerClickCount = 0;
  let footerClickTimer = null;

  if (footerCopyEl) {
    footerCopyEl.style.userSelect = 'none';
    footerCopyEl.style.webkitUserSelect = 'none';
    footerCopyEl.style.touchAction = 'manipulation';

    footerCopyEl.addEventListener('click', function () {
      footerClickCount += 1;
      window.clearTimeout(footerClickTimer);

      if (footerClickCount >= 5) {
        footerClickCount = 0;
        triggerStudioLoginFlow();
        return;
      }

      footerClickTimer = window.setTimeout(function () {
        footerClickCount = 0;
      }, 1800);
    });
  }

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
      return;
    }

    // Jalur cadangan keyboard: Ctrl + Shift + L (atau Cmd + Shift + L)
    if (
      (event.ctrlKey || event.metaKey) &&
      event.shiftKey &&
      String(event.key || '').toLowerCase() === 'l'
    ) {
      event.preventDefault();
      triggerStudioLoginFlow();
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