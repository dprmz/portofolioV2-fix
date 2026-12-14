import { supabase } from '/src/lib/supabase.js';
import {
  fetchSiteData,
  fetchJourney,
  fetchContact,
} from '/src/data/siteData.js';

const metricTranslationCache = new Map();

export async function translateDynamicLabel(text, sourceLang, targetLang) {
  const clean = String(text || '').trim();
  if (!clean || sourceLang === targetLang) return clean;

  const cacheKey = `${sourceLang}->${targetLang}:${clean.toLowerCase()}`;
  if (metricTranslationCache.has(cacheKey)) {
    return metricTranslationCache.get(cacheKey);
  }

  try {
    const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=${sourceLang}&tl=${targetLang}&dt=t&q=${encodeURIComponent(
      clean
    )}`;
    const res = await fetch(url);
    if (res.ok) {
      const json = await res.json();
      if (Array.isArray(json) && Array.isArray(json[0])) {
        const result = json[0]
          .map((part) => (part && part[0] ? part[0] : ''))
          .join('')
          .trim();
        if (result && result.toLowerCase() !== clean.toLowerCase()) {
          metricTranslationCache.set(cacheKey, result);
          return result;
        }
      }
    }
  } catch (e) {}

  try {
    const mmUrl = `https://api.mymemory.translated.net/get?q=${encodeURIComponent(
      clean
    )}&langpair=${sourceLang}|${targetLang}`;
    const mmRes = await fetch(mmUrl);
    if (mmRes.ok) {
      const mmJson = await mmRes.json();
      const mmText = mmJson?.responseData?.translatedText;
      if (
        mmText &&
        typeof mmText === 'string' &&
        !mmText.toUpperCase().includes('MYMEMORY WARNING')
      ) {
        const trimmed = mmText.trim();
        metricTranslationCache.set(cacheKey, trimmed);
        return trimmed;
      }
    }
  } catch (e) {}

  metricTranslationCache.set(cacheKey, clean);
  return clean;
}

function countUniqueEntries(rows) {
  if (!Array.isArray(rows) || rows.length === 0) return 0;
  const seen = new Set();
  rows.forEach((row) => {
    const key = row.group_id || row.id;
    if (key) {
      seen.add(String(key));
    } else {
      seen.add(JSON.stringify(row));
    }
  });
  return seen.size;
}

export async function fetchHeroCountsFromSupabase() {
  try {
    const [projRes, certRes, journeyRes] = await Promise.all([
      supabase.from('projects').select('id, group_id'),
      supabase.from('certificates').select('id, group_id'),
      supabase.from('journey_items').select('id, group_id'),
    ]);

    return {
      totalProjects: !projRes.error ? countUniqueEntries(projRes.data) : 0,
      totalCertificates: !certRes.error ? countUniqueEntries(certRes.data) : 0,
      totalJourney: !journeyRes.error ? countUniqueEntries(journeyRes.data) : 0,
    };
  } catch (e) {
    return {
      totalProjects: 0,
      totalCertificates: 0,
      totalJourney: 0,
    };
  }
}

export async function buildLiveHeroMetrics(lang, baseMetrics = []) {
  const counts = await fetchHeroCountsFromSupabase();
  const activeLang = lang === 'id' ? 'id' : 'en';
  const sourceLang = activeLang === 'id' ? 'en' : 'id';

  const baseMetricDefs = [
    {
      value: String(counts.totalProjects),
      idLabel: 'TOTAL PROYEK',
      enLabel: 'TOTAL PROJECTS',
      fallbackLabel: baseMetrics[0]?.label || 'TOTAL PROJECTS',
    },
    {
      value: String(counts.totalCertificates),
      idLabel: 'SERTIFIKAT',
      enLabel: 'CERTIFICATES',
      fallbackLabel: baseMetrics[1]?.label || 'CERTIFICATES',
    },
    {
      value: String(counts.totalJourney),
      idLabel: 'JOURNEY',
      enLabel: 'JOURNEY',
      fallbackLabel: baseMetrics[2]?.label || 'JOURNEY',
    },
  ];

  const translatedMetrics = await Promise.all(
    baseMetricDefs.map(async (item) => {
      const targetLabel = activeLang === 'id' ? item.idLabel : item.enLabel;
      const translated = await translateDynamicLabel(
        item.fallbackLabel,
        sourceLang,
        activeLang
      );
      const finalLabel = (translated || targetLabel || item.fallbackLabel).toUpperCase();
      return {
        value: item.value,
        label: finalLabel,
      };
    })
  );

  return translatedMetrics;
}

export async function fetchHeroSettingsLive(lang) {
  try {
    const { data: row, error } = await supabase
      .from('site_settings')
      .select('hero_headline, hero_bio')
      .eq('lang', lang)
      .maybeSingle();

    if (!error && row) {
      return {
        headline: row.hero_headline || '',
        bio: row.hero_bio || '',
      };
    }
  } catch (e) {}
  return { headline: '', bio: '' };
}

export async function applyLiveHeroFromSupabase(lang) {
  const [hero, liveMetrics] = await Promise.all([
    fetchHeroSettingsLive(lang),
    buildLiveHeroMetrics(lang),
  ]);

  const headlineEl = document.getElementById('hero-headline');
  const bioEl = document.getElementById('hero-bio');
  const metricsEl = document.getElementById('hero-metrics');

  if (headlineEl && hero.headline && headlineEl.textContent !== hero.headline) {
    headlineEl.textContent = hero.headline;
  }
  if (bioEl && hero.bio && bioEl.textContent !== hero.bio) {
    bioEl.textContent = hero.bio;
  }
  if (metricsEl && Array.isArray(liveMetrics) && liveMetrics.length > 0) {
    metricsEl.innerHTML = '';
    liveMetrics.forEach(function (metric, idx) {
      const block = document.createElement('div');
      block.className = 'hero-metric-reveal is-visible flex flex-col';
      block.style.transitionDelay = 360 + idx * 150 + 'ms';

      const val = document.createElement('span');
      val.className =
        'text-2xl sm:text-3xl md:text-[1.75rem] lg:text-[2.15rem] font-extrabold tracking-tight tabular-nums leading-none';
      val.style.color = 'var(--text-primary)';
      val.textContent = metric.value;

      const lbl = document.createElement('span');
      lbl.className =
        'mt-2 text-[10px] lg:text-[11px] font-semibold tracking-[0.14em] uppercase whitespace-nowrap';
      lbl.style.color = 'var(--text-muted)';
      lbl.textContent = metric.label;

      block.appendChild(val);
      block.appendChild(lbl);
      metricsEl.appendChild(block);
    });
  }
}

export async function loadProjectsWithFallback(lang) {
  try {
    const { data: rows, error } = await supabase
      .from('projects')
      .select('*')
      .eq('lang', lang)
      .order('created_at', { ascending: false });

    if (!error && Array.isArray(rows)) {
      return rows.map((r) => ({
        id: r.id,
        year: r.year,
        categoryKey: r.category_key,
        category: r.category,
        role: r.role || '',
        title: r.title,
        summary: r.summary,
        overview: r.overview,
        thumbnail: r.thumbnail || '',
        stack: Array.isArray(r.stack) ? r.stack : [],
        demoUrl: r.demo_url || '',
        sourceUrl: r.source_url || '',
      }));
    }
  } catch (e) {}
  return [];
}

export async function loadJourneyLive(lang) {
  const fallbackJourney = await fetchJourney(lang);

  try {
    const [msRes, capRes] = await Promise.all([
      supabase
        .from('journey_items')
        .select('*')
        .eq('lang', lang)
        .order('start_date', { ascending: false })
        .order('created_at', { ascending: false }),
      supabase
        .from('journey_capabilities')
        .select('*')
        .eq('lang', lang)
        .order('created_at', { ascending: true }),
    ]);

    const hasTimelineRows = !msRes.error && Array.isArray(msRes.data) && msRes.data.length > 0;
    const hasCapRows = !capRes.error && Array.isArray(capRes.data) && capRes.data.length > 0;

    const timeline = hasTimelineRows
      ? msRes.data.map((m) => ({
          organization: m.organization || '',
          role: m.title || m.role || '',
          period: m.period || '',
          summary: m.description || m.summary || '',
        }))
      : fallbackJourney.timeline;

    const capabilities = hasCapRows
      ? capRes.data.map((c) => ({
          group: c.title || c.group || '',
          items: Array.isArray(c.tags) ? c.tags : Array.isArray(c.items) ? c.items : [],
        }))
      : fallbackJourney.capabilities;

    return { timeline, capabilities };
  } catch (e) {
    return fallbackJourney;
  }
}

export async function loadCertificatesLive(lang) {
  try {
    const { data: rows, error } = await supabase
      .from('certificates')
      .select('*')
      .eq('lang', lang)
      .order('created_at', { ascending: false });

    if (!error && Array.isArray(rows)) {
      return rows.map((c) => ({
        id: c.id,
        title: c.title || '',
        description: c.description || '',
        imageUrl: c.image_url || '',
        driveUrl: c.drive_url || '',
      }));
    }
  } catch (e) {}
  return [];
}

export async function loadGalleryLive(lang) {
  try {
    const { data: rows, error } = await supabase
      .from('gallery')
      .select('*')
      .eq('lang', lang);

    if (!error && Array.isArray(rows)) {
      return rows.map((g) => ({
        id: g.id,
        title: g.title || '',
        caption: g.caption || '',
        imageUrl: g.image_url || g.image || '',
      }));
    }
  } catch (e) {}
  return [];
}

function getDefaultGreetingMessage(lang) {
  if (lang === 'id') {
    return 'Halo Adi, saya melihat portofolio Me.marsx Studio Anda dan ingin berdiskusi!';
  }
  return 'Hi Adi, I visited your Me.marsx Studio portfolio and would love to connect!';
}

function buildWhatsappConfig(rawWa, fallbackWa, lang) {
  const defaultMsg = getDefaultGreetingMessage(lang);
  const trimmed = String(rawWa || '').trim();

  if (!trimmed) {
    if (!fallbackWa) return null;
    const baseHref = (fallbackWa.href || '').split('?')[0];
    return {
      ...fallbackWa,
      href: baseHref ? `${baseHref}?text=${encodeURIComponent(defaultMsg)}` : fallbackWa.href,
    };
  }

  const cleanSource = /^https?:\/\//i.test(trimmed) ? trimmed.split('?')[0] : trimmed;
  const digits = cleanSource.replace(/\D/g, '');

  const display =
    !trimmed.startsWith('http') && digits
      ? trimmed.startsWith('+')
        ? trimmed
        : '+' + trimmed
      : (fallbackWa && fallbackWa.display) || (digits ? '+' + digits : trimmed);

  return {
    href: digits
      ? `https://wa.me/${digits}?text=${encodeURIComponent(defaultMsg)}`
      : (fallbackWa && fallbackWa.href) || '#',
    label: (fallbackWa && fallbackWa.label) || 'WhatsApp',
    display,
  };
}

export async function loadContactLive(lang) {
  const fallback = await fetchContact(lang);
  try {
    const { data: row, error } = await supabase
      .from('site_settings')
      .select('contact_callout, contact_email, contact_whatsapp, contact_cv_url, contact_links')
      .eq('lang', lang)
      .maybeSingle();

    if (!error && row) {
      const hasCustomData =
        row.contact_callout ||
        row.contact_email ||
        row.contact_whatsapp ||
        row.contact_cv_url ||
        (Array.isArray(row.contact_links) && row.contact_links.length > 0);

      if (hasCustomData) {
        return {
          ...fallback,
          callout: row.contact_callout || fallback.callout,
          email: row.contact_email || fallback.email,
          whatsapp: buildWhatsappConfig(row.contact_whatsapp, fallback.whatsapp, lang),
          cvUrl: row.contact_cv_url || fallback.cvUrl,
          links:
            Array.isArray(row.contact_links) && row.contact_links.length > 0
              ? row.contact_links
              : fallback.links,
        };
      }
    }
  } catch (e) {}

  return {
    ...fallback,
    whatsapp: buildWhatsappConfig('', fallback.whatsapp, lang),
  };
}

export async function loadAllPortfolioData(lang) {
  const [baseSiteData, heroLive, liveMetrics, projects, journey, certificates, gallery, contact] =
    await Promise.all([
      fetchSiteData(lang),
      fetchHeroSettingsLive(lang),
      buildLiveHeroMetrics(lang, []),
      loadProjectsWithFallback(lang),
      loadJourneyLive(lang),
      loadCertificatesLive(lang),
      loadGalleryLive(lang),
      loadContactLive(lang),
    ]);

  const siteData = {
    ...baseSiteData,
    lang,
    hero: {
      ...baseSiteData.hero,
      headline: heroLive.headline || baseSiteData.hero.headline,
      bio: heroLive.bio || baseSiteData.hero.bio,
      metrics: liveMetrics,
    },
  };

  return {
    siteData,
    projects,
    journey,
    certificates,
    gallery,
    contact,
  };
}