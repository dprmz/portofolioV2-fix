import { supabase } from '/src/lib/supabase.js';
import { fetchSiteData } from '/src/data/siteData.js';
import {
  setFeedback,
  notifyLiveSiteUpdate,
  buildBilingualPair,
} from '/src/scripts/admin/adminUtils.js';

export async function renderHeroModule(container) {
  if (!container) return;

  container.innerHTML = `
    <section id="panel-hero">
      <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 mb-6 border-b" style="border-color: var(--border-hairline);">
        <div>
          <h1 class="text-xl sm:text-2xl font-extrabold tracking-tight" style="color: var(--text-primary);">
            Hero &amp; Intro
          </h1>
          <p class="text-xs sm:text-[13px] mt-1" style="color: var(--text-muted);">
            Isi cukup dalam 1 bahasa (EN atau ID) &mdash; sistem otomatis menerjemahkan pasangannya saat disimpan.
          </p>
        </div>

        <span
          class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[11px] font-bold self-start sm:self-auto"
          style="background: var(--accent-soft); color: var(--accent-primary);"
        >
          <span>&#10022; Auto-Translate EN &harr; ID</span>
        </span>
      </div>

      <form id="hero-cms-form" class="space-y-5">
        <div>
          <label for="hero-headline-input" class="block text-xs font-semibold mb-2" style="color: var(--text-primary);">
            Main Editorial Headline
          </label>
          <input
            type="text"
            id="hero-headline-input"
            required
            placeholder="Contoh: Interfaces for the in-between."
            class="w-full px-4 py-3 rounded-2xl text-sm border outline-none transition-colors bg-slate-50/70 dark:bg-white/[0.03] focus:border-blue-500"
            style="border-color: var(--border-hairline); color: var(--text-primary);"
          />
        </div>

        <div>
          <label for="hero-bio-input" class="block text-xs font-semibold mb-2" style="color: var(--text-primary);">
            Introductory Bio
          </label>
          <textarea
            id="hero-bio-input"
            rows="4"
            required
            placeholder="Tulis bio singkat dalam Bahasa Indonesia atau Bahasa Inggris..."
            class="w-full px-4 py-3 rounded-2xl text-sm leading-relaxed border outline-none transition-colors bg-slate-50/70 dark:bg-white/[0.03] focus:border-blue-500"
            style="border-color: var(--border-hairline); color: var(--text-primary);"
          ></textarea>
        </div>

        <div
          id="hero-save-status"
          role="status"
          aria-live="polite"
          class="hidden text-xs font-semibold px-4 py-3 rounded-2xl border"
        ></div>

        <div class="pt-2 flex flex-wrap items-center justify-between gap-3">
          <span class="text-xs" style="color: var(--text-muted);">
            Otomatis memperbarui tampilan live portofolio (EN &amp; ID).
          </span>
          <button
            type="submit"
            id="hero-save-btn"
            class="inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-xs sm:text-sm font-bold text-white bg-blue-600 hover:bg-blue-700 cursor-pointer transition-all shadow-sm"
          >
            <span>Save Changes</span>
            <span>&#10003;</span>
          </button>
        </div>
      </form>
    </section>
  `;

  const headlineInput = document.getElementById('hero-headline-input');
  const bioInput = document.getElementById('hero-bio-input');
  const statusBox = document.getElementById('hero-save-status');
  const saveBtn = document.getElementById('hero-save-btn');
  const form = document.getElementById('hero-cms-form');

  async function loadHeroData() {
    headlineInput.disabled = true;
    bioInput.disabled = true;

    const { data: row } = await supabase
      .from('site_settings')
      .select('hero_headline, hero_bio')
      .eq('lang', 'en')
      .maybeSingle();

    if (row && (row.hero_headline || row.hero_bio)) {
      headlineInput.value = row.hero_headline || '';
      bioInput.value = row.hero_bio || '';
    } else {
      const fallback = await fetchSiteData('en');
      headlineInput.value = fallback.hero.headline || '';
      bioInput.value = fallback.hero.bio || '';
    }

    headlineInput.disabled = false;
    bioInput.disabled = false;
  }

  await loadHeroData();

  form.addEventListener('submit', async function (event) {
    event.preventDefault();
    const originalBtn = saveBtn.innerHTML;
    saveBtn.disabled = true;
    saveBtn.innerHTML = '<span>Translating &amp; Saving...</span>';

    try {
      const pair = await buildBilingualPair({
        hero_headline: headlineInput.value.trim(),
        hero_bio: bioInput.value.trim(),
      });

      const nowIso = new Date().toISOString();
      const rowsToUpsert = [
        {
          lang: 'en',
          hero_headline: pair.en.hero_headline,
          hero_bio: pair.en.hero_bio,
          updated_at: nowIso,
        },
        {
          lang: 'id',
          hero_headline: pair.id.hero_headline,
          hero_bio: pair.id.hero_bio,
          updated_at: nowIso,
        },
      ];

      const { error } = await supabase
        .from('site_settings')
        .upsert(rowsToUpsert, { onConflict: 'lang' });

      if (error) throw error;

      notifyLiveSiteUpdate('hero');
      setFeedback(statusBox, 'Perubahan Hero berhasil diterjemahkan & disimpan (EN + ID)!');
    } catch (err) {
      setFeedback(statusBox, 'Gagal menyimpan: ' + err.message, true);
    } finally {
      saveBtn.disabled = false;
      saveBtn.innerHTML = originalBtn;
    }
  });
}