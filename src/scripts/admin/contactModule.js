import { supabase } from '/src/lib/supabase.js';
import { fetchContact } from '/src/data/siteData.js';
import {
  setFeedback,
  notifyLiveSiteUpdate,
  buildBilingualPair,
} from '/src/scripts/admin/adminUtils.js';

function normalizeLinks(rawLinks) {
  if (!Array.isArray(rawLinks)) return [];
  return rawLinks
    .map((item) => {
      if (!item || typeof item !== 'object') return null;
      return {
        label: String(item.label || '').trim(),
        href: String(item.href || '').trim(),
      };
    })
    .filter((item) => item && item.label && item.href);
}

/**
 * Normalisasi nomor menjadi format +62-812-3456-7890 (atau kode negara lain)
 */
function formatInternationalPhone(rawValue, countryCode = '+62') {
  const cleanedCode = String(countryCode || '+62').startsWith('+')
    ? String(countryCode || '+62')
    : '+' + String(countryCode || '62').replace(/\D/g, '');

  const codeDigits = cleanedCode.replace(/\D/g, '') || '62';
  let digits = String(rawValue || '').replace(/\D/g, '');

  if (!digits) return '';

  // Jika user mengetik awalan 0 (mis. 081234567890), ganti awalan 0 dengan kode negara
  if (digits.startsWith('0')) {
    digits = codeDigits + digits.slice(1);
  } else if (!digits.startsWith(codeDigits) && digits.length <= 12) {
    // Jika user mengetik langsung nomor lokal tanpa kode negara (mis. 81234567890)
    digits = codeDigits + digits;
  }

  // Pisahkan kode negara dan nomor lokal
  let nationalDigits = digits;
  let activeCode = '+' + codeDigits;

  if (digits.startsWith(codeDigits)) {
    nationalDigits = digits.slice(codeDigits.length);
  } else if (digits.length > 2) {
    activeCode = '+' + digits.slice(0, 2);
    nationalDigits = digits.slice(2);
  }

  // Kelompokkan nomor lokal dengan tanda '-' (3-4-4 atau per 4 digit)
  const parts = [];
  if (nationalDigits.length > 0) {
    parts.push(nationalDigits.slice(0, 3));
    if (nationalDigits.length > 3) {
      parts.push(nationalDigits.slice(3, 7));
    }
    if (nationalDigits.length > 7) {
      parts.push(nationalDigits.slice(7));
    }
  }

  return parts.length > 0 ? `${activeCode}-${parts.join('-')}` : `${activeCode}-`;
}

function parseWhatsappInput(rawWa) {
  const trimmed = String(rawWa || '').trim();
  if (!trimmed) {
    return { countryCode: '+62', formatted: '' };
  }

  // Jika tersimpan berupa URL wa.me/62812...
  const waLinkMatch = trimmed.match(/wa\.me\/(\d+)/i);
  const rawSource = waLinkMatch ? '+' + waLinkMatch[1] : trimmed;

  const codeMatch = rawSource.match(/^\+\d{1,4}/);
  const detectedCode = codeMatch ? codeMatch[0] : '+62';

  return {
    countryCode: detectedCode,
    formatted: formatInternationalPhone(rawSource, detectedCode),
  };
}

export async function renderContactModule(container) {
  if (!container) return;

  container.innerHTML = `
    <section id="panel-contact">
      <!-- Header -->
      <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 mb-7 border-b" style="border-color: var(--border-hairline);">
        <div>
          <h1 class="text-xl sm:text-2xl font-extrabold tracking-tight" style="color: var(--text-primary);">
            Contact &amp; Links
          </h1>
          <p class="text-xs sm:text-[13px] mt-1" style="color: var(--text-muted);">
            Isi Callout dalam 1 bahasa saja &mdash; otomatis diterjemahkan (EN &harr; ID) &amp; tersinkron ke halaman utama.
          </p>
        </div>

        <span
          class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[11px] font-bold self-start sm:self-auto"
          style="background: var(--accent-soft); color: var(--accent-primary);"
        >
          <span>&#10022; Auto-Translate EN &harr; ID</span>
        </span>
      </div>

      <form id="contact-cms-form" class="space-y-6">
        <!-- Callout -->
        <div>
          <label for="contact-callout-input" class="block text-xs font-semibold mb-2.5" style="color: var(--text-primary);">
            Contact Callout *
          </label>
          <textarea
            id="contact-callout-input"
            rows="3"
            required
            placeholder="Contoh: Open for full-stack roles, product collaborations, and engineering conversations."
            class="w-full px-4 py-3 rounded-2xl text-sm leading-relaxed border outline-none bg-slate-50/70 dark:bg-white/[0.03] focus:border-blue-500"
            style="border-color: var(--border-hairline); color: var(--text-primary);"
          ></textarea>
        </div>

        <!-- Baris 1: Email & WhatsApp -->
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-5">
          <div>
            <label for="contact-email-input" class="block text-xs font-semibold mb-2.5" style="color: var(--text-primary);">
              Email Address *
            </label>
            <input
              type="email"
              id="contact-email-input"
              required
              placeholder="nama@domain.com"
              class="w-full px-4 py-3 rounded-xl text-sm border outline-none bg-slate-50/70 dark:bg-white/[0.03] focus:border-blue-500"
              style="border-color: var(--border-hairline); color: var(--text-primary);"
            />
          </div>

          <div>
            <label for="contact-whatsapp-input" class="block text-xs font-semibold mb-2.5" style="color: var(--text-primary);">
              WhatsApp Number
            </label>
            <div class="flex items-center gap-2">
              <select
                id="contact-wa-code"
                aria-label="Country code"
                class="px-3 py-3 rounded-xl text-xs sm:text-sm font-semibold border outline-none bg-slate-50/70 dark:bg-white/[0.03] focus:border-blue-500 shrink-0 cursor-pointer"
                style="border-color: var(--border-hairline); color: var(--text-primary);"
              >
                <option value="+62">+62 (ID)</option>
                <option value="+60">+60 (MY)</option>
                <option value="+65">+65 (SG)</option>
                <option value="+1">+1 (US)</option>
                <option value="+81">+81 (JP)</option>
                <option value="+44">+44 (UK)</option>
              </select>

              <input
                type="tel"
                id="contact-whatsapp-input"
                placeholder="+62-812-3456-7890"
                class="w-full px-4 py-3 rounded-xl text-sm border outline-none bg-slate-50/70 dark:bg-white/[0.03] focus:border-blue-500 tabular-nums"
                style="border-color: var(--border-hairline); color: var(--text-primary);"
              />
            </div>
          </div>
        </div>

        <!-- Baris 2: CV / Resume URL -->
        <div>
          <label for="contact-cv-input" class="block text-xs font-semibold mb-2.5" style="color: var(--text-primary);">
            CV / Resume URL
          </label>
          <input
            type="url"
            id="contact-cv-input"
            placeholder="https://drive.google.com/..."
            class="w-full px-4 py-3 rounded-xl text-sm border outline-none bg-slate-50/70 dark:bg-white/[0.03] focus:border-blue-500"
            style="border-color: var(--border-hairline); color: var(--text-primary);"
          />
        </div>

        <!-- Social / External Links -->
        <div
          class="p-5 sm:p-6 rounded-2xl border bg-slate-50/60 dark:bg-white/[0.02] space-y-4"
          style="border-color: var(--border-hairline);"
        >
          <div class="flex items-center justify-between gap-3">
            <div>
              <h2 class="text-sm font-extrabold" style="color: var(--text-primary);">
                Social &amp; Profile Links
              </h2>
              <p class="text-xs mt-0.5" style="color: var(--text-muted);">
                Tautan tambahan seperti GitHub, LinkedIn, Instagram, atau X.
              </p>
            </div>
            <button
              type="button"
              id="contact-add-link-btn"
              class="px-3.5 py-1.5 rounded-full text-xs font-bold border cursor-pointer hover:bg-blue-600/10 transition-colors shrink-0"
              style="border-color: var(--border-hairline); color: var(--accent-primary);"
            >
              + Add Link
            </button>
          </div>

          <div id="contact-links-list" class="space-y-3"></div>
        </div>

        <!-- Status Banner -->
        <div
          id="contact-save-status"
          role="status"
          aria-live="polite"
          class="hidden text-xs font-semibold px-4 py-3 rounded-2xl border"
        ></div>

        <!-- Action Bar -->
        <div class="pt-2 flex flex-wrap items-center justify-between gap-3">
          <span class="text-xs" style="color: var(--text-muted);">
            Otomatis memperbarui section Contact di halaman utama (EN &amp; ID).
          </span>
          <button
            type="submit"
            id="contact-save-btn"
            class="inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-xs sm:text-sm font-bold text-white bg-blue-600 hover:bg-blue-700 cursor-pointer transition-all shadow-sm"
          >
            <span>Save Changes</span>
            <span>&#10003;</span>
          </button>
        </div>
      </form>
    </section>
  `;

  const calloutInput = document.getElementById('contact-callout-input');
  const emailInput = document.getElementById('contact-email-input');
  const waCodeSelect = document.getElementById('contact-wa-code');
  const whatsappInput = document.getElementById('contact-whatsapp-input');
  const cvInput = document.getElementById('contact-cv-input');
  const addLinkBtn = document.getElementById('contact-add-link-btn');
  const linksListEl = document.getElementById('contact-links-list');
  const statusBox = document.getElementById('contact-save-status');
  const saveBtn = document.getElementById('contact-save-btn');
  const form = document.getElementById('contact-cms-form');

  function ensureWaOption(code) {
    if (!code) return;
    const exists = Array.from(waCodeSelect.options).some((opt) => opt.value === code);
    if (!exists) {
      const opt = document.createElement('option');
      opt.value = code;
      opt.textContent = code;
      waCodeSelect.appendChild(opt);
    }
    waCodeSelect.value = code;
  }

  waCodeSelect.addEventListener('change', function () {
    const selectedCode = waCodeSelect.value;
    const currentVal = whatsappInput.value.trim();
    if (!currentVal || /^\+\d{1,4}-?$/.test(currentVal)) {
      whatsappInput.value = `${selectedCode}-`;
      return;
    }
    const localDigits = currentVal.replace(/^\+\d{1,4}-?/, '');
    whatsappInput.value = formatInternationalPhone(localDigits, selectedCode);
  });

  whatsappInput.addEventListener('focus', function () {
    if (!whatsappInput.value.trim()) {
      whatsappInput.value = `${waCodeSelect.value}-`;
    }
  });

  whatsappInput.addEventListener('input', function () {
    const raw = whatsappInput.value;
    if (!raw.trim()) return;
    whatsappInput.value = formatInternationalPhone(raw, waCodeSelect.value);
  });

  function createLinkRow(link = { label: '', href: '' }) {
    const row = document.createElement('div');
    row.className = 'contact-link-row grid grid-cols-1 sm:grid-cols-12 gap-3 items-center';

    row.innerHTML = `
      <div class="sm:col-span-4">
        <input
          type="text"
          data-field="label"
          value="${link.label || ''}"
          placeholder="Label (mis. GitHub)"
          class="w-full px-3.5 py-2.5 rounded-xl text-xs sm:text-sm border outline-none bg-white dark:bg-white/[0.04] focus:border-blue-500"
          style="border-color: var(--border-hairline); color: var(--text-primary);"
        />
      </div>
      <div class="sm:col-span-7">
        <input
          type="url"
          data-field="href"
          value="${link.href || ''}"
          placeholder="https://github.com/username"
          class="w-full px-3.5 py-2.5 rounded-xl text-xs sm:text-sm border outline-none bg-white dark:bg-white/[0.04] focus:border-blue-500"
          style="border-color: var(--border-hairline); color: var(--text-primary);"
        />
      </div>
      <div class="sm:col-span-1 flex justify-end">
        <button
          type="button"
          data-action="remove-link"
          aria-label="Remove link"
          class="w-9 h-9 rounded-xl border flex items-center justify-center text-xs font-bold cursor-pointer hover:bg-red-500/10 transition-colors"
          style="border-color: rgba(239, 68, 68, 0.3); color: #ef4444;"
        >
          &#10005;
        </button>
      </div>
    `;

    linksListEl.appendChild(row);
  }

  function renderLinkRows(links) {
    linksListEl.innerHTML = '';
    const list = Array.isArray(links) && links.length > 0 ? links : [{ label: '', href: '' }];
    list.forEach((item) => createLinkRow(item));
  }

  function collectLinkRows() {
    const rows = Array.from(linksListEl.querySelectorAll('.contact-link-row'));
    return rows
      .map((row) => {
        const labelEl = row.querySelector('[data-field="label"]');
        const hrefEl = row.querySelector('[data-field="href"]');
        return {
          label: labelEl ? labelEl.value.trim() : '',
          href: hrefEl ? hrefEl.value.trim() : '',
        };
      })
      .filter((item) => item.label && item.href);
  }

  async function loadContactData() {
    calloutInput.disabled = true;
    emailInput.disabled = true;
    waCodeSelect.disabled = true;
    whatsappInput.disabled = true;
    cvInput.disabled = true;

    try {
      const { data: row } = await supabase
        .from('site_settings')
        .select('contact_callout, contact_email, contact_whatsapp, contact_cv_url, contact_links')
        .eq('lang', 'en')
        .maybeSingle();

      const fallback = await fetchContact('en');
      const fallbackWa =
        fallback && fallback.whatsapp
          ? fallback.whatsapp.display || fallback.whatsapp.href || ''
          : '';

      calloutInput.value = (row && row.contact_callout) || (fallback && fallback.callout) || '';
      emailInput.value = (row && row.contact_email) || (fallback && fallback.email) || '';

      const rawWa = (row && row.contact_whatsapp) || fallbackWa;
      const parsedWa = parseWhatsappInput(rawWa);
      ensureWaOption(parsedWa.countryCode);
      whatsappInput.value = parsedWa.formatted || `${waCodeSelect.value}-`;

      cvInput.value = (row && row.contact_cv_url) || (fallback && fallback.cvUrl) || '';

      const dbLinks = normalizeLinks(row && row.contact_links);
      const fallbackLinks = normalizeLinks(fallback && fallback.links);
      renderLinkRows(dbLinks.length > 0 ? dbLinks : fallbackLinks);
    } catch (e) {
      whatsappInput.value = `${waCodeSelect.value}-`;
      renderLinkRows([]);
    } finally {
      calloutInput.disabled = false;
      emailInput.disabled = false;
      waCodeSelect.disabled = false;
      whatsappInput.disabled = false;
      cvInput.disabled = false;
    }
  }

  await loadContactData();

  addLinkBtn.addEventListener('click', function () {
    createLinkRow({ label: '', href: '' });
  });

  linksListEl.addEventListener('click', function (event) {
    const removeBtn = event.target.closest('button[data-action="remove-link"]');
    if (!removeBtn) return;
    const row = removeBtn.closest('.contact-link-row');
    if (row) {
      row.remove();
      if (linksListEl.querySelectorAll('.contact-link-row').length === 0) {
        createLinkRow({ label: '', href: '' });
      }
    }
  });

  form.addEventListener('submit', async function (event) {
    event.preventDefault();
    const originalBtn = saveBtn.innerHTML;
    saveBtn.disabled = true;
    saveBtn.innerHTML = '<span>Translating &amp; Saving...</span>';

    try {
      const pair = await buildBilingualPair({
        hero_headline: calloutInput.value.trim(),
        hero_bio: '',
      });

      const emailVal = emailInput.value.trim();
      const rawWaVal = whatsappInput.value.trim();
      const hasWaDigits = /\d/.test(rawWaVal.replace(waCodeSelect.value, ''));
      const whatsappVal = hasWaDigits
        ? formatInternationalPhone(rawWaVal, waCodeSelect.value)
        : '';
      const cvVal = cvInput.value.trim();
      const linksVal = collectLinkRows();
      const nowIso = new Date().toISOString();

      const basePayload = {
        contact_email: emailVal,
        contact_whatsapp: whatsappVal,
        contact_cv_url: cvVal,
        contact_links: linksVal,
        updated_at: nowIso,
      };

      const rowsToUpsert = [
        {
          ...basePayload,
          lang: 'en',
          contact_callout: pair.en.hero_headline,
        },
        {
          ...basePayload,
          lang: 'id',
          contact_callout: pair.id.hero_headline,
        },
      ];

      const { error } = await supabase
        .from('site_settings')
        .upsert(rowsToUpsert, { onConflict: 'lang' });

      if (error) throw error;

      notifyLiveSiteUpdate('contact');
      await loadContactData();
      setFeedback(
        statusBox,
        'Perubahan Contact berhasil diterjemahkan, disimpan (EN + ID), & diperbarui!'
      );
    } catch (err) {
      setFeedback(statusBox, 'Gagal menyimpan Contact: ' + err.message, true);
    } finally {
      saveBtn.disabled = false;
      saveBtn.innerHTML = originalBtn;
    }
  });
}