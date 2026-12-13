export function mountAppModals() {
  const root = document.getElementById('app-modals-root');
  if (!root) return;

  root.innerHTML = `
    <!-- ===================================================================
         PROJECT DETAIL MODAL (HIGH-CONTRAST MINIMALIST GLASS)
         =================================================================== -->
    <div
      id="project-modal-backdrop"
      data-open="false"
      class="cms-backdrop modal-backdrop-dark fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="project-modal-title"
      aria-hidden="true"
    >
      <div
        id="project-modal-dialog"
        class="cms-dialog modal-glass-surface w-full max-w-xl p-6 sm:p-7 my-auto"
      >
        <div class="flex items-center justify-between gap-4 mb-3">
          <div
            id="project-modal-meta"
            class="text-xs font-semibold tracking-[0.06em] uppercase tabular-nums"
            style="color: var(--accent-primary);"
          ></div>
          <button
            type="button"
            id="project-modal-close"
            class="inline-flex items-center justify-center w-8 h-8 rounded-full border shrink-0 cursor-pointer transition-colors hover:bg-black/5 dark:hover:bg-white/10"
            style="border-color: var(--border-hairline); color: var(--text-primary);"
            aria-label="Close project detail modal"
          >
            <svg
              class="w-4 h-4"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
              stroke-linecap="round"
              stroke-linejoin="round"
              aria-hidden="true"
            >
              <path d="M18 6 6 18"></path>
              <path d="m6 6 12 12"></path>
            </svg>
          </button>
        </div>

        <h2
          id="project-modal-title"
          class="text-xl sm:text-2xl font-extrabold tracking-tight mb-4"
          style="color: var(--text-primary);"
        ></h2>

        <div
          id="project-modal-media"
          class="relative w-full aspect-video rounded-xl overflow-hidden mb-5 border"
          style="border-color: var(--border-hairline); background: var(--bg-surface);"
        ></div>

        <p
          id="project-modal-description"
          class="text-sm sm:text-[15px] leading-relaxed mb-5"
          style="color: var(--text-secondary);"
        ></p>

        <div id="project-modal-stack" class="flex flex-wrap gap-2 mb-6"></div>

        <div
          id="project-modal-feedback"
          role="status"
          aria-live="polite"
          class="hidden text-xs px-3.5 py-2.5 rounded-xl border mb-4"
          style="border-color: var(--border-hairline); background: var(--accent-soft); color: var(--text-primary);"
        ></div>

        <div class="flex flex-wrap items-center gap-3 pt-4 border-t" style="border-color: var(--border-hairline);">
          <a
            id="project-modal-demo"
            href="#"
            target="_blank"
            rel="noopener noreferrer"
            class="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full text-xs sm:text-sm font-semibold border whitespace-nowrap transition-transform hover:-translate-y-0.5"
            style="border-color: var(--border-hairline); background: var(--accent-soft); color: var(--text-primary);"
          >
            <span id="project-modal-demo-label">Live Demo ↗</span>
          </a>
          <a
            id="project-modal-source"
            href="#"
            target="_blank"
            rel="noopener noreferrer"
            class="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full text-xs sm:text-sm font-semibold border whitespace-nowrap transition-transform hover:-translate-y-0.5"
            style="border-color: var(--border-hairline); color: var(--text-secondary);"
          >
            <span id="project-modal-source-label">Source Code</span>
          </a>
        </div>
      </div>
    </div>

    <!-- ===================================================================
         GALLERY LIGHTBOX & NOTE READER MODAL (HIGH-CONTRAST GLASS)
         =================================================================== -->
    <div
      id="reader-modal-backdrop"
      data-open="false"
      class="cms-backdrop modal-backdrop-dark fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="reader-modal-title"
      aria-hidden="true"
    >
      <div
        id="reader-modal-dialog"
        class="cms-dialog modal-glass-surface w-full max-w-2xl p-6 sm:p-7 my-auto"
      >
        <div class="flex items-start justify-between gap-4 mb-5">
          <div>
            <div
              id="reader-modal-meta"
              class="text-xs font-semibold tracking-[0.08em] uppercase mb-1.5"
              style="color: var(--accent-primary);"
            ></div>
            <h2
              id="reader-modal-title"
              class="text-xl sm:text-2xl font-extrabold tracking-tight"
              style="color: var(--text-primary);"
            ></h2>
          </div>
          <button
            type="button"
            id="reader-modal-close"
            class="inline-flex items-center justify-center w-8 h-8 rounded-full border shrink-0 cursor-pointer transition-colors hover:bg-black/5 dark:hover:bg-white/10"
            style="border-color: var(--border-hairline); color: var(--text-primary);"
            aria-label="Close modal"
          >
            <svg
              class="w-4 h-4"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
              stroke-linecap="round"
              stroke-linejoin="round"
              aria-hidden="true"
            >
              <path d="M18 6 6 18"></path>
              <path d="m6 6 12 12"></path>
            </svg>
          </button>
        </div>

        <div id="reader-modal-body" class="space-y-4"></div>
      </div>
    </div>

    <!-- ===================================================================
         CERTIFICATE LIGHTBOX / DETAIL MODAL (LIQUID GLASS + BACKDROP BLUR)
         =================================================================== -->
    <div
      id="certificate-modal-backdrop"
      data-open="false"
      class="cms-backdrop cert-modal-backdrop backdrop-blur-md fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="certificate-modal-title"
      aria-hidden="true"
    >
      <div
        id="certificate-modal-dialog"
        class="cms-dialog liquid-glass certificate-modal-surface w-full max-w-2xl p-6 sm:p-7 my-auto"
      >
        <div class="flex items-start justify-between gap-4 mb-4">
          <div>
            <div
              id="certificate-modal-meta"
              class="text-xs font-semibold tracking-[0.06em] uppercase tabular-nums mb-1.5"
              style="color: var(--accent-primary);"
            ></div>
            <h2
              id="certificate-modal-title"
              class="text-xl sm:text-2xl font-extrabold tracking-tight"
              style="color: var(--text-primary);"
            ></h2>
          </div>
          <button
            type="button"
            id="certificate-modal-close"
            class="liquid-glass-pill inline-flex items-center justify-center w-9 h-9 shrink-0 cursor-pointer"
            style="color: var(--text-primary);"
            aria-label="Close certificate modal"
          >
            <svg
              class="w-4 h-4"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
              stroke-linecap="round"
              stroke-linejoin="round"
              aria-hidden="true"
            >
              <path d="M18 6 6 18"></path>
              <path d="m6 6 12 12"></path>
            </svg>
          </button>
        </div>

        <div
          id="certificate-modal-media"
          class="relative w-full aspect-[16/10] rounded-2xl overflow-hidden mb-5 border"
          style="border-color: var(--border-hairline); background: var(--bg-surface);"
        ></div>

        <dl
          class="grid grid-cols-1 sm:grid-cols-3 gap-4 py-4 mb-4 border-y text-xs sm:text-[13px]"
          style="border-color: var(--border-hairline);"
        >
          <div>
            <dt id="certificate-modal-issuer-label" class="font-medium mb-1" style="color: var(--text-muted);">
              Issuer
            </dt>
            <dd id="certificate-modal-issuer" class="font-semibold" style="color: var(--text-primary);"></dd>
          </div>
          <div>
            <dt id="certificate-modal-date-label" class="font-medium mb-1" style="color: var(--text-muted);">
              Issued
            </dt>
            <dd id="certificate-modal-date" class="font-semibold tabular-nums" style="color: var(--text-primary);"></dd>
          </div>
          <div>
            <dt id="certificate-modal-id-label" class="font-medium mb-1" style="color: var(--text-muted);">
              Credential ID
            </dt>
            <dd id="certificate-modal-id" class="font-mono font-semibold tabular-nums break-all" style="color: var(--text-primary);"></dd>
          </div>
        </dl>

        <p
          id="certificate-modal-summary"
          class="text-sm sm:text-[15px] leading-relaxed mb-5"
          style="color: var(--text-secondary);"
        ></p>

        <div id="certificate-modal-actions" class="flex flex-wrap items-center justify-between gap-3 pt-2">
          <span
            id="certificate-modal-category"
            class="text-xs font-medium"
            style="color: var(--text-muted);"
          ></span>
          <a
            id="certificate-modal-verify"
            href="#"
            target="_blank"
            rel="noopener noreferrer"
            class="liquid-glass-pill inline-flex items-center gap-2 px-5 py-2.5 text-xs sm:text-sm font-semibold whitespace-nowrap shrink-0"
            style="color: var(--text-primary);"
          >
            <span id="certificate-modal-verify-label">Verify Credential ↗</span>
          </a>
        </div>
      </div>
    </div>

    <!-- ===================================================================
         STUDIO ADMIN LOGIN MODAL (CLEAR LIQUID GLASS + BACKDROP BLUR)
         =================================================================== -->
    <div
      id="admin-login-backdrop"
      data-open="false"
      class="cms-backdrop fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 overflow-y-auto bg-white/65 dark:bg-black/65 backdrop-blur-md"
      role="dialog"
      aria-modal="true"
      aria-labelledby="admin-login-title"
      aria-hidden="true"
    >
      <div
        id="admin-login-dialog"
        class="cms-dialog liquid-glass w-full max-w-md rounded-3xl p-6 sm:p-7 my-auto bg-white/80 dark:bg-transparent shadow-[0_24px_60px_-15px_rgba(15,23,42,0.16)] dark:shadow-none"
      >
        <div class="flex items-start justify-between gap-4 mb-5">
          <div>
            <div
              class="inline-flex items-center gap-1.5 text-[10px] font-bold tracking-[0.14em] uppercase mb-1.5"
              style="color: var(--accent-primary);"
            >
              <span aria-hidden="true">✦</span>
              <span>ME.MARSX .STUDIO</span>
            </div>
            <h2
              id="admin-login-title"
              class="text-xl sm:text-2xl font-extrabold tracking-tight"
              style="color: var(--text-primary);"
            >
              Admin Access
            </h2>
          </div>
          <button
            type="button"
            id="admin-login-close"
            class="liquid-glass-pill inline-flex items-center justify-center w-9 h-9 shrink-0 cursor-pointer bg-white/70 dark:bg-transparent"
            style="color: var(--text-primary);"
            aria-label="Close admin login modal"
          >
            <svg
              class="w-4 h-4"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
              stroke-linecap="round"
              stroke-linejoin="round"
              aria-hidden="true"
            >
              <path d="M18 6 6 18"></path>
              <path d="m6 6 12 12"></path>
            </svg>
          </button>
        </div>

        <form id="admin-login-form" class="space-y-4" novalidate>
          <div>
            <label
              for="admin-email-input"
              class="block text-xs font-semibold mb-1.5"
              style="color: var(--text-primary);"
            >
              Admin Email
            </label>
            <input
              type="email"
              id="admin-email-input"
              required
              autocomplete="username"
              placeholder="adi.prima@memarsx.studio"
              class="w-full px-4 py-2.5 rounded-2xl text-sm border outline-none transition-colors backdrop-blur-sm bg-white/90 dark:bg-white/5 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:border-blue-500/70"
              style="border-color: var(--border-hairline); color: var(--text-primary);"
            />
          </div>

          <div>
            <label
              for="admin-password-input"
              class="block text-xs font-semibold mb-1.5"
              style="color: var(--text-primary);"
            >
              Passcode
            </label>
            <div class="relative flex items-center">
              <input
                type="password"
                id="admin-password-input"
                required
                autocomplete="current-password"
                placeholder="••••••••"
                class="w-full pl-4 pr-11 py-2.5 rounded-2xl text-sm border outline-none transition-colors backdrop-blur-sm bg-white/90 dark:bg-white/5 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:border-blue-500/70"
                style="border-color: var(--border-hairline); color: var(--text-primary);"
              />
              <button
                type="button"
                id="admin-toggle-password"
                aria-label="Show password"
                aria-pressed="false"
                class="absolute right-2 w-8 h-8 rounded-full inline-flex items-center justify-center cursor-pointer transition-colors hover:bg-slate-900/5 dark:hover:bg-white/10"
                style="color: var(--text-secondary);"
              >
                <svg
                  id="admin-icon-eye-show"
                  class="w-4 h-4 opacity-100 scale-100 rotate-0 transition-all duration-300 ease-out"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="1.9"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  aria-hidden="true"
                >
                  <path d="M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0"></path>
                  <circle cx="12" cy="12" r="3"></circle>
                </svg>
                <svg
                  id="admin-icon-eye-hide"
                  class="w-4 h-4 absolute opacity-0 scale-50 rotate-45 pointer-events-none transition-all duration-300 ease-out"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="1.9"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  aria-hidden="true"
                >
                  <path d="M10.733 5.076a10.744 10.744 0 0 1 11.205 6.575 1 1 0 0 1 0 .696 10.747 10.747 0 0 1-1.444 2.49"></path>
                  <path d="M14.084 14.158a3 3 0 0 1-4.242-4.242"></path>
                  <path d="M17.479 17.499a10.75 10.75 0 0 1-15.417-5.151 1 1 0 0 1 0-.696 10.75 10.75 0 0 1 4.446-5.143"></path>
                  <path d="m2 2 20 20"></path>
                </svg>
              </button>
            </div>
          </div>

          <p
            id="admin-login-error"
            role="alert"
            class="hidden text-xs font-medium px-3.5 py-2.5 rounded-2xl border backdrop-blur-sm"
            style="border-color: rgba(239, 68, 68, 0.4); background: rgba(239, 68, 68, 0.12); color: #dc2626;"
          ></p>

          <div class="pt-2 flex items-center justify-end gap-2.5">
            <button
              type="button"
              id="admin-login-cancel"
              class="liquid-glass-pill px-4 py-2.5 text-xs font-semibold cursor-pointer bg-white/75 dark:bg-transparent"
              style="color: var(--text-primary);"
            >
              Cancel
            </button>
            <button
              type="submit"
              id="admin-login-submit"
              class="liquid-glass-pill inline-flex items-center gap-2 px-5 py-2.5 text-xs font-bold cursor-pointer bg-blue-600/12 dark:bg-transparent"
              style="background-color: var(--accent-soft); color: var(--text-primary);"
            >
              <span>Enter Studio</span>
              <span aria-hidden="true" style="color: var(--accent-primary);">→</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  `;
}