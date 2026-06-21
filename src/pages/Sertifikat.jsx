import React, { useState, useEffect, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { FiSearch, FiLayers, FiEye } from "react-icons/fi";
import { getData, STORAGE_KEYS, fetchPhotos, updateCertPhoto } from "../utils/storage";
import CertificateModal from "../components/CertificateModal";
import EditPhotoButton from "../components/EditPhotoButton";
import styles from "./Sertifikat.module.css";

const containerVariants = {
  initial: {},
  animate: {
    transition: { staggerChildren: 0.08 }
  }
};

const cardVariants = {
  initial: { opacity: 0, scale: 0.95, y: 30 },
  animate: { 
    opacity: 1, 
    scale: 1, 
    y: 0,
    transition: { type: "spring", stiffness: 200, damping: 20 }
  },
  exit: { opacity: 0, scale: 0.95, y: 30, transition: { duration: 0.2 } }
};

export default function Sertifikat() {
  const [certList, setCertList] = useState([]);
  const [photoMap, setPhotoMap] = useState({});
  const [loadingId, setLoadingId] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("ALL");
  const [activeModalCert, setActiveModalCert] = useState(null);

  useEffect(() => {
    const load = async () => {
      const photos = await fetchPhotos(STORAGE_KEYS.SERTIFIKAT);
      setPhotoMap(photos);
      setCertList(getData(STORAGE_KEYS.SERTIFIKAT, photos));
    };
    load();
  }, []);

  const handlePhotoChange = async (cert, file) => {
    setLoadingId(cert.id);
    try {
      const { supabase } = await import("../utils/supabase");
      const ext = file.name.split(".").pop();
      const filePath = `${STORAGE_KEYS.SERTIFIKAT}/${cert.id}_${Date.now()}.${ext}`;

      const { error: uploadError } = await supabase.storage
        .from("photos")
        .upload(filePath, file, { upsert: true });

      if (uploadError) throw uploadError;

      const { data: urlData } = supabase.storage
        .from("photos")
        .getPublicUrl(filePath);

      const publicUrl = urlData.publicUrl;

      const { error: dbError } = await supabase
        .from("photos")
        .upsert(
          { entity_key: STORAGE_KEYS.SERTIFIKAT, entity_id: String(cert.id), url: publicUrl, updated_at: new Date().toISOString() },
          { onConflict: "entity_key,entity_id" }
        );

      if (dbError) throw dbError;

      const newMap = { ...photoMap, [String(cert.id)]: publicUrl };
      setPhotoMap(newMap);
      const updatedList = getData(STORAGE_KEYS.SERTIFIKAT, newMap);
      setCertList(updatedList);

      // Update modal jika sedang terbuka
      if (activeModalCert?.id === cert.id) {
        setActiveModalCert((prev) => ({ ...prev, fotoSertifikat: publicUrl }));
      }
    } catch (err) {
      console.error("Upload sertifikat error:", err);
    } finally {
      setLoadingId(null);
    }
  };

  const categoriesList = useMemo(() => {
    const cats = new Set(certList.map((c) => c.kategori));
    return ["ALL", ...Array.from(cats)];
  }, [certList]);

  const filteredCerts = useMemo(() => {
    return certList.filter((cert) => {
      const matchesSearch = 
        cert.namaSertifikat.toLowerCase().includes(searchQuery.toLowerCase()) ||
        cert.nama.toLowerCase().includes(searchQuery.toLowerCase()) ||
        cert.penerbit.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesCategory = selectedCategory === "ALL" || cert.kategori === selectedCategory;
      return matchesSearch && matchesCategory;
    });
  }, [certList, searchQuery, selectedCategory]);

  return (
    <div className={styles.page}>
      <div className="page-header">
        <div className="container">
          <motion.h1
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            Sertifikat Kompetensi
          </motion.h1>
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.5, delay: 0.2 }}
          >
            Pusat arsip sertifikasi kompetensi industri dan piagam penghargaan yang diperoleh siswa Rayon Ciawi 3.
          </motion.p>
        </div>
      </div>

      <div className="container">
        <div className={`${styles.controlBar} glass`}>
          <div className={styles.searchBox}>
            <FiSearch className={styles.searchIcon} />
            <input
              type="text"
              placeholder="Cari sertifikat, siswa, atau penerbit..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className={styles.searchInput}
            />
          </div>

          <div className={styles.categories}>
            <FiLayers className={styles.categoryIcon} />
            <div className={styles.catPills}>
              {categoriesList.map((cat) => (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  className={`${styles.catPill} ${selectedCategory === cat ? styles.catPillActive : ""}`}
                >
                  {cat === "ALL" ? "Semua" : cat}
                </button>
              ))}
            </div>
          </div>
        </div>

        <motion.div
          layout
          variants={containerVariants}
          initial="initial"
          animate="animate"
          className={styles.grid}
        >
          <AnimatePresence mode="popLayout">
            {filteredCerts.length > 0 ? (
              filteredCerts.map((cert) => (
                <motion.div
                  key={cert.id}
                  layout
                  variants={cardVariants}
                  whileHover={{ 
                    y: -8,
                    boxShadow: "var(--shadow-card-hover)",
                    transition: { duration: 0.2 }
                  }}
                  className={`${styles.card} glass`}
                  onClick={() => setActiveModalCert(cert)}
                >
                  <div className={styles.thumbnailWrapper} style={{ position: "relative" }}>
                    <img
                      src={cert.fotoSertifikat}
                      alt={cert.namaSertifikat}
                      className={styles.thumbnail}
                    />
                    <div className={styles.thumbnailOverlay}>
                      <span className={styles.previewBtn}>
                        <FiEye /> Lihat Detail
                      </span>
                    </div>
                    {/* <EditPhotoButton
                      loading={loadingId === cert.id}
                      onPhotoChange={(file) => handlePhotoChange(cert, file)}
                    /> */}
                  </div>

                  <div className={styles.cardBody}>
                    <span className={styles.kategoriBadge}>{cert.kategori}</span>
                    <h3 className={styles.certName}>{cert.namaSertifikat}</h3>
                    <p className={styles.issuer}>Penerbit: <strong>{cert.penerbit}</strong></p>
                    
                    <div className={styles.divider}></div>
                    
                    <div className={styles.cardFooter}>
                      <div>
                        <span className={styles.studentLabel}>Pemegang:</span>
                        <h4 className={styles.studentName}>{cert.nama}</h4>
                      </div>
                      <span className={styles.dateText}>{cert.tanggal}</span>
                    </div>
                  </div>
                </motion.div>
              ))
            ) : (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className={styles.noResults}
              >
                <h3>Sertifikat Tidak Ditemukan</h3>
                <p>Silakan coba kata kunci pencarian atau filter kategori lainnya.</p>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      </div>

      {activeModalCert && (
        <CertificateModal
          cert={activeModalCert}
          onClose={() => setActiveModalCert(null)}
        />
      )}
    </div>
  );
}
