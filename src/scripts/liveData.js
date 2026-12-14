import { supabase } from '/src/lib/supabase.js';
import {
  fetchSiteData,
  fetchContact,
} from '/src/data/siteData.js';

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
  const hero = await fetchHeroSettingsLive(lang);
  const headlineEl = document.getElementById('hero-headline');
  const bioEl = document.getElementById('hero-bio');

  if (headlineEl && hero.headline && headlineEl.textContent !== hero.headline) {
    headlineEl.textContent = hero.headline;
  }
  if (bioEl && hero.bio && bioEl.textContent !== hero.bio) {
    bioEl.textContent = hero.bio;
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

    const timeline = Array.isArray(msRes.data)
      ? msRes.data.map((m) => ({
          organization: m.organization || '',
          role: m.title || '',
          period: m.period || '',
          summary: m.description || '',
        }))
      : [];

    const capabilities = Array.isArray(capRes.data)
      ? capRes.data.map((c) => ({
          group: c.title || '',
          items: Array.isArray(c.tags) ? c.tags : [],
        }))
      : [];

    return { timeline, capabilities };
  } catch (e) {
    return { timeline: [], capabilities: [] };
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
  const [baseSiteData, heroLive, projects, journey, certificates, gallery, contact] =
    await Promise.all([
      fetchSiteData(lang),
      fetchHeroSettingsLive(lang),
      loadProjectsWithFallback(lang),
      loadJourneyLive(lang),
      loadCertificatesLive(lang),
      loadGalleryLive(lang),
      loadContactLive(lang),
    ]);

  const siteData = {
    ...baseSiteData,
    hero: {
      ...baseSiteData.hero,
      headline: heroLive.headline || baseSiteData.hero.headline,
      bio: heroLive.bio || baseSiteData.hero.bio,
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