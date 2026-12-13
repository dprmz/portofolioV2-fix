import { supabase } from '/src/lib/supabase.js';
import {
  setFeedback,
  notifyLiveSiteUpdate,
  buildBilingualPair,
} from '/src/scripts/admin/adminUtils.js';

function createUuid() {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function (c) {
    const r = (Math.random() * 16) | 0;
    const v = c === 'x' ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

export async function renderJourneyModule(container) {
  if (!container) return;

  container.innerHTML = `
    <section id="panel-journey">
      <!-- Header -->
      <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 mb-7 border-b" style="border-color: var(--border-hairline);">
        <div>
          <h1 class="text-xl sm:text-2xl font-extrabold tracking-tight" style="color: var(--text-primary);">
            Journey
          </h1>
          <p class="text-xs sm:text-[13px] mt-1" style="color: var(--text-muted);">
            Isi 1 bahasa saja &mdash; otomatis diterjemahkan (EN &harr; ID) &amp; diurutkan dari tanggal terbaru.
          </p>
        </div>

        <div class="flex flex-wrap items-center gap-2.5">
          <span
            class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[11px] font-bold"
            style="background: var(--accent-soft); color: var(--accent-primary);"
          >
            <span>&#10022; Auto-Translate</span>
          </span>

          <button
            type="button"
            id="journey-add-btn"
            class="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 cursor-pointer transition-all shadow-sm"
          >
            <span id="journey-add-btn-label">+ Add Milestone</span>
          </button>
        </div>
      </div>

      <!-- Sub-Tab Switcher -->
      <div id="journey-subtabs" class="inline-flex p-1 rounded-full border mb-7 bg-slate-100/70 dark:bg-white/[0.03]" style="border-color: var(--border-hairline);">
        <button
          type="button"
          data-subtab="milestones"
          class="px-4 py-2 rounded-full text-xs font-bold cursor-pointer transition-all bg-white dark:bg-slate-800 shadow-sm"
          style="color: var(--text-primary);"
        >
          Roadmap Milestones
        </button>
        <button
          type="button"
          data-subtab="capabilities"
          class="px-4 py-2 rounded-full text-xs font-semibold cursor-pointer transition-all"
          style="color: var(--text-muted);"
        >
          Core Capabilities
        </button>
      </div>

      <!-- Status Banner -->
      <div
        id="journey-status-box"
        role="status"
        aria-live="polite"
        class="hidden text-xs font-semibold px-4 py-3 rounded-xl border mb-6"
      ></div>

      <!-- ===============================================================
           FORM 1: ROADMAP MILESTONE (Dengan Start Date untuk Auto-Sort)
           =============================================================== -->
      <form
        id="milestone-form"
        class="hidden mb-8 p-6 sm:p-8 rounded-2xl border bg-slate-50/70 dark:bg-white/[0.025] space-y-6"
        style="border-color: var(--border-hairline);"
      >
        <div class="flex items-center justify-between pb-4 border-b" style="border-color: var(--border-hairline);">
          <h2 id="ms-form-title" class="text-base font-extrabold" style="color: var(--text-primary);">
            New Milestone
          </h2>
          <button
            type="button"
            id="ms-cancel-top"
            class="text-xs font-semibold px-3 py-1.5 rounded-lg hover:bg-slate-200/70 dark:hover:bg-white/10 cursor-pointer"
            style="color: var(--text-muted);"
          >
            Close &#10005;
          </button>
        </div>

        <input type="hidden" id="ms-id-input" />
        <input type="hidden" id="ms-group-id-input" />

        <!-- Baris 1: Role/Title & Institution -->
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-5">
          <div>
            <label for="ms-title-input" class="block text-xs font-semibold mb-2.5" style="color: var(--text-primary);">
              Role / Milestone Title *
            </label>
            <input
              type="text"
              id="ms-title-input"
              required
              placeholder="Contoh: Call Center Intern"
              class="w-full px-4 py-3 rounded-xl text-sm border outline-none bg-white dark:bg-white/[0.04] focus:border-blue-500"
              style="border-color: var(--border-hairline); color: var(--text-primary);"
            />
          </div>

          <div>
            <label for="ms-org-input" class="block text-xs font-semibold mb-2.5" style="color: var(--text-primary);">
              Institution / Company *
            </label>
            <input
              type="text"
              id="ms-org-input"
              required
              placeholder="Contoh: Bank Mandiri (via mPro)"
              class="w-full px-4 py-3 rounded-xl text-sm border outline-none bg-white dark:bg-white/[0.04] focus:border-blue-500"
              style="border-color: var(--border-hairline); color: var(--text-primary);"
            />
          </div>
        </div>

        <!-- Baris 2: Date (untuk urutan otomatis) & Period Label (teks tampilan) -->
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-5">
          <div>
            <label for="ms-date-input" class="block text-xs font-semibold mb-2.5" style="color: var(--text-primary);">
              Date (Untuk Urutan Terbaru di Atas) *
            </label>
            <input
              type="date"
              id="ms-date-input"
              required
              class="w-full px-4 py-3 rounded-xl text-sm border outline-none bg-white dark:bg-white/[0.04] focus:border-blue-500"
              style="border-color: var(--border-hairline); color: var(--text-primary);"
            />
          </div>

          <div>
            <label for="ms-period-input" class="block text-xs font-semibold mb-2.5" style="color: var(--text-primary);">
              Period Label (Teks yang Ditampilkan) *
            </label>
            <input
              type="text"
              id="ms-period-input"
              required
              placeholder="Contoh: Okt 2026 &ndash; Sekarang"
              class="w-full px-4 py-3 rounded-xl text-sm border outline-none bg-white dark:bg-white/[0.04] focus:border-blue-500"
              style="border-color: var(--border-hairline); color: var(--text-primary);"
            />
          </div>
        </div>

        <!-- Baris 3: Description -->
        <div>
          <label for="ms-desc-input" class="block text-xs font-semibold mb-2.5" style="color: var(--text-primary);">
            Description *
          </label>
          <textarea
            id="ms-desc-input"
            rows="3"
            required
            placeholder="Jelaskan tanggung jawab, pencapaian, atau fokus studi..."
            class="w-full px-4 py-3 rounded-xl text-sm leading-relaxed border outline-none bg-white dark:bg-white/[0.04] focus:border-blue-500"
            style="border-color: var(--border-hairline); color: var(--text-primary);"
          ></textarea>
        </div>

        <div class="pt-4 border-t flex items-center justify-end gap-3" style="border-color: var(--border-hairline);">
          <button
            type="button"
            id="ms-cancel-btn"
            class="px-5 py-2.5 rounded-full text-xs font-semibold border cursor-pointer hover:bg-slate-100 dark:hover:bg-white/5"
            style="border-color: var(--border-hairline); color: var(--text-secondary);"
          >
            Cancel
          </button>
          <button
            type="submit"
            id="ms-submit-btn"
            class="inline-flex items-center gap-1.5 px-6 py-2.5 rounded-full text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 cursor-pointer transition-all shadow-sm"
          >
            <span>Save Milestone</span>
            <span>&#10003;</span>
          </button>
        </div>
      </form>

      <!-- ===============================================================
           FORM 2: CORE CAPABILITY (Ringkas: Title + Skill Tags)
           =============================================================== -->
      <form
        id="capability-form"
        class="hidden mb-8 p-6 sm:p-8 rounded-2xl border bg-slate-50/70 dark:bg-white/[0.025] space-y-6"
        style="border-color: var(--border-hairline);"
      >
        <div class="flex items-center justify-between pb-4 border-b" style="border-color: var(--border-hairline);">
          <h2 id="cap-form-title" class="text-base font-extrabold" style="color: var(--text-primary);">
            New Capability Group
          </h2>
          <button
            type="button"
            id="cap-cancel-top"
            class="text-xs font-semibold px-3 py-1.5 rounded-lg hover:bg-slate-200/70 dark:hover:bg-white/10 cursor-pointer"
            style="color: var(--text-muted);"
          >
            Close &#10005;
          </button>
        </div>

        <input type="hidden" id="cap-id-input" />
        <input type="hidden" id="cap-group-id-input" />

        <div class="grid grid-cols-1 sm:grid-cols-2 gap-5">
          <div>
            <label for="cap-title-input" class="block text-xs font-semibold mb-2.5" style="color: var(--text-primary);">
              Capability Group Title *
            </label>
            <input
              type="text"
              id="cap-title-input"
              required
              placeholder="Contoh: Frontend &amp; UI/UX"
              class="w-full px-4 py-3 rounded-xl text-sm border outline-none bg-white dark:bg-white/[0.04] focus:border-blue-500"
              style="border-color: var(--border-hairline); color: var(--text-primary);"
            />
          </div>

          <div>
            <label for="cap-tags-input" class="block text-xs font-semibold mb-2.5" style="color: var(--text-primary);">
              Skill / Tech List * <span class="font-normal" style="color: var(--text-muted);">(pisahkan dengan koma)</span>
            </label>
            <input
              type="text"
              id="cap-tags-input"
              required
              placeholder="HTML5, Tailwind CSS, React, TypeScript"
              class="w-full px-4 py-3 rounded-xl text-sm border outline-none bg-white dark:bg-white/[0.04] focus:border-blue-500"
              style="border-color: var(--border-hairline); color: var(--text-primary);"
            />
          </div>
        </div>

        <div class="pt-4 border-t flex items-center justify-end gap-3" style="border-color: var(--border-hairline);">
          <button
            type="button"
            id="cap-cancel-btn"
            class="px-5 py-2.5 rounded-full text-xs font-semibold border cursor-pointer hover:bg-slate-100 dark:hover:bg-white/5"
            style="border-color: var(--border-hairline); color: var(--text-secondary);"
          >
            Cancel
          </button>
          <button
            type="submit"
            id="cap-submit-btn"
            class="inline-flex items-center gap-1.5 px-6 py-2.5 rounded-full text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 cursor-pointer transition-all shadow-sm"
          >
            <span>Save Capability</span>
            <span>&#10003;</span>
          </button>
        </div>
      </form>

      <!-- Empty State -->
      <div
        id="journey-empty-state"
        class="hidden text-center py-12 px-4 rounded-2xl border border-dashed"
        style="border-color: var(--border-hairline);"
      >
        <p id="journey-empty-title" class="text-sm font-bold mb-1" style="color: var(--text-primary);">
          Belum ada data milestone
        </p>
        <p id="journey-empty-desc" class="text-xs" style="color: var(--text-muted);">
          Klik tombol "+ Add Milestone" di kanan atas untuk mulai menambahkan perjalananmu.
        </p>
      </div>

      <!-- List Container -->
      <div id="journey-list" class="space-y-3.5"></div>
    </section>
  `;

  let activeSubtab = 'milestones';
  let milestones = [];
  let capabilities = [];

  const subtabWrap = document.getElementById('journey-subtabs');
  const subtabBtns = subtabWrap.querySelectorAll('button[data-subtab]');
  const btnAdd = document.getElementById('journey-add-btn');
  const btnAddLabel = document.getElementById('journey-add-btn-label');
  const statusBox = document.getElementById('journey-status-box');
  const emptyState = document.getElementById('journey-empty-state');
  const emptyTitle = document.getElementById('journey-empty-title');
  const emptyDesc = document.getElementById('journey-empty-desc');
  const listEl = document.getElementById('journey-list');

  const msForm = document.getElementById('milestone-form');
  const msFormTitle = document.getElementById('ms-form-title');
  const msIdInput = document.getElementById('ms-id-input');
  const msGroupIdInput = document.getElementById('ms-group-id-input');
  const msTitleInput = document.getElementById('ms-title-input');
  const msOrgInput = document.getElementById('ms-org-input');
  const msDateInput = document.getElementById('ms-date-input');
  const msPeriodInput = document.getElementById('ms-period-input');
  const msDescInput = document.getElementById('ms-desc-input');
  const msSubmitBtn = document.getElementById('ms-submit-btn');

  const capForm = document.getElementById('capability-form');
  const capFormTitle = document.getElementById('cap-form-title');
  const capIdInput = document.getElementById('cap-id-input');
  const capGroupIdInput = document.getElementById('cap-group-id-input');
  const capTitleInput = document.getElementById('cap-title-input');
  const capTagsInput = document.getElementById('cap-tags-input');
  const capSubmitBtn = document.getElementById('cap-submit-btn');

  function getTodayIsoDate() {
    return new Date().toISOString().split('T')[0];
  }

  function updateSubtabStyles() {
    subtabBtns.forEach((btn) => {
      const isSelected = btn.dataset.subtab === activeSubtab;
      btn.className = isSelected
        ? 'px-4 py-2 rounded-full text-xs font-bold cursor-pointer transition-all bg-white dark:bg-slate-800 shadow-sm'
        : 'px-4 py-2 rounded-full text-xs font-semibold cursor-pointer transition-all';
      btn.style.color = isSelected ? 'var(--text-primary)' : 'var(--text-muted)';
    });

    btnAddLabel.textContent =
      activeSubtab === 'milestones' ? '+ Add Milestone' : '+ Add Capability';
  }

  function closeAllForms() {
    msForm.classList.add('hidden');
    capForm.classList.add('hidden');
    msForm.reset();
    capForm.reset();
    msIdInput.value = '';
    msGroupIdInput.value = '';
    capIdInput.value = '';
    capGroupIdInput.value = '';

    subtabWrap.classList.remove('hidden');
    btnAdd.classList.remove('hidden');
    renderActiveList();
  }

  function openMilestoneForm(item = null) {
    statusBox.classList.add('hidden');
    capForm.classList.add('hidden');
    msForm.classList.remove('hidden');

    listEl.classList.add('hidden');
    emptyState.classList.add('hidden');
    btnAdd.classList.add('hidden');
    subtabWrap.classList.add('hidden');

    if (item) {
      msFormTitle.textContent = 'Edit Milestone';
      msIdInput.value = item.id;
      msGroupIdInput.value = item.group_id || '';
      msTitleInput.value = item.title || '';
      msOrgInput.value = item.organization || '';
      msDateInput.value = item.start_date || getTodayIsoDate();
      msPeriodInput.value = item.period || '';
      msDescInput.value = item.description || '';
    } else {
      msFormTitle.textContent = 'New Milestone';
      msForm.reset();
      msIdInput.value = '';
      msGroupIdInput.value = '';
      msDateInput.value = getTodayIsoDate();
    }
    msForm.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }

  function openCapabilityForm(item = null) {
    statusBox.classList.add('hidden');
    msForm.classList.add('hidden');
    capForm.classList.remove('hidden');

    listEl.classList.add('hidden');
    emptyState.classList.add('hidden');
    btnAdd.classList.add('hidden');
    subtabWrap.classList.add('hidden');

    if (item) {
      capFormTitle.textContent = 'Edit Capability Group';
      capIdInput.value = item.id;
      capGroupIdInput.value = item.group_id || '';
      capTitleInput.value = item.title || '';
      capTagsInput.value = Array.isArray(item.tags) ? item.tags.join(', ') : '';
    } else {
      capFormTitle.textContent = 'New Capability Group';
      capForm.reset();
      capIdInput.value = '';
      capGroupIdInput.value = '';
    }
    capForm.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }

  function renderActiveList() {
    listEl.innerHTML = '';

    if (activeSubtab === 'milestones') {
      if (!milestones.length) {
        listEl.classList.add('hidden');
        emptyState.classList.remove('hidden');
        emptyTitle.textContent = 'Belum ada data milestone';
        emptyDesc.textContent =
          'Klik tombol "+ Add Milestone" di kanan atas untuk mulai menambahkan perjalananmu.';
        return;
      }

      emptyState.classList.add('hidden');
      listEl.classList.remove('hidden');

      milestones.forEach((item, index) => {
        const stepLabel = String(index + 1).padStart(2, '0');
        const card = document.createElement('div');
        card.className =
          'p-4 rounded-2xl border flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-slate-50/60 dark:bg-white/[0.02]';
        card.style.borderColor = 'var(--border-hairline)';

        card.innerHTML = `
          <div class="min-w-0 flex-1">
            <div class="flex flex-wrap items-center gap-2 mb-1">
              <span class="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-md tabular-nums" style="background: var(--accent-soft); color: var(--accent-primary);">
                #${stepLabel} &bull; ${item.period}
              </span>
              ${item.start_date ? `<span class="text-[11px] font-mono" style="color: var(--text-muted);">(${item.start_date})</span>` : ''}
              <span class="text-xs font-medium truncate" style="color: var(--text-muted);">${item.organization}</span>
            </div>
            <h3 class="text-sm sm:text-base font-bold truncate" style="color: var(--text-primary);">${item.title}</h3>
            <p class="text-xs line-clamp-1 mt-0.5" style="color: var(--text-secondary);">${item.description}</p>
          </div>
          <div class="flex items-center gap-2 shrink-0">
            <button
              type="button"
              data-type="milestone"
              data-action="edit"
              data-id="${item.id}"
              class="px-3.5 py-1.5 rounded-full text-xs font-semibold border cursor-pointer hover:bg-blue-600/10 transition-colors"
              style="border-color: var(--border-hairline); color: var(--text-primary);"
            >
              Edit
            </button>
            <button
              type="button"
              data-type="milestone"
              data-action="delete"
              data-id="${item.id}"
              class="px-3.5 py-1.5 rounded-full text-xs font-semibold border cursor-pointer hover:bg-red-500/10 transition-colors"
              style="border-color: rgba(239, 68, 68, 0.3); color: #ef4444;"
            >
              Delete
            </button>
          </div>
        `;
        listEl.appendChild(card);
      });
    } else {
      if (!capabilities.length) {
        listEl.classList.add('hidden');
        emptyState.classList.remove('hidden');
        emptyTitle.textContent = 'Belum ada data capability';
        emptyDesc.textContent =
          'Klik tombol "+ Add Capability" di kanan atas untuk menambahkan kelompok keahlianmu.';
        return;
      }

      emptyState.classList.add('hidden');
      listEl.classList.remove('hidden');

      capabilities.forEach((cap) => {
        const tagsText = Array.isArray(cap.tags) ? cap.tags.join(' &bull; ') : '';
        const card = document.createElement('div');
        card.className =
          'p-4 rounded-2xl border flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-slate-50/60 dark:bg-white/[0.02]';
        card.style.borderColor = 'var(--border-hairline)';

        card.innerHTML = `
          <div class="min-w-0 flex-1">
            <h3 class="text-sm sm:text-base font-bold truncate" style="color: var(--text-primary);">${cap.title}</h3>
            ${tagsText ? `<p class="text-xs font-mono mt-1 truncate" style="color: var(--text-secondary);">${tagsText}</p>` : ''}
          </div>
          <div class="flex items-center gap-2 shrink-0">
            <button
              type="button"
              data-type="capability"
              data-action="edit"
              data-id="${cap.id}"
              class="px-3.5 py-1.5 rounded-full text-xs font-semibold border cursor-pointer hover:bg-blue-600/10 transition-colors"
              style="border-color: var(--border-hairline); color: var(--text-primary);"
            >
              Edit
            </button>
            <button
              type="button"
              data-type="capability"
              data-action="delete"
              data-id="${cap.id}"
              class="px-3.5 py-1.5 rounded-full text-xs font-semibold border cursor-pointer hover:bg-red-500/10 transition-colors"
              style="border-color: rgba(239, 68, 68, 0.3); color: #ef4444;"
            >
              Delete
            </button>
          </div>
        `;
        listEl.appendChild(card);
      });
    }
  }

  async function loadAllJourneyData() {
    listEl.classList.remove('hidden');
    listEl.innerHTML = '<p class="text-xs py-4" style="color: var(--text-muted);">Loading journey data...</p>';

    const [msRes, capRes] = await Promise.all([
      supabase
        .from('journey_items')
        .select('*')
        .eq('lang', 'en')
        .order('start_date', { ascending: false })
        .order('created_at', { ascending: false }),
      supabase
        .from('journey_capabilities')
        .select('*')
        .eq('lang', 'en')
        .order('created_at', { ascending: true }),
    ]);

    if (msRes.error || capRes.error) {
      listEl.innerHTML = '';
      setFeedback(
        statusBox,
        'Gagal memuat data Journey: ' + (msRes.error?.message || capRes.error?.message),
        true
      );
      return;
    }

    milestones = msRes.data || [];
    capabilities = capRes.data || [];
    closeAllForms();
  }

  await loadAllJourneyData();

  subtabBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      activeSubtab = btn.dataset.subtab;
      statusBox.classList.add('hidden');
      updateSubtabStyles();
      renderActiveList();
    });
  });

  btnAdd.addEventListener('click', () => {
    if (activeSubtab === 'milestones') {
      openMilestoneForm(null);
    } else {
      openCapabilityForm(null);
    }
  });

  document.getElementById('ms-cancel-btn').addEventListener('click', closeAllForms);
  document.getElementById('ms-cancel-top').addEventListener('click', closeAllForms);
  document.getElementById('cap-cancel-btn').addEventListener('click', closeAllForms);
  document.getElementById('cap-cancel-top').addEventListener('click', closeAllForms);

  listEl.addEventListener('click', async (event) => {
    const btn = event.target.closest('button[data-action]');
    if (!btn) return;
    const { type, action, id } = btn.dataset;

    if (type === 'milestone') {
      const target = milestones.find((m) => m.id === id);
      if (!target) return;

      if (action === 'edit') {
        openMilestoneForm(target);
      } else if (action === 'delete') {
        if (!window.confirm(`Hapus milestone "${target.title}" beserta terjemahannya?`)) return;
        const query = target.group_id
          ? supabase.from('journey_items').delete().eq('group_id', target.group_id)
          : supabase.from('journey_items').delete().eq('id', id);

        const { error } = await query;
        if (error) {
          setFeedback(statusBox, 'Gagal menghapus milestone: ' + error.message, true);
          return;
        }
        notifyLiveSiteUpdate('journey');
        setFeedback(statusBox, `Milestone "${target.title}" berhasil dihapus.`);
        await loadAllJourneyData();
      }
    } else if (type === 'capability') {
      const target = capabilities.find((c) => c.id === id);
      if (!target) return;

      if (action === 'edit') {
        openCapabilityForm(target);
      } else if (action === 'delete') {
        if (!window.confirm(`Hapus capability "${target.title}" beserta terjemahannya?`)) return;
        const query = target.group_id
          ? supabase.from('journey_capabilities').delete().eq('group_id', target.group_id)
          : supabase.from('journey_capabilities').delete().eq('id', id);

        const { error } = await query;
        if (error) {
          setFeedback(statusBox, 'Gagal menghapus capability: ' + error.message, true);
          return;
        }
        notifyLiveSiteUpdate('journey');
        setFeedback(statusBox, `Capability "${target.title}" berhasil dihapus.`);
        await loadAllJourneyData();
      }
    }
  });

  msForm.addEventListener('submit', async (event) => {
    event.preventDefault();
    const originalBtn = msSubmitBtn.innerHTML;
    msSubmitBtn.disabled = true;
    msSubmitBtn.innerHTML = '<span>Translating &amp; Saving...</span>';

    try {
      const pair = await buildBilingualPair({
        title: msTitleInput.value.trim(),
        period: msPeriodInput.value.trim(),
        organization: msOrgInput.value.trim(),
        description: msDescInput.value.trim(),
      });

      const chosenDate = msDateInput.value || getTodayIsoDate();
      const editId = msIdInput.value;
      const existingGroupId = msGroupIdInput.value;

      if (editId && existingGroupId) {
        const [resEn, resId] = await Promise.all([
          supabase
            .from('journey_items')
            .update({ ...pair.en, start_date: chosenDate })
            .eq('group_id', existingGroupId)
            .eq('lang', 'en'),
          supabase
            .from('journey_items')
            .update({ ...pair.id, start_date: chosenDate })
            .eq('group_id', existingGroupId)
            .eq('lang', 'id'),
        ]);
        if (resEn.error) throw resEn.error;
        if (resId.error) throw resId.error;
        setFeedback(statusBox, `Milestone "${msTitleInput.value.trim()}" berhasil diperbarui!`);
      } else {
        const newGroupId = createUuid();
        const { error } = await supabase.from('journey_items').insert([
          { ...pair.en, start_date: chosenDate, step_number: '01', sort_order: 1, lang: 'en', group_id: newGroupId },
          { ...pair.id, start_date: chosenDate, step_number: '01', sort_order: 1, lang: 'id', group_id: newGroupId },
        ]);
        if (error) throw error;
        setFeedback(statusBox, `Milestone "${msTitleInput.value.trim()}" berhasil ditambahkan!`);
      }

      notifyLiveSiteUpdate('journey');
      await loadAllJourneyData();
    } catch (err) {
      setFeedback(statusBox, 'Gagal menyimpan milestone: ' + err.message, true);
    } finally {
      msSubmitBtn.disabled = false;
      msSubmitBtn.innerHTML = originalBtn;
    }
  });

  capForm.addEventListener('submit', async (event) => {
    event.preventDefault();
    const originalBtn = capSubmitBtn.innerHTML;
    capSubmitBtn.disabled = true;
    capSubmitBtn.innerHTML = '<span>Translating &amp; Saving...</span>';

    try {
      const tagsArray = capTagsInput.value
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean);

      const pair = await buildBilingualPair({
        title: capTitleInput.value.trim(),
      });

      const editId = capIdInput.value;
      const existingGroupId = capGroupIdInput.value;

      if (editId && existingGroupId) {
        const [resEn, resId] = await Promise.all([
          supabase
            .from('journey_capabilities')
            .update({ ...pair.en, description: '', tags: tagsArray })
            .eq('group_id', existingGroupId)
            .eq('lang', 'en'),
          supabase
            .from('journey_capabilities')
            .update({ ...pair.id, description: '', tags: tagsArray })
            .eq('group_id', existingGroupId)
            .eq('lang', 'id'),
        ]);
        if (resEn.error) throw resEn.error;
        if (resId.error) throw resId.error;
        setFeedback(statusBox, `Capability "${capTitleInput.value.trim()}" berhasil diperbarui!`);
      } else {
        const newGroupId = createUuid();
        const { error } = await supabase.from('journey_capabilities').insert([
          { ...pair.en, description: '', tags: tagsArray, sort_order: capabilities.length + 1, lang: 'en', group_id: newGroupId },
          { ...pair.id, description: '', tags: tagsArray, sort_order: capabilities.length + 1, lang: 'id', group_id: newGroupId },
        ]);
        if (error) throw error;
        setFeedback(statusBox, `Capability "${capTitleInput.value.trim()}" berhasil ditambahkan!`);
      }

      notifyLiveSiteUpdate('journey');
      await loadAllJourneyData();
    } catch (err) {
      setFeedback(statusBox, 'Gagal menyimpan capability: ' + err.message, true);
    } finally {
      capSubmitBtn.disabled = false;
      capSubmitBtn.innerHTML = originalBtn;
    }
  });
}