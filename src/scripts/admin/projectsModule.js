import { supabase } from '/src/lib/supabase.js';
import { fetchProjects } from '/src/data/siteData.js';
import {
  setFeedback,
  uploadStudioMedia,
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

const CATEGORY_PRESETS = [
  { key: 'web-systems', en: 'Web Systems', id: 'Sistem Web' },
  { key: 'ui-ux', en: 'UI/UX Design', id: 'Desain UI/UX' },
  { key: 'mobile-commerce', en: 'Mobile & Commerce', id: 'Mobile & Commerce' },
  { key: 'it-ops', en: 'IT Operations', id: 'Operasional IT' },
];

export async function renderProjectsModule(container) {
  if (!container) return;

  const categoryOptionsHtml = CATEGORY_PRESETS.map(
    (cat) => `<option value="${cat.key}">${cat.en}</option>`
  ).join('');

  container.innerHTML = `
    <section id="panel-projects">
      <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 mb-7 border-b" style="border-color: var(--border-hairline);">
        <div>
          <h1 class="text-xl sm:text-2xl font-extrabold tracking-tight" style="color: var(--text-primary);">
            Projects
          </h1>
          <p class="text-xs sm:text-[13px] mt-1" style="color: var(--text-muted);">
            Isi 1 bahasa saja &mdash; otomatis diterjemahkan (EN &harr; ID) &amp; tersinkron ke halaman utama.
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
            id="proj-add-new-btn"
            class="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 cursor-pointer transition-all shadow-sm"
          >
            <span>+ Add Project</span>
          </button>
        </div>
      </div>

      <div
        id="proj-status-box"
        role="status"
        aria-live="polite"
        class="hidden text-xs font-semibold px-4 py-3 rounded-xl border mb-6"
      ></div>

      <form
        id="proj-form"
        class="hidden mb-8 p-6 sm:p-8 rounded-2xl border bg-slate-50/70 dark:bg-white/[0.025] space-y-6"
        style="border-color: var(--border-hairline);"
      >
        <div class="flex items-center justify-between pb-4 border-b" style="border-color: var(--border-hairline);">
          <h2 id="proj-form-title" class="text-base font-extrabold" style="color: var(--text-primary);">
            New Project
          </h2>
          <button
            type="button"
            id="proj-form-cancel-top"
            class="text-xs font-semibold px-3 py-1.5 rounded-lg hover:bg-slate-200/70 dark:hover:bg-white/10 cursor-pointer"
            style="color: var(--text-muted);"
          >
            Close &#10005;
          </button>
        </div>

        <input type="hidden" id="proj-id-input" />
        <input type="hidden" id="proj-group-id-input" />
        <input type="hidden" id="proj-thumb-url-input" />

        <!-- Baris 1: Title, Category, Year -->
        <div class="grid grid-cols-1 sm:grid-cols-12 gap-5">
          <div class="sm:col-span-6">
            <label for="proj-title-input" class="block text-xs font-semibold mb-2.5" style="color: var(--text-primary);">
              Project Title *
            </label>
            <input
              type="text"
              id="proj-title-input"
              required
              placeholder="Contoh: Warung Tongseng Digital Ordering"
              class="w-full px-4 py-3 rounded-xl text-sm border outline-none bg-white dark:bg-white/[0.04] focus:border-blue-500"
              style="border-color: var(--border-hairline); color: var(--text-primary);"
            />
          </div>

          <div class="sm:col-span-4">
            <label for="proj-category-select" class="block text-xs font-semibold mb-2.5" style="color: var(--text-primary);">
              Category *
            </label>
            <select
              id="proj-category-select"
              class="w-full px-4 py-3 rounded-xl text-sm border outline-none bg-white dark:bg-slate-900 focus:border-blue-500 cursor-pointer"
              style="border-color: var(--border-hairline); color: var(--text-primary);"
            >
              ${categoryOptionsHtml}
            </select>
          </div>

          <div class="sm:col-span-2">
            <label for="proj-year-input" class="block text-xs font-semibold mb-2.5" style="color: var(--text-primary);">
              Year *
            </label>
            <input
              type="text"
              id="proj-year-input"
              required
              placeholder="2026"
              class="w-full px-4 py-3 rounded-xl text-sm border outline-none bg-white dark:bg-white/[0.04] focus:border-blue-500"
              style="border-color: var(--border-hairline); color: var(--text-primary);"
            />
          </div>
        </div>

        <!-- Baris 2: Description -->
        <div>
          <label for="proj-description-input" class="block text-xs font-semibold mb-2.5" style="color: var(--text-primary);">
            Description *
          </label>
          <textarea
            id="proj-description-input"
            rows="3"
            required
            placeholder="Jelaskan secara singkat tentang project ini..."
            class="w-full px-4 py-3 rounded-xl text-sm leading-relaxed border outline-none bg-white dark:bg-white/[0.04] focus:border-blue-500"
            style="border-color: var(--border-hairline); color: var(--text-primary);"
          ></textarea>
        </div>

        <!-- Baris 3: Tech Stack & Thumbnail -->
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-5">
          <div>
            <label for="proj-stack-input" class="block text-xs font-semibold mb-2.5" style="color: var(--text-primary);">
              Tech Stack <span class="font-normal" style="color: var(--text-muted);">(pisahkan dengan koma)</span>
            </label>
            <input
              type="text"
              id="proj-stack-input"
              placeholder="React, TypeScript, Tailwind CSS"
              class="w-full px-4 py-3 rounded-xl text-sm border outline-none bg-white dark:bg-white/[0.04] focus:border-blue-500"
              style="border-color: var(--border-hairline); color: var(--text-primary);"
            />
          </div>

          <div>
            <label for="proj-thumb-file" class="block text-xs font-semibold mb-2.5" style="color: var(--text-primary);">
              Thumbnail Image <span id="proj-thumb-status" class="font-normal" style="color: var(--text-muted);"></span>
            </label>
            <div
              class="flex items-center px-3.5 py-2 rounded-xl border bg-white dark:bg-white/[0.04]"
              style="border-color: var(--border-hairline);"
            >
              <input
                type="file"
                id="proj-thumb-file"
                accept="image/png,image/jpeg,image/webp"
                class="w-full text-xs file:mr-3 file:py-1.5 file:px-3.5 file:rounded-full file:border-0 file:text-xs file:font-semibold file:bg-blue-600/10 file:text-blue-600 hover:file:bg-blue-600/20 cursor-pointer"
                style="color: var(--text-secondary);"
              />
            </div>
          </div>
        </div>

        <!-- Baris 4: Links -->
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-5">
          <div>
            <label for="proj-demo-input" class="block text-xs font-semibold mb-2.5" style="color: var(--text-primary);">
              Live Demo URL <span class="font-normal" style="color: var(--text-muted);">(opsional)</span>
            </label>
            <input
              type="text"
              id="proj-demo-input"
              placeholder="https://..."
              class="w-full px-4 py-3 rounded-xl text-xs font-mono border outline-none bg-white dark:bg-white/[0.04] focus:border-blue-500"
              style="border-color: var(--border-hairline); color: var(--text-primary);"
            />
          </div>

          <div>
            <label for="proj-source-input" class="block text-xs font-semibold mb-2.5" style="color: var(--text-primary);">
              Source Code URL <span class="font-normal" style="color: var(--text-muted);">(opsional)</span>
            </label>
            <input
              type="text"
              id="proj-source-input"
              placeholder="https://github.com/..."
              class="w-full px-4 py-3 rounded-xl text-xs font-mono border outline-none bg-white dark:bg-white/[0.04] focus:border-blue-500"
              style="border-color: var(--border-hairline); color: var(--text-primary);"
            />
          </div>
        </div>

        <div class="pt-4 border-t flex items-center justify-end gap-3" style="border-color: var(--border-hairline);">
          <button
            type="button"
            id="proj-form-cancel"
            class="px-5 py-2.5 rounded-full text-xs font-semibold border cursor-pointer hover:bg-slate-100 dark:hover:bg-white/5"
            style="border-color: var(--border-hairline); color: var(--text-secondary);"
          >
            Cancel
          </button>
          <button
            type="submit"
            id="proj-form-submit"
            class="inline-flex items-center gap-1.5 px-6 py-2.5 rounded-full text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 cursor-pointer transition-all shadow-sm"
          >
            <span>Save Project</span>
            <span>&#10003;</span>
          </button>
        </div>
      </form>

      <div
        id="proj-empty-state"
        class="hidden text-center py-10 px-4 rounded-2xl border border-dashed"
        style="border-color: var(--border-hairline);"
      >
        <p class="text-sm font-bold mb-1" style="color: var(--text-primary);">
          Belum ada project di database
        </p>
        <p class="text-xs mb-4" style="color: var(--text-muted);">
          Klik tombol di bawah untuk mengimpor project bawaan (EN + ID) atau tambahkan project baru.
        </p>
        <button
          type="button"
          id="proj-import-defaults-btn"
          class="inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-bold border cursor-pointer hover:bg-blue-600/10"
          style="border-color: var(--accent-primary); color: var(--accent-primary);"
        >
          <span>Import Default Projects</span>
        </button>
      </div>

      <div id="proj-list" class="space-y-3.5"></div>
    </section>
  `;

  let currentProjects = [];

  const btnAdd = document.getElementById('proj-add-new-btn');
  const statusBox = document.getElementById('proj-status-box');
  const form = document.getElementById('proj-form');
  const formTitle = document.getElementById('proj-form-title');
  const btnCancel = document.getElementById('proj-form-cancel');
  const btnCancelTop = document.getElementById('proj-form-cancel-top');
  const btnSubmit = document.getElementById('proj-form-submit');
  const emptyState = document.getElementById('proj-empty-state');
  const btnImport = document.getElementById('proj-import-defaults-btn');
  const listEl = document.getElementById('proj-list');

  const idInput = document.getElementById('proj-id-input');
  const groupIdInput = document.getElementById('proj-group-id-input');
  const titleInput = document.getElementById('proj-title-input');
  const catSelect = document.getElementById('proj-category-select');
  const yearInput = document.getElementById('proj-year-input');
  const descInput = document.getElementById('proj-description-input');
  const stackInput = document.getElementById('proj-stack-input');
  const thumbFileInput = document.getElementById('proj-thumb-file');
  const thumbUrlInput = document.getElementById('proj-thumb-url-input');
  const thumbStatus = document.getElementById('proj-thumb-status');
  const demoInput = document.getElementById('proj-demo-input');
  const sourceInput = document.getElementById('proj-source-input');

  function closeForm() {
    form.classList.add('hidden');
    form.reset();
    idInput.value = '';
    groupIdInput.value = '';
    thumbUrlInput.value = '';
    thumbStatus.textContent = '';

    btnAdd.classList.remove('hidden');
    if (currentProjects.length > 0) {
      listEl.classList.remove('hidden');
      emptyState.classList.add('hidden');
    } else {
      listEl.classList.add('hidden');
      emptyState.classList.remove('hidden');
    }
  }

  function ensureCategoryOption(key, label) {
    if (!key) return;
    const exists = Array.from(catSelect.options).some((opt) => opt.value === key);
    if (!exists) {
      const opt = document.createElement('option');
      opt.value = key;
      opt.textContent = label || key;
      catSelect.appendChild(opt);
    }
  }

  function openForm(project = null) {
    statusBox.classList.add('hidden');
    form.classList.remove('hidden');

    listEl.classList.add('hidden');
    emptyState.classList.add('hidden');
    btnAdd.classList.add('hidden');

    if (project) {
      formTitle.textContent = 'Edit Project';
      idInput.value = project.id;
      groupIdInput.value = project.group_id || '';
      titleInput.value = project.title || '';
      const keyVal = project.category_key || 'web-systems';
      ensureCategoryOption(keyVal, project.category);
      catSelect.value = keyVal;
      yearInput.value = project.year || '2026';
      descInput.value = project.overview || project.summary || '';
      stackInput.value = Array.isArray(project.stack) ? project.stack.join(', ') : '';
      thumbUrlInput.value = project.thumbnail || '';
      thumbStatus.textContent = project.thumbnail ? '(gambar tersimpan)' : '';
      demoInput.value = project.demo_url || '';
      sourceInput.value = project.source_url || '';
    } else {
      formTitle.textContent = 'New Project';
      form.reset();
      idInput.value = '';
      groupIdInput.value = '';
      thumbUrlInput.value = '';
      thumbStatus.textContent = '';
      catSelect.value = 'web-systems';
      yearInput.value = '2026';
    }
    form.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }

  function renderList() {
    listEl.innerHTML = '';

    if (!currentProjects.length) {
      listEl.classList.add('hidden');
      emptyState.classList.remove('hidden');
      return;
    }
    emptyState.classList.add('hidden');
    listEl.classList.remove('hidden');

    currentProjects.forEach((proj) => {
      const card = document.createElement('div');
      card.className =
        'p-4 rounded-2xl border flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-slate-50/60 dark:bg-white/[0.02]';
      card.style.borderColor = 'var(--border-hairline)';

      const stackText = Array.isArray(proj.stack) ? proj.stack.join(' &bull; ') : '';

      card.innerHTML = `
        <div class="min-w-0 flex-1">
          <div class="flex flex-wrap items-center gap-2 mb-1">
            <span class="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-md" style="background: var(--accent-soft); color: var(--accent-primary);">
              ${proj.category || proj.category_key}
            </span>
            <span class="text-xs font-mono" style="color: var(--text-muted);">${proj.year}</span>
          </div>
          <h3 class="text-sm sm:text-base font-bold truncate" style="color: var(--text-primary);">${proj.title}</h3>
          <p class="text-xs line-clamp-1 mt-0.5" style="color: var(--text-secondary);">${proj.summary || proj.overview}</p>
          ${stackText ? `<p class="text-[11px] font-mono mt-1.5 truncate" style="color: var(--text-muted);">${stackText}</p>` : ''}
        </div>
        <div class="flex items-center gap-2 shrink-0">
          <button
            type="button"
            data-action="edit"
            data-id="${proj.id}"
            class="px-3.5 py-1.5 rounded-full text-xs font-semibold border cursor-pointer hover:bg-blue-600/10 transition-colors"
            style="border-color: var(--border-hairline); color: var(--text-primary);"
          >
            Edit
          </button>
          <button
            type="button"
            data-action="delete"
            data-id="${proj.id}"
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

  async function loadProjects() {
    closeForm();
    listEl.classList.remove('hidden');
    listEl.innerHTML = '<p class="text-xs py-4" style="color: var(--text-muted);">Loading projects...</p>';

    const { data, error } = await supabase
      .from('projects')
      .select('*')
      .eq('lang', 'en')
      .order('created_at', { ascending: false });

    if (error) {
      listEl.innerHTML = '';
      setFeedback(statusBox, 'Gagal memuat projects: ' + error.message, true);
      return;
    }

    currentProjects = data || [];
    renderList();
  }

  await loadProjects();

  btnAdd.addEventListener('click', () => openForm(null));
  btnCancel.addEventListener('click', closeForm);
  btnCancelTop.addEventListener('click', closeForm);

  btnImport.addEventListener('click', async () => {
    const originalText = btnImport.innerHTML;
    btnImport.disabled = true;
    btnImport.innerHTML = '<span>Importing...</span>';

    try {
      const [enDefaults, idDefaults] = await Promise.all([
        fetchProjects('en'),
        fetchProjects('id'),
      ]);

      const rowsToInsert = [];
      enDefaults.forEach((enItem, idx) => {
        const idItem = idDefaults[idx] || enItem;
        const pairGroupId = createUuid();

        rowsToInsert.push({
          group_id: pairGroupId,
          lang: 'en',
          sort_order: idx + 1,
          year: enItem.year || '2026',
          category_key: enItem.categoryKey || 'web-systems',
          category: enItem.category || 'Web Systems',
          role: enItem.role || '',
          title: enItem.title,
          summary: enItem.summary,
          overview: enItem.overview || enItem.summary,
          thumbnail: enItem.thumbnail || '',
          stack: Array.isArray(enItem.stack) ? enItem.stack : [],
          demo_url: enItem.demoUrl || '',
          source_url: enItem.sourceUrl || '',
        });

        rowsToInsert.push({
          group_id: pairGroupId,
          lang: 'id',
          sort_order: idx + 1,
          year: idItem.year || '2026',
          category_key: idItem.categoryKey || 'web-systems',
          category: idItem.category || 'Sistem Web',
          role: idItem.role || '',
          title: idItem.title,
          summary: idItem.summary,
          overview: idItem.overview || idItem.summary,
          thumbnail: idItem.thumbnail || '',
          stack: Array.isArray(idItem.stack) ? idItem.stack : [],
          demo_url: idItem.demoUrl || '',
          source_url: idItem.sourceUrl || '',
        });
      });

      const { error } = await supabase.from('projects').insert(rowsToInsert);
      if (error) throw error;

      notifyLiveSiteUpdate('projects');
      setFeedback(statusBox, `Berhasil mengimpor ${enDefaults.length} project bawaan (EN + ID).`);
      await loadProjects();
    } catch (err) {
      setFeedback(statusBox, 'Gagal impor project: ' + err.message, true);
    } finally {
      btnImport.disabled = false;
      btnImport.innerHTML = originalText;
    }
  });

  listEl.addEventListener('click', async (event) => {
    const btn = event.target.closest('button[data-action]');
    if (!btn) return;
    const action = btn.dataset.action;
    const id = btn.dataset.id;
    const targetProj = currentProjects.find((p) => p.id === id);
    if (!targetProj) return;

    if (action === 'edit') {
      openForm(targetProj);
    } else if (action === 'delete') {
      if (!window.confirm(`Hapus project "${targetProj.title}" beserta terjemahannya?`)) return;

      const deleteQuery = targetProj.group_id
        ? supabase.from('projects').delete().eq('group_id', targetProj.group_id)
        : supabase.from('projects').delete().eq('id', id);

      const { error } = await deleteQuery;
      if (error) {
        setFeedback(statusBox, 'Gagal menghapus project: ' + error.message, true);
        return;
      }

      notifyLiveSiteUpdate('projects');
      setFeedback(statusBox, `Project "${targetProj.title}" berhasil dihapus.`);
      await loadProjects();
    }
  });

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    const originalBtn = btnSubmit.innerHTML;
    btnSubmit.disabled = true;
    btnSubmit.innerHTML = '<span>Translating &amp; Saving...</span>';

    try {
      let thumbnailUrl = thumbUrlInput.value.trim();
      const file = thumbFileInput.files && thumbFileInput.files[0];

      if (file) {
        thumbnailUrl = await uploadStudioMedia('projects', file);
      }

      const stackArray = stackInput.value
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);

      const selectedKey = catSelect.value;
      const preset = CATEGORY_PRESETS.find((c) => c.key === selectedKey);
      const selectedLabel = catSelect.options[catSelect.selectedIndex]?.text || selectedKey;

      const pair = await buildBilingualPair({
        title: titleInput.value.trim(),
        description: descInput.value.trim(),
      });

      const enPayload = {
        title: pair.en.title,
        summary: pair.en.description,
        overview: pair.en.description,
        category_key: selectedKey,
        category: preset ? preset.en : selectedLabel,
      };

      const idPayload = {
        title: pair.id.title,
        summary: pair.id.description,
        overview: pair.id.description,
        category_key: selectedKey,
        category: preset ? preset.id : selectedLabel,
      };

      const sharedFields = {
        year: yearInput.value.trim(),
        sort_order: 1,
        stack: stackArray,
        thumbnail: thumbnailUrl,
        demo_url: demoInput.value.trim(),
        source_url: sourceInput.value.trim(),
      };

      const editId = idInput.value;
      const existingGroupId = groupIdInput.value;

      if (editId) {
        if (existingGroupId) {
          const [resEn, resId] = await Promise.all([
            supabase
              .from('projects')
              .update({ ...sharedFields, ...enPayload })
              .eq('group_id', existingGroupId)
              .eq('lang', 'en'),
            supabase
              .from('projects')
              .update({ ...sharedFields, ...idPayload })
              .eq('group_id', existingGroupId)
              .eq('lang', 'id'),
          ]);
          if (resEn.error) throw resEn.error;
          if (resId.error) throw resId.error;
        } else {
          const newGroupId = createUuid();
          const { error: updErr } = await supabase
            .from('projects')
            .update({ ...sharedFields, ...enPayload, group_id: newGroupId })
            .eq('id', editId);
          if (updErr) throw updErr;

          const { error: insErr } = await supabase
            .from('projects')
            .insert({ ...sharedFields, ...idPayload, lang: 'id', group_id: newGroupId });
          if (insErr) throw insErr;
        }
        setFeedback(statusBox, `Project "${titleInput.value.trim()}" berhasil diterjemahkan & diperbarui!`);
      } else {
        const newGroupId = createUuid();
        const { error } = await supabase.from('projects').insert([
          { ...sharedFields, ...enPayload, lang: 'en', group_id: newGroupId },
          { ...sharedFields, ...idPayload, lang: 'id', group_id: newGroupId },
        ]);
        if (error) throw error;
        setFeedback(statusBox, `Project "${titleInput.value.trim()}" berhasil diterjemahkan & ditambahkan!`);
      }

      notifyLiveSiteUpdate('projects');
      await loadProjects();
    } catch (err) {
      setFeedback(statusBox, 'Gagal menyimpan project: ' + err.message, true);
    } finally {
      btnSubmit.disabled = false;
      btnSubmit.innerHTML = originalBtn;
    }
  });
}