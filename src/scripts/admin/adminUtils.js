import { supabase } from '/src/lib/supabase.js';

/**
 * Menampilkan banner status sukses atau error pada modul admin
 */
export function setFeedback(el, message, isError = false) {
  if (!el) return;
  el.textContent = message;
  el.classList.remove('hidden');
  el.style.borderColor = isError ? 'rgba(239, 68, 68, 0.4)' : 'rgba(34, 197, 94, 0.4)';
  el.style.background = isError ? 'rgba(239, 68, 68, 0.12)' : 'rgba(34, 197, 94, 0.12)';
  el.style.color = isError ? '#dc2626' : '#16a34a';
}

/**
 * Upload gambar ke bucket Supabase Storage 'studio-media' dan kembalikan Public URL
 */
export async function uploadStudioMedia(folder, file) {
  const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_');
  const filePath = `${folder}/${Date.now()}-${safeName}`;

  const { error: uploadError } = await supabase.storage
    .from('studio-media')
    .upload(filePath, file, { upsert: true });

  if (uploadError) throw uploadError;

  const { data } = supabase.storage.from('studio-media').getPublicUrl(filePath);
  return data.publicUrl;
}

/**
 * Kirim sinyal ke tab halaman utama (index.html) agar langsung memperbarui tampilan
 */
export function notifyLiveSiteUpdate(section = 'all') {
  try {
    const channel = new BroadcastChannel('memarsx_live_sync');
    channel.postMessage({ type: 'STUDIO_UPDATED', section, timestamp: Date.now() });
    channel.close();
  } catch (e) {
    /* Abaikan jika BroadcastChannel tidak didukung browser */
  }
}

/**
 * Deteksi bahasa teks ('id' atau 'en') dengan skor kosakata & pola umum
 */
export function detectInputLanguage(text) {
  const clean = String(text || '').trim().toLowerCase();
  if (!clean) return 'en';

  const idWords = [
    'yang', 'dan', 'untuk', 'dengan', 'pada', 'dalam', 'dari', 'ini', 'itu',
    'adalah', 'sebagai', 'sistem', 'aplikasi', 'pengguna', 'berbasis', 'pemesanan',
    'harian', 'pengelolaan', 'pengembangan', 'merancang', 'membangun', 'layanan',
    'informasi', 'data', 'pelanggan', 'keuangan', 'laporan', 'tugas', 'akhir',
    'kuliah', 'saya', 'membuat', 'makanan', 'lulus', 'magang', 'manajemen',
    'informatika', 'perusahaan', 'kampus', 'sekarang', 'hingga', 'sampai',
    'tahun', 'bulan', 'predikat', 'gelar', 'dukungan', 'pusat', 'panggilan',
    'teknologi', 'jaringan', 'perangkat', 'keras', 'lunak', 'kerja', 'tim',
  ];

  const enWords = [
    'the', 'and', 'for', 'with', 'in', 'on', 'of', 'to', 'from', 'is', 'are',
    'was', 'were', 'as', 'graduated', 'graduation', 'intern', 'internship',
    'management', 'informatics', 'computer', 'science', 'software', 'engineer',
    'developer', 'present', 'current', 'university', 'college', 'ministry',
    'defense', 'support', 'center', 'system', 'systems', 'building', 'built',
    'using', 'experience', 'degree', 'honors', 'predicate',
  ];

  let idScore = 0;
  let enScore = 0;

  const tokens = clean.split(/[^a-z0-9]+/).filter(Boolean);
  for (const token of tokens) {
    if (idWords.includes(token)) idScore += 2;
    if (enWords.includes(token)) enScore += 2;
  }

  // Penanda khusus frasa/singkatan Bahasa Indonesia
  if (/\b(d3|d4|s1|s2|a\.md\.kom|okt|agu|sep|des|jan|feb|mar|mei|jun|jul|nov)\b/i.test(clean)) {
    idScore += 2;
  }

  // Penanda khusus bahasa Inggris
  if (/\b(b\.sc|m\.sc|bachelor|master|inc\.|ltd\.|co\.)\b/i.test(clean)) {
    enScore += 2;
  }

  if (idScore > enScore) return 'id';
  if (enScore > idScore) return 'en';
  return 'id';
}

const translationCache = new Map();

/**
 * Terjemahkan satu string teks dari sourceLang ke targetLang dengan fallback aman
 */
async function translateSingleText(text, sourceLang, targetLang) {
  const clean = String(text || '').trim();
  if (!clean || sourceLang === targetLang) return clean;

  const cacheKey = `${sourceLang}->${targetLang}:${clean.toLowerCase()}`;
  if (translationCache.has(cacheKey)) {
    return translationCache.get(cacheKey);
  }

  // 1. Coba Google Translate GTX endpoint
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
          translationCache.set(cacheKey, result);
          return result;
        }
      }
    }
  } catch (e) {
    /* Lanjut ke fallback */
  }

  // 2. Fallback ke MyMemory API jika Google gtx gagal / mengembalikan teks sama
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
        translationCache.set(cacheKey, trimmed);
        return trimmed;
      }
    }
  } catch (e) {
    /* Gunakan teks asli jika semua provider gagal */
  }

  translationCache.set(cacheKey, clean);
  return clean;
}

/**
 * Menerima objek field teks (misal { title: '...', description: '...' }),
 * mendeteksi bahasa masing-masing field secara mandiri, lalu mengembalikan { en, id }.
 */
export async function buildBilingualPair(fields) {
  const keys = Object.keys(fields);
  const enObj = {};
  const idObj = {};

  await Promise.all(
    keys.map(async (key) => {
      const val = String(fields[key] || '').trim();
      if (!val) {
        enObj[key] = '';
        idObj[key] = '';
        return;
      }

      const sourceLang = detectInputLanguage(val);

      if (sourceLang === 'id') {
        idObj[key] = val;
        enObj[key] = await translateSingleText(val, 'id', 'en');
      } else {
        enObj[key] = val;
        idObj[key] = await translateSingleText(val, 'en', 'id');
      }
    })
  );

  return {
    en: enObj,
    id: idObj,
  };
}