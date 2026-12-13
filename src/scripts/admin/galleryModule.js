import { supabase } from '/src/lib/supabase.js';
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

export async function renderGalleryModule(container) {
  if (!container) return;

  container.innerHTML = `
    <section id="panel-gallery">
      <!-- Header -->
      <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 mb-7 border-b" style="border-color: var(--border-hairline);">
        <div>
          <h1 class="text-xl sm:text-2xl font-extrabold tracking-tight" style="color: var(--text-primary);">
            Gallery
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
            id="gal-add-btn"
            class="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 cursor-pointer transition-all shadow-sm"
          >
            <span>+ Add Photo</span>
          </button>
        </div>
      </div>

      <!-- Status Banner -->
      <div
        id="gal-status-box"
        role="status"
        aria-live="polite"
        class="hidden text-xs font-semibold px-4 py-3 rounded-xl border mb-6"
      ></div>

      <!-- Form Tambah / Edit Gallery -->
      <form
        id="gal-form"
        class="hidden mb-8 p-6 sm:p-8 rounded-2xl border bg-slate-50/70 dark:bg-white/[0.025] space-y-6"
        style="border-color: var(--border-hairline);"
      >
        <div class="flex items-center justify-between pb-4 border-b" style="border-color: var(--border-hairline);">
          <h2 id="gal-form-title" class="text-base font-extrabold" style="color: var(--text-primary);">
            New Photo
          </h2>
          <button
            type="button"
            id="gal-cancel-top"
            class="text-xs font-semibold px-3 py-1.5 rounded-lg hover:bg-slate-200/70 dark:hover:bg-white/10 cursor-pointer"
            style="color: var(--text-muted);"
          >
            Close &#10005;
          </button>
        </div>

        <input type="hidden" id="gal-id-input" />
        <input type="hidden" id="gal-group-id-input" />
        <input type="hidden" id="gal-image-url-input" />

        <!-- Baris 1: Title & Photo Upload -->
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-5">
          <div>
            <label for="gal-title-input" class="block text-xs font-semibold mb-2.5" style="color: var(--text-primary);">
              Photo Title *
            </label>
            <input
              type="text"
              id="gal-title-input"
              required
              placeholder="Contoh: Studio Desk & Setup"
              class="w-full px-4 py-3 rounded-xl text-sm border outline-none bg-white dark:bg-white/[0.04] focus:border-blue-500"
              style="border-color: var(--border-hairline); color: var(--text-primary);"
            />
          </div>

          <div>
            <label for="gal-image-file" class="block text-xs font-semibold mb-2.5" style="color: var(--text-primary);">
              Photo File * <span id="gal-image-status" class="font-normal" style="color: var(--text-muted);"></span>
            </label>
            <div
              class="flex items-center px-3.5 py-2 rounded-xl border bg-white dark:bg-white/[0.04]"
              style="border-color: var(--border-hairline);"
            >
              <input
                type="file"
                id="gal-image-file"
                accept="image/png,image/jpeg,image/webp"
                class="w-full text-xs file:mr-3 file:py-1.5 file:px-3.5 file:rounded-full file:border-0 file:text-xs file:font-semibold file:bg-blue-600/10 file:text-blue-600 hover:file:bg-blue-600/20 cursor-pointer"
                style="color: var(--text-secondary);"
              />
            </div>
          </div>
        </div>

        <!-- Baris 2: Caption -->
        <div>
          <label for="gal-caption-input" class="block text-xs font-semibold mb-2.5" style="color: var(--text-primary);">
            Caption *
          </label>
          <textarea
            id="gal-caption-input"
            rows="3"
            required
            placeholder="Ceritakan momen atau detail foto ini..."
            class="w-full px-4 py-3 rounded-xl text-sm leading-relaxed border outline-none bg-white dark:bg-white/[0.04] focus:border-blue-500"
            style="border-color: var(--border-hairline); color: var(--text-primary);"
          ></textarea>
        </div>

        <div class="pt-4 border-t flex items-center justify-end gap-3" style="border-color: var(--border-hairline);">
          <button
            type="button"
            id="gal-cancel-btn"
            class="px-5 py-2.5 rounded-full text-xs font-semibold border cursor-pointer hover:bg-slate-100 dark:hover:bg-white/5"
            style="border-color: var(--border-hairline); color: var(--text-secondary);"
          >
            Cancel
          </button>
          <button
            type="submit"
            id="gal-submit-btn"
            class="inline-flex items-center gap-1.5 px-6 py-2.5 rounded-full text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 cursor-pointer transition-all shadow-sm"
          >
            <span>Save Photo</span>
            <span>&#10003;</span>
          </button>
        </div>
      </form>

      <!-- Empty State -->
      <div
        id="gal-empty-state"
        class="hidden text-center py-12 px-4 rounded-2xl border border-dashed"
        style="border-color: var(--border-hairline);"
      >
        <p class="text-sm font-bold mb-1" style="color: var(--text-primary);">
          Belum ada foto di Gallery
        </p>
        <p class="text-xs" style="color: var(--text-muted);">
          Klik tombol "+ Add Photo" di kanan atas untuk menambahkan foto baru.
        </p>
      </div>

      <!-- List Container -->
      <div id="gal-list" class="space-y-3.5"></div>
    </section>
  `;

  let currentItems = [];

  const btnAdd = document.getElementById('gal-add-btn');
  const statusBox = document.getElementById('gal-status-box');
  const form = document.getElementById('gal-form');
  const formTitle = document.getElementById('gal-form-title');
  const btnCancel = document.getElementById('gal-cancel-btn');
  const btnCancelTop = document.getElementById('gal-cancel-top');
  const btnSubmit = document.getElementById('gal-submit-btn');
  const emptyState = document.getElementById('gal-empty-state');
  const listEl = document.getElementById('gal-list');

  const idInput = document.getElementById('gal-id-input');
  const groupIdInput = document.getElementById('gal-group-id-input');
  const titleInput = document.getElementById('gal-title-input');
  const imageUrlInput = document.getElementById('gal-image-url-input');
  const imageFileInput = document.getElementById('gal-image-file');
  const imageStatus = document.getElementById('gal-image-status');
  const captionInput = document.getElementById('gal-caption-input');

  function closeForm() {
    form.classList.add('hidden');
    form.reset();
    idInput.value = '';
    groupIdInput.value = '';
    imageUrlInput.value = '';
    imageStatus.textContent = '';

    btnAdd.classList.remove('hidden');
    if (currentItems.length > 0) {
      listEl.classList.remove('hidden');
      emptyState.classList.add('hidden');
    } else {
      listEl.classList.add('hidden');
      emptyState.classList.remove('hidden');
    }
  }

  function openForm(item = null) {
    statusBox.classList.add('hidden');
    form.classList.remove('hidden');

    listEl.classList.add('hidden');
    emptyState.classList.add('hidden');
    btnAdd.classList.add('hidden');

    if (item) {
      formTitle.textContent = 'Edit Photo';
      idInput.value = item.id;
      groupIdInput.value = item.group_id || '';
      titleInput.value = item.title || '';
      imageUrlInput.value = item.image_url || '';
      imageStatus.textContent = item.image_url ? '(foto tersimpan)' : '';
      captionInput.value = item.caption || '';
    } else {
      formTitle.textContent = 'New Photo';
      form.reset();
      idInput.value = '';
      groupIdInput.value = '';
      imageUrlInput.value = '';
      imageStatus.textContent = '';
    }
    form.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }

  function renderList() {
    listEl.innerHTML = '';

    if (!currentItems.length) {
      listEl.classList.add('hidden');
      emptyState.classList.remove('hidden');
      return;
    }

    emptyState.classList.add('hidden');
    listEl.classList.remove('hidden');

    currentItems.forEach((item) => {
      const card = document.createElement('div');
      card.className =
        'p-4 rounded-2xl border flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-slate-50/60 dark:bg-white/[0.02]';
      card.style.borderColor = 'var(--border-hairline)';

      card.innerHTML = `
        <div class="flex items-center gap-4 min-w-0 flex-1">
          ${
            item.image_url
              ? `<img src="${item.image_url}" alt="${item.title || 'Gallery photo'}" class="w-16 h-12 rounded-xl object-cover shrink-0 border" style="border-color: var(--border-hairline);" />`
              : `<div class="w-16 h-12 rounded-xl flex items-center justify-center text-[10px] font-bold shrink-0 border" style="border-color: var(--border-hairline); color: var(--text-muted);">NO IMG</div>`
          }
          <div class="min-w-0 flex-1">
            <h3 class="text-sm sm:text-base font-bold truncate" style="color: var(--text-primary);">${item.title || 'Untitled'}</h3>
            <p class="text-xs line-clamp-1 mt-0.5" style="color: var(--text-secondary);">${item.caption || ''}</p>
          </div>
        </div>
        <div class="flex items-center gap-2 shrink-0">
          <button
            type="button"
            data-action="edit"
            data-id="${item.id}"
            class="px-3.5 py-1.5 rounded-full text-xs font-semibold border cursor-pointer hover:bg-blue-600/10 transition-colors"
            style="border-color: var(--border-hairline); color: var(--text-primary);"
          >
            Edit
          </button>
          <button
            type="button"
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
  }

  async function loadGalleryItems() {
    listEl.classList.remove('hidden');
    listEl.innerHTML = '<p class="text-xs py-4" style="color: var(--text-muted);">Loading gallery...</p>';

    try {
      const { data, error } = await supabase
        .from('gallery')
        .select('*')
        .eq('lang', 'en');

      if (error) {
        listEl.innerHTML = '';
        setFeedback(statusBox, 'Gagal memuat gallery: ' + error.message, true);
        currentItems = [];
        renderList();
        closeForm();
        return;
      }

      currentItems = Array.isArray(data) ? data : [];
      renderList();
      closeForm();
    } catch (err) {
      listEl.innerHTML = '';
      setFeedback(statusBox, 'Error memuat gallery: ' + err.message, true);
      currentItems = [];
      renderList();
      closeForm();
    }
  }

  await loadGalleryItems();

  btnAdd.addEventListener('click', () => openForm(null));
  btnCancel.addEventListener('click', closeForm);
  btnCancelTop.addEventListener('click', closeForm);

  listEl.addEventListener('click', async (event) => {
    const btn = event.target.closest('button[data-action]');
    if (!btn) return;
    const { action, id } = btn.dataset;
    const target = currentItems.find((g) => g.id === id);
    if (!target) return;

    if (action === 'edit') {
      openForm(target);
    } else if (action === 'delete') {
      if (!window.confirm(`Hapus foto "${target.title || 'ini'}" beserta terjemahannya?`)) return;

      const query = target.group_id
        ? supabase.from('gallery').delete().eq('group_id', target.group_id)
        : supabase.from('gallery').delete().eq('id', id);

      const { error } = await query;
      if (error) {
        setFeedback(statusBox, 'Gagal menghapus foto: ' + error.message, true);
        return;
      }

      notifyLiveSiteUpdate('gallery');
      setFeedback(statusBox, 'Foto berhasil dihapus dari gallery.');
      await loadGalleryItems();
    }
  });

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    const originalBtn = btnSubmit.innerHTML;
    btnSubmit.disabled = true;
    btnSubmit.innerHTML = '<span>Translating &amp; Saving...</span>';

    try {
      let imageUrl = imageUrlInput.value.trim();
      const file = imageFileInput.files && imageFileInput.files[0];

      if (file) {
        imageUrl = await uploadStudioMedia('gallery', file);
      }

      if (!imageUrl) {
        throw new Error('Silakan pilih file foto terlebih dahulu.');
      }

      const pair = await buildBilingualPair({
        title: titleInput.value.trim(),
        description: captionInput.value.trim(),
      });

      const enPayload = {
        title: pair.en.title,
        caption: pair.en.description,
        image_url: imageUrl,
      };

      const idPayload = {
        title: pair.id.title,
        caption: pair.id.description,
        image_url: imageUrl,
      };

      const editId = idInput.value;
      const existingGroupId = groupIdInput.value;

      if (editId && existingGroupId) {
        const [resEn, resId] = await Promise.all([
          supabase
            .from('gallery')
            .update(enPayload)
            .eq('group_id', existingGroupId)
            .eq('lang', 'en'),
          supabase
            .from('gallery')
            .update(idPayload)
            .eq('group_id', existingGroupId)
            .eq('lang', 'id'),
        ]);
        if (resEn.error) throw resEn.error;
        if (resId.error) throw resId.error;
        setFeedback(statusBox, 'Foto berhasil diterjemahkan & diperbarui!');
      } else {
        const newGroupId = createUuid();
        const { error } = await supabase.from('gallery').insert([
          { ...enPayload, lang: 'en', group_id: newGroupId },
          { ...idPayload, lang: 'id', group_id: newGroupId },
        ]);
        if (error) throw error;
        setFeedback(statusBox, 'Foto berhasil diterjemahkan & ditambahkan ke Gallery!');
      }

      notifyLiveSiteUpdate('gallery');
      await loadGalleryItems();
    } catch (err) {
      setFeedback(statusBox, 'Gagal menyimpan foto: ' + err.message, true);
    } finally {
      btnSubmit.disabled = false;
      btnSubmit.innerHTML = originalBtn;
    }
  });
}