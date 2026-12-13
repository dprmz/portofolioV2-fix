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

export async function renderCertificatesModule(container) {
  if (!container) return;

  container.innerHTML = `
    <section id="panel-certificates">
      <!-- Header -->
      <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 mb-7 border-b" style="border-color: var(--border-hairline);">
        <div>
          <h1 class="text-xl sm:text-2xl font-extrabold tracking-tight" style="color: var(--text-primary);">
            Certificates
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
            id="cert-add-btn"
            class="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 cursor-pointer transition-all shadow-sm"
          >
            <span>+ Add Certificate</span>
          </button>
        </div>
      </div>

      <!-- Status Banner -->
      <div
        id="cert-status-box"
        role="status"
        aria-live="polite"
        class="hidden text-xs font-semibold px-4 py-3 rounded-xl border mb-6"
      ></div>

      <!-- Form Tambah / Edit Certificate -->
      <form
        id="cert-form"
        class="hidden mb-8 p-6 sm:p-8 rounded-2xl border bg-slate-50/70 dark:bg-white/[0.025] space-y-6"
        style="border-color: var(--border-hairline);"
      >
        <div class="flex items-center justify-between pb-4 border-b" style="border-color: var(--border-hairline);">
          <h2 id="cert-form-title" class="text-base font-extrabold" style="color: var(--text-primary);">
            New Certificate
          </h2>
          <button
            type="button"
            id="cert-cancel-top"
            class="text-xs font-semibold px-3 py-1.5 rounded-lg hover:bg-slate-200/70 dark:hover:bg-white/10 cursor-pointer"
            style="color: var(--text-muted);"
          >
            Close &#10005;
          </button>
        </div>

        <input type="hidden" id="cert-id-input" />
        <input type="hidden" id="cert-group-id-input" />
        <input type="hidden" id="cert-image-url-input" />

        <!-- Baris 1: Gambar & Link Google Drive -->
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-5">
          <div>
            <label for="cert-image-file" class="block text-xs font-semibold mb-2.5" style="color: var(--text-primary);">
              Certificate Image * <span id="cert-image-status" class="font-normal" style="color: var(--text-muted);"></span>
            </label>
            <div
              class="flex items-center px-3.5 py-2 rounded-xl border bg-white dark:bg-white/[0.04]"
              style="border-color: var(--border-hairline);"
            >
              <input
                type="file"
                id="cert-image-file"
                accept="image/png,image/jpeg,image/webp"
                class="w-full text-xs file:mr-3 file:py-1.5 file:px-3.5 file:rounded-full file:border-0 file:text-xs file:font-semibold file:bg-blue-600/10 file:text-blue-600 hover:file:bg-blue-600/20 cursor-pointer"
                style="color: var(--text-secondary);"
              />
            </div>
          </div>

          <div>
            <label for="cert-drive-input" class="block text-xs font-semibold mb-2.5" style="color: var(--text-primary);">
              Google Drive Link *
            </label>
            <input
              type="url"
              id="cert-drive-input"
              required
              placeholder="https://drive.google.com/file/d/..."
              class="w-full px-4 py-3 rounded-xl text-xs font-mono border outline-none bg-white dark:bg-white/[0.04] focus:border-blue-500"
              style="border-color: var(--border-hairline); color: var(--text-primary);"
            />
          </div>
        </div>

        <!-- Baris 2: Description -->
        <div>
          <label for="cert-desc-input" class="block text-xs font-semibold mb-2.5" style="color: var(--text-primary);">
            Description *
          </label>
          <textarea
            id="cert-desc-input"
            rows="3"
            required
            placeholder="Tulis deskripsi sertifikat (misal: Sertifikat Magang Dukungan TI di Kementerian Pertahanan)..."
            class="w-full px-4 py-3 rounded-xl text-sm leading-relaxed border outline-none bg-white dark:bg-white/[0.04] focus:border-blue-500"
            style="border-color: var(--border-hairline); color: var(--text-primary);"
          ></textarea>
        </div>

        <div class="pt-4 border-t flex items-center justify-end gap-3" style="border-color: var(--border-hairline);">
          <button
            type="button"
            id="cert-cancel-btn"
            class="px-5 py-2.5 rounded-full text-xs font-semibold border cursor-pointer hover:bg-slate-100 dark:hover:bg-white/5"
            style="border-color: var(--border-hairline); color: var(--text-secondary);"
          >
            Cancel
          </button>
          <button
            type="submit"
            id="cert-submit-btn"
            class="inline-flex items-center gap-1.5 px-6 py-2.5 rounded-full text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 cursor-pointer transition-all shadow-sm"
          >
            <span>Save Certificate</span>
            <span>&#10003;</span>
          </button>
        </div>
      </form>

      <!-- Empty State -->
      <div
        id="cert-empty-state"
        class="hidden text-center py-12 px-4 rounded-2xl border border-dashed"
        style="border-color: var(--border-hairline);"
      >
        <p class="text-sm font-bold mb-1" style="color: var(--text-primary);">
          Belum ada sertifikat di database
        </p>
        <p class="text-xs" style="color: var(--text-muted);">
          Klik tombol "+ Add Certificate" di kanan atas untuk menambahkan sertifikat baru.
        </p>
      </div>

      <!-- List Container -->
      <div id="cert-list" class="space-y-3.5"></div>
    </section>
  `;

  let currentCerts = [];

  const btnAdd = document.getElementById('cert-add-btn');
  const statusBox = document.getElementById('cert-status-box');
  const form = document.getElementById('cert-form');
  const formTitle = document.getElementById('cert-form-title');
  const btnCancel = document.getElementById('cert-cancel-btn');
  const btnCancelTop = document.getElementById('cert-cancel-top');
  const btnSubmit = document.getElementById('cert-submit-btn');
  const emptyState = document.getElementById('cert-empty-state');
  const listEl = document.getElementById('cert-list');

  const idInput = document.getElementById('cert-id-input');
  const groupIdInput = document.getElementById('cert-group-id-input');
  const imageUrlInput = document.getElementById('cert-image-url-input');
  const imageFileInput = document.getElementById('cert-image-file');
  const imageStatus = document.getElementById('cert-image-status');
  const driveInput = document.getElementById('cert-drive-input');
  const descInput = document.getElementById('cert-desc-input');

  function makeShortTitle(text) {
    const clean = (text || '').trim();
    if (clean.length <= 65) return clean;
    return clean.slice(0, 62).trim() + '...';
  }

  function closeForm() {
    form.classList.add('hidden');
    form.reset();
    idInput.value = '';
    groupIdInput.value = '';
    imageUrlInput.value = '';
    imageStatus.textContent = '';

    btnAdd.classList.remove('hidden');
    if (currentCerts.length > 0) {
      listEl.classList.remove('hidden');
      emptyState.classList.add('hidden');
    } else {
      listEl.classList.add('hidden');
      emptyState.classList.remove('hidden');
    }
  }

  function openForm(cert = null) {
    statusBox.classList.add('hidden');
    form.classList.remove('hidden');

    listEl.classList.add('hidden');
    emptyState.classList.add('hidden');
    btnAdd.classList.add('hidden');

    if (cert) {
      formTitle.textContent = 'Edit Certificate';
      idInput.value = cert.id;
      groupIdInput.value = cert.group_id || '';
      imageUrlInput.value = cert.image_url || '';
      imageStatus.textContent = cert.image_url ? '(gambar tersimpan)' : '';
      driveInput.value = cert.drive_url || '';
      descInput.value = cert.description || '';
    } else {
      formTitle.textContent = 'New Certificate';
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

    if (!currentCerts.length) {
      listEl.classList.add('hidden');
      emptyState.classList.remove('hidden');
      return;
    }

    emptyState.classList.add('hidden');
    listEl.classList.remove('hidden');

    currentCerts.forEach((cert) => {
      const card = document.createElement('div');
      card.className =
        'p-4 rounded-2xl border flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-slate-50/60 dark:bg-white/[0.02]';
      card.style.borderColor = 'var(--border-hairline)';

      card.innerHTML = `
        <div class="flex items-center gap-4 min-w-0 flex-1">
          ${
            cert.image_url
              ? `<img src="${cert.image_url}" alt="Certificate preview" class="w-16 h-12 rounded-xl object-cover shrink-0 border" style="border-color: var(--border-hairline);" />`
              : `<div class="w-16 h-12 rounded-xl flex items-center justify-center text-[10px] font-bold shrink-0 border" style="border-color: var(--border-hairline); color: var(--text-muted);">NO IMG</div>`
          }
          <div class="min-w-0 flex-1">
            <p class="text-xs sm:text-sm font-semibold line-clamp-2" style="color: var(--text-primary);">${cert.description || cert.title || ''}</p>
            ${
              cert.drive_url
                ? `<a href="${cert.drive_url}" target="_blank" rel="noopener noreferrer" class="inline-block text-[11px] font-mono mt-1 truncate max-w-full hover:underline" style="color: var(--accent-primary);">${cert.drive_url} &#8599;</a>`
                : ''
            }
          </div>
        </div>
        <div class="flex items-center gap-2 shrink-0">
          <button
            type="button"
            data-action="edit"
            data-id="${cert.id}"
            class="px-3.5 py-1.5 rounded-full text-xs font-semibold border cursor-pointer hover:bg-blue-600/10 transition-colors"
            style="border-color: var(--border-hairline); color: var(--text-primary);"
          >
            Edit
          </button>
          <button
            type="button"
            data-action="delete"
            data-id="${cert.id}"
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

  async function loadCertificates() {
    listEl.classList.remove('hidden');
    listEl.innerHTML = '<p class="text-xs py-4" style="color: var(--text-muted);">Loading certificates...</p>';

    try {
      const { data, error } = await supabase
        .from('certificates')
        .select('*')
        .eq('lang', 'en');

      if (error) {
        listEl.innerHTML = '';
        setFeedback(statusBox, 'Gagal memuat certificates: ' + error.message, true);
        currentCerts = [];
        renderList();
        closeForm();
        return;
      }

      currentCerts = Array.isArray(data) ? data : [];
      renderList();
      closeForm();
    } catch (err) {
      listEl.innerHTML = '';
      setFeedback(statusBox, 'Error memuat certificates: ' + err.message, true);
      currentCerts = [];
      renderList();
      closeForm();
    }
  }

  await loadCertificates();

  btnAdd.addEventListener('click', () => openForm(null));
  btnCancel.addEventListener('click', closeForm);
  btnCancelTop.addEventListener('click', closeForm);

  listEl.addEventListener('click', async (event) => {
    const btn = event.target.closest('button[data-action]');
    if (!btn) return;
    const { action, id } = btn.dataset;
    const target = currentCerts.find((c) => c.id === id);
    if (!target) return;

    if (action === 'edit') {
      openForm(target);
    } else if (action === 'delete') {
      if (!window.confirm('Hapus sertifikat ini beserta terjemahannya?')) return;

      const query = target.group_id
        ? supabase.from('certificates').delete().eq('group_id', target.group_id)
        : supabase.from('certificates').delete().eq('id', id);

      const { error } = await query;
      if (error) {
        setFeedback(statusBox, 'Gagal menghapus sertifikat: ' + error.message, true);
        return;
      }

      notifyLiveSiteUpdate('certificates');
      setFeedback(statusBox, 'Sertifikat berhasil dihapus.');
      await loadCertificates();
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
        imageUrl = await uploadStudioMedia('certificates', file);
      }

      if (!imageUrl) {
        throw new Error('Silakan pilih gambar sertifikat terlebih dahulu.');
      }

      const descText = descInput.value.trim();
      const driveUrl = driveInput.value.trim();

      const pair = await buildBilingualPair({
        description: descText,
      });

      const enPayload = {
        title: makeShortTitle(pair.en.description),
        description: pair.en.description,
        image_url: imageUrl,
        drive_url: driveUrl,
      };

      const idPayload = {
        title: makeShortTitle(pair.id.description),
        description: pair.id.description,
        image_url: imageUrl,
        drive_url: driveUrl,
      };

      const editId = idInput.value;
      const existingGroupId = groupIdInput.value;

      if (editId && existingGroupId) {
        const [resEn, resId] = await Promise.all([
          supabase
            .from('certificates')
            .update(enPayload)
            .eq('group_id', existingGroupId)
            .eq('lang', 'en'),
          supabase
            .from('certificates')
            .update(idPayload)
            .eq('group_id', existingGroupId)
            .eq('lang', 'id'),
        ]);
        if (resEn.error) throw resEn.error;
        if (resId.error) throw resId.error;
        setFeedback(statusBox, 'Sertifikat berhasil diterjemahkan & diperbarui!');
      } else {
        const newGroupId = createUuid();
        const { error } = await supabase.from('certificates').insert([
          { ...enPayload, lang: 'en', group_id: newGroupId },
          { ...idPayload, lang: 'id', group_id: newGroupId },
        ]);
        if (error) throw error;
        setFeedback(statusBox, 'Sertifikat berhasil diterjemahkan & ditambahkan!');
      }

      notifyLiveSiteUpdate('certificates');
      await loadCertificates();
    } catch (err) {
      setFeedback(statusBox, 'Gagal menyimpan sertifikat: ' + err.message, true);
    } finally {
      btnSubmit.disabled = false;
      btnSubmit.innerHTML = originalBtn;
    }
  });
}