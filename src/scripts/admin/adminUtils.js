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
 * Deteksi sederhana apakah teks dominan Bahasa Indonesia ('id') atau Inggris ('en')
 */
function detectInputLanguage(text) {
  const idMarkers =
    /\b(yang|dan|untuk|dengan|pada|dalam|dari|ini|itu|adalah|sebagai|sistem|aplikasi|pengguna|berbasis|pemesanan|harian|pengelolaan|pengembangan|merancang|membangun|layanan|informasi|data|pelanggan|keuangan|laporan|tugas|akhir|kuliah|saya|membuat|makanan)\b/i;
  return idMarkers.test(text) ? 'id' : 'en';
}

/**
 * Terjemahkan satu string teks dari sourceLang ke targetLang
 */
async function translateSingleText(text, sourceLang, targetLang) {
  const clean = (text || '').trim();
  if (!clean || sourceLang === targetLang) return clean;

  try {
    const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=${sourceLang}&tl=${targetLang}&dt=t&q=${encodeURIComponent(
      clean
    )}`;
    const res = await fetch(url);
    if (!res.ok) return clean;
    const json = await res.json();
    if (Array.isArray(json) && Array.isArray(json[0])) {
      return json[0].map((part) => (part && part[0] ? part[0] : '')).join('');
    }
  } catch (e) {
    /* Jika offline atau gagal, gunakan teks asli sebagai fallback aman */
  }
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
      const val = (fields[key] || '').trim();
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