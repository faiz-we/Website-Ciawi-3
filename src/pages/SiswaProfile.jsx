import React, { useState, useEffect, useRef } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import {
  FiArrowLeft, FiEdit2, FiSave, FiX, FiMail,
  FiMapPin, FiFileText, FiUser, FiAward,
  FiUpload, FiDownload, FiTrash2, FiExternalLink
} from "react-icons/fi";
import {
  getData, STORAGE_KEYS, fetchPhotos,
  fetchProfile, saveProfile, uploadCV
} from "../utils/storage";
import styles from "./SiswaProfile.module.css";

export default function SiswaProfile() {
  const { id } = useParams();
  const navigate = useNavigate();
  const cvInputRef = useRef();

  const [siswa, setSiswa] = useState(null);
  const [profile, setProfile] = useState({ deskripsi: "", alamat: "", cv_url: "" });
  const [editMode, setEditMode] = useState(false);
  const [draft, setDraft] = useState({ deskripsi: "", alamat: "", cv_url: "" });
  const [saving, setSaving] = useState(false);
  const [uploadingCV, setUploadingCV] = useState(false);
  const [loading, setLoading] = useState(true);
  const [cvFileName, setCvFileName] = useState("");

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      const photos = await fetchPhotos(STORAGE_KEYS.SISWA);
      const allSiswa = getData(STORAGE_KEYS.SISWA, photos);
      const found = allSiswa.find((s) => String(s.id) === String(id));
      if (!found) { navigate("/siswa"); return; }
      setSiswa(found);

      const profileData = await fetchProfile(id);
      if (profileData) {
        const p = {
          deskripsi: profileData.deskripsi || "",
          alamat: profileData.alamat || "",
          cv_url: profileData.cv_url || "",
        };
        setProfile(p);
        setDraft(p);
        if (profileData.cv_url) {
          // Ambil nama file dari URL
          const parts = profileData.cv_url.split("/");
          setCvFileName(parts[parts.length - 1].replace(/_\d+\./, "."));
        }
      }
      setLoading(false);
    };
    load();
  }, [id, navigate]);

  const handleEdit = () => {
    setDraft({ ...profile });
    setEditMode(true);
  };

  const handleCancel = () => {
    setDraft({ ...profile });
    setEditMode(false);
  };

  const handleSave = async () => {
    setSaving(true);
    const ok = await saveProfile(id, {
      deskripsi: draft.deskripsi,
      alamat: draft.alamat,
      cv_url: draft.cv_url,
    });
    if (ok) {
      setProfile({ ...draft });
      setEditMode(false);
    } else {
      alert("Gagal menyimpan. Pastikan koneksi internet stabil lalu coba lagi.");
    }
    setSaving(false);
  };

  const handleCVUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const allowed = ["application/pdf", "image/jpeg", "image/png", "image/jpg"];
    if (!allowed.includes(file.type)) {
      alert("Format CV harus PDF, JPG, atau PNG.");
      return;
    }

    setUploadingCV(true);
    const url = await uploadCV(id, file);
    if (url) {
      setDraft((prev) => ({ ...prev, cv_url: url }));
      setCvFileName(file.name);
    } else {
      alert("Gagal upload CV. Coba lagi.");
    }
    setUploadingCV(false);
    e.target.value = "";
  };

  const handleRemoveCV = () => {
    setDraft((prev) => ({ ...prev, cv_url: "" }));
    setCvFileName("");
  };

  const isPdf = (url) => url && url.toLowerCase().includes(".pdf");

  if (loading) {
    return (
      <div className={styles.loadingPage}>
        <div className={styles.spinner}></div>
        <p>Memuat profil...</p>
      </div>
    );
  }

  if (!siswa) return null;

  const currentCV = editMode ? draft.cv_url : profile.cv_url;

  return (
    <div className={styles.page}>
      <div className="container">
        <button className={styles.backBtn} onClick={() => navigate("/siswa")}>
          <FiArrowLeft /> Kembali ke Daftar Siswa
        </button>
      </div>

      {/* Hero */}
      <div className={styles.hero}>
        <div className="container">
          <motion.div
            className={styles.heroCard}
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <div className={styles.avatarWrapper}>
              <img src={siswa.foto} alt={siswa.nama} className={styles.avatar} />
            </div>
            <div className={styles.heroInfo}>
              <span className={styles.angkatanTag}>{siswa.angkatan}</span>
              <h1 className={styles.nama}>{siswa.nama}</h1>
              <span className={styles.jurusanTag}>{siswa.jurusan}</span>
              {siswa.email && (
                <a href={`mailto:${siswa.email}`} className={styles.emailLink}>
                  <FiMail /> {siswa.email}
                </a>
              )}
            </div>
          </motion.div>
        </div>
      </div>

      <div className="container">
        <div className={styles.contentGrid}>

          {/* LEFT — Profil */}
          <motion.div
            className={styles.mainCol}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
          >
            {/* Toolbar */}
            <div className={styles.toolbar}>
              <h2 className={styles.sectionTitle}><FiUser /> Profil Diri</h2>
              {!editMode ? (
                <button className={styles.editBtn} onClick={handleEdit}>
                  <FiEdit2 /> Edit Profil
                </button>
              ) : (
                <div className={styles.toolbarActions}>
                  <button className={styles.cancelBtn} onClick={handleCancel} disabled={saving}>
                    <FiX /> Batal
                  </button>
                  <button className={styles.saveBtn} onClick={handleSave} disabled={saving || uploadingCV}>
                    <FiSave /> {saving ? "Menyimpan..." : "Simpan"}
                  </button>
                </div>
              )}
            </div>

            {/* Deskripsi */}
            <div className={styles.fieldGroup}>
              <label className={styles.fieldLabel}><FiUser /> Deskripsi Diri</label>
              {editMode ? (
                <textarea
                  className={styles.textarea}
                  placeholder="Ceritakan tentang dirimu, minat, dan tujuanmu..."
                  value={draft.deskripsi}
                  onChange={(e) => setDraft({ ...draft, deskripsi: e.target.value })}
                  rows={4}
                />
              ) : (
                <p className={styles.fieldValue}>
                  {profile.deskripsi || <span className={styles.empty}>Belum ada deskripsi. Klik Edit Profil untuk mengisi.</span>}
                </p>
              )}
            </div>

            {/* Alamat */}
            <div className={styles.fieldGroup}>
              <label className={styles.fieldLabel}><FiMapPin /> Alamat</label>
              {editMode ? (
                <textarea
                  className={styles.textarea}
                  placeholder="Masukkan alamat lengkap..."
                  value={draft.alamat}
                  onChange={(e) => setDraft({ ...draft, alamat: e.target.value })}
                  rows={3}
                />
              ) : (
                <p className={styles.fieldValue}>
                  {profile.alamat || <span className={styles.empty}>Belum ada alamat.</span>}
                </p>
              )}
            </div>

            {/* CV Upload */}
            <div className={styles.fieldGroup}>
              <label className={styles.fieldLabel}><FiFileText /> CV / Portofolio</label>

              {/* Tampil CV kalau ada */}
              {currentCV ? (
                <div className={styles.cvPreviewBox}>
                  {isPdf(currentCV) ? (
                    <iframe
                      src={currentCV}
                      className={styles.cvIframe}
                      title="CV Preview"
                    />
                  ) : (
                    <img src={currentCV} alt="CV" className={styles.cvImage} />
                  )}
                  <div className={styles.cvActions}>
                    <a href={currentCV} target="_blank" rel="noreferrer" className={styles.cvActionBtn}>
                      <FiExternalLink /> Buka
                    </a>
                    <a href={currentCV} download className={styles.cvActionBtn}>
                      <FiDownload /> Download
                    </a>
                    {editMode && (
                      <>
                        <button className={styles.cvUploadBtn} onClick={() => cvInputRef.current?.click()} disabled={uploadingCV}>
                          <FiUpload /> {uploadingCV ? "Mengupload..." : "Ganti CV"}
                        </button>
                        <button className={`${styles.cvActionBtn} ${styles.cvRemoveBtn}`} onClick={handleRemoveCV}>
                          <FiTrash2 /> Hapus
                        </button>
                      </>
                    )}
                  </div>
                  {cvFileName && <p className={styles.cvFileName}>{cvFileName}</p>}
                </div>
              ) : (
                editMode ? (
                  <button
                    className={styles.cvUploadBtn}
                    onClick={() => cvInputRef.current?.click()}
                    disabled={uploadingCV}
                  >
                    <FiUpload /> {uploadingCV ? "Mengupload..." : "Upload CV (PDF / Gambar)"}
                  </button>
                ) : (
                  <p className={styles.empty}>Belum ada CV. Klik Edit Profil untuk mengupload.</p>
                )
              )}

              <input
                ref={cvInputRef}
                type="file"
                accept=".pdf,image/*"
                style={{ display: "none" }}
                onChange={handleCVUpload}
              />
            </div>
          </motion.div>

          {/* RIGHT — Sidebar */}
          <motion.div
            className={styles.sideCol}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
          >
            {siswa.motto && (
              <div className={`${styles.mottoCard} glass`}>
                <span className={styles.mottoQuote}>"</span>
                <p className={styles.mottoText}>{siswa.motto}</p>
              </div>
            )}

            <div className={styles.sideCard}>
              <h3 className={styles.sideTitle}><FiAward /> Prestasi</h3>
              {siswa.prestasi && siswa.prestasi.length > 0 ? (
                <ul className={styles.prestasiList}>
                  {siswa.prestasi.map((p, i) => (
                    <li key={i} className={styles.prestasiItem}>
                      <span className={styles.prestasiDot}></span>
                      {p}
                    </li>
                  ))}
                </ul>
              ) : (
                <p className={styles.empty}>Belum ada prestasi tercatat.</p>
              )}
            </div>

            <div className={styles.sideCard}>
              <h3 className={styles.sideTitle}><FiUser /> Info Akademik</h3>
              <div className={styles.infoRow}>
                <span className={styles.infoLabel}>Angkatan</span>
                <span className={styles.infoValue}>{siswa.angkatan}</span>
              </div>
              <div className={styles.infoRow}>
                <span className={styles.infoLabel}>Jurusan</span>
                <span className={styles.infoValue}>{siswa.jurusan}</span>
              </div>
              <div className={styles.infoRow}>
                <span className={styles.infoLabel}>Sekolah</span>
                <span className={styles.infoValue}>SMK Wikrama Bogor</span>
              </div>
              <div className={styles.infoRow}>
                <span className={styles.infoLabel}>Rayon</span>
                <span className={styles.infoValue}>Ciawi 3</span>
              </div>
            </div>
          </motion.div>

        </div>
      </div>
    </div>
  );
}
