import { pembimbingData } from "../data/pembimbing";
import { siswaData } from "../data/siswa";
import { prestasiData } from "../data/prestasi";
import { sertifikatData } from "../data/sertifikat";
import { dokumentasiData } from "../data/dokumentasi";
import { supabase } from "./supabase";

export const STORAGE_KEYS = {
  PEMBIMBING: "rayon_pembimbing_data",
  SISWA: "rayon_siswa_data",
  PRESTASI: "rayon_prestasi_data",
  SERTIFIKAT: "rayon_sertifikat_data",
  DOKUMENTASI: "rayon_dokumentasi_data",
  HOME: "rayon_home_data",
};

// Source of truth untuk data teks — selalu dari file JS
const DATA_SOURCES = {
  [STORAGE_KEYS.PEMBIMBING]: pembimbingData,
  [STORAGE_KEYS.SISWA]: siswaData,
  [STORAGE_KEYS.PRESTASI]: prestasiData,
  [STORAGE_KEYS.SERTIFIKAT]: sertifikatData,
  [STORAGE_KEYS.DOKUMENTASI]: dokumentasiData,
};

/**
 * initializeData — tidak perlu lagi, data teks langsung dari file JS.
 * Tetap diekspor agar tidak breaking App.js.
 */
export const initializeData = () => {};

// ─── SUPABASE PHOTO FUNCTIONS ─────────────────────────────────────────────────

/**
 * Ambil semua URL foto dari Supabase untuk satu entity_key.
 * Return map: { entity_id: url }
 * @param {string} entityKey - STORAGE_KEYS constant
 * @returns {Promise<Object>}
 */
export const fetchPhotos = async (entityKey) => {
  try {
    const { data, error } = await supabase
      .from("photos")
      .select("entity_id, url")
      .eq("entity_key", entityKey);

    if (error) throw error;

    const map = {};
    data.forEach((row) => {
      map[row.entity_id] = row.url;
    });
    return map;
  } catch (error) {
    console.error("Error fetching photos from Supabase:", error);
    return {};
  }
};

/**
 * Upload foto ke Supabase Storage, lalu simpan URL-nya ke table photos.
 * @param {string} entityKey   - STORAGE_KEYS constant
 * @param {string|number} id   - item id
 * @param {File} file          - file object dari input
 * @returns {Promise<string|null>} public URL foto atau null jika gagal
 */
export const uploadPhoto = async (entityKey, id, file) => {
  try {
    const ext = file.name.split(".").pop();
    const filePath = `${entityKey}/${id}_${Date.now()}.${ext}`;

    console.log("[uploadPhoto] Uploading to path:", filePath);

    // Upload ke Supabase Storage bucket "photos"
    const { data: uploadData, error: uploadError } = await supabase.storage
      .from("photos")
      .upload(filePath, file, { upsert: true });

    if (uploadError) {
      console.error("[uploadPhoto] Storage upload error:", uploadError);
      throw uploadError;
    }
    console.log("[uploadPhoto] Upload success:", uploadData);

    // Ambil public URL
    const { data: urlData } = supabase.storage
      .from("photos")
      .getPublicUrl(filePath);

    const publicUrl = urlData.publicUrl;
    console.log("[uploadPhoto] Public URL:", publicUrl);

    // Tambah timestamp untuk cache-busting
    const urlWithCache = `${publicUrl}?t=${Date.now()}`;

    // Simpan URL ke table photos (upsert by entity_key + entity_id)
    const { error: dbError } = await supabase
      .from("photos")
      .upsert(
        { entity_key: entityKey, entity_id: String(id), url: urlWithCache, updated_at: new Date().toISOString() },
        { onConflict: "entity_key,entity_id" }
      );

    if (dbError) {
      console.error("[uploadPhoto] DB upsert error:", dbError);
      throw dbError;
    }

    console.log("[uploadPhoto] DB upsert success");
    return urlWithCache;
  } catch (error) {
    console.error("[uploadPhoto] Fatal error:", error);
    return null;
  }
};

/**
 * Sync URL foto ke semua entry prestasi yang nama-nya sama.
 * Pakai URL yang sudah diupload dari siswa, tidak upload ulang.
 * @param {string} namaSiswa - nama siswa
 * @param {string} url       - public URL foto yang sudah diupload
 * @returns {Promise<void>}
 */
export const syncPhotoUrlToPrestasi = async (namaSiswa, url) => {
  try {
    const matchingPrestasi = prestasiData.filter((p) => p.nama === namaSiswa);
    console.log("[syncPhotoUrlToPrestasi] Mencari nama:", namaSiswa, "→ ditemukan", matchingPrestasi.length, "entry");

    if (matchingPrestasi.length === 0) return;

    const upsertRows = matchingPrestasi.map((p) => ({
      entity_key: STORAGE_KEYS.PRESTASI,
      entity_id: String(p.id),
      url: url,
      updated_at: new Date().toISOString(),
    }));

    const { error } = await supabase
      .from("photos")
      .upsert(upsertRows, { onConflict: "entity_key,entity_id" });

    if (error) throw error;
    console.log("[syncPhotoUrlToPrestasi] Berhasil sync", matchingPrestasi.length, "entry untuk", namaSiswa);
  } catch (error) {
    console.error("[syncPhotoUrlToPrestasi] Error:", error);
  }
};

// ─── DATA FUNCTIONS ───────────────────────────────────────────────────────────

/**
 * Gets data dari file JS, lalu merge dengan foto dari Supabase.
 * photoMap adalah hasil fetchPhotos() yang dipanggil di komponen.
 * @param {string} key      - STORAGE_KEYS constant
 * @param {Object} photoMap - map { id: url } dari fetchPhotos()
 * @returns {Array}
 */
export const getData = (key, photoMap = {}) => {
  try {
    const source = DATA_SOURCES[key];
    if (!source) return [];

    return source.map((item) => {
      const customUrl = photoMap[String(item.id)];
      if (customUrl) {
        if (key === STORAGE_KEYS.SERTIFIKAT) {
          return { ...item, fotoSertifikat: customUrl };
        }
        return { ...item, foto: customUrl };
      }
      return item;
    });
  } catch (error) {
    console.error("Error merging data:", error);
    return DATA_SOURCES[key] || [];
  }
};

// Legacy — tidak dipakai lagi tapi diekspor agar tidak breaking
export const saveData = () => {};
export const updatePhoto = () => {};
export const updateCertPhoto = () => {};
export const syncPhotoToPrestasi = () => {};
export const uploadAndSyncToPrestasi = () => {};
