import React, { useState, useEffect, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { FiCalendar, FiX, FiChevronLeft, FiChevronRight, FiMaximize2 } from "react-icons/fi";
import { getData, STORAGE_KEYS, fetchPhotos, uploadPhoto } from "../utils/storage";
import EditPhotoButton from "../components/EditPhotoButton";
import styles from "./Dokumentasi.module.css";

const containerVariants = {
  initial: {},
  animate: {
    transition: { staggerChildren: 0.05 }
  }
};

const itemVariants = {
  initial: { opacity: 0, scale: 0.95, y: 30 },
  animate: { 
    opacity: 1, 
    scale: 1, 
    y: 0, 
    transition: { type: "spring", stiffness: 200, damping: 22 } 
  },
  exit: { opacity: 0, scale: 0.95, y: 30, transition: { duration: 0.2 } }
};

export default function Dokumentasi() {
  const [dokumentasiList, setDokumentasiList] = useState([]);
  const [photoMap, setPhotoMap] = useState({});
  const [loadingId, setLoadingId] = useState(null);
  const [selectedCategory, setSelectedCategory] = useState("ALL");
  const [lightboxIndex, setLightboxIndex] = useState(null);

  useEffect(() => {
    const load = async () => {
      const photos = await fetchPhotos(STORAGE_KEYS.DOKUMENTASI);
      setPhotoMap(photos);
      setDokumentasiList(getData(STORAGE_KEYS.DOKUMENTASI, photos));
    };
    load();
  }, []);

  const handlePhotoChange = async (item, file) => {
    setLoadingId(item.id);
    try {
      const url = await uploadPhoto(STORAGE_KEYS.DOKUMENTASI, item.id, file);
      if (url) {
        const newMap = { ...photoMap, [String(item.id)]: url };
        setPhotoMap(newMap);
        setDokumentasiList(getData(STORAGE_KEYS.DOKUMENTASI, newMap));
      }
    } finally {
      setLoadingId(null);
    }
  };

  const categoriesList = useMemo(() => {
    const cats = new Set(dokumentasiList.map((d) => d.kategori));
    return ["ALL", ...Array.from(cats)];
  }, [dokumentasiList]);

  const filteredData = useMemo(() => {
    if (selectedCategory === "ALL") return dokumentasiList;
    return dokumentasiList.filter((d) => d.kategori === selectedCategory);
  }, [dokumentasiList, selectedCategory]);

  const openLightbox = (item) => {
    const globalIndex = dokumentasiList.findIndex((d) => d.id === item.id);
    setLightboxIndex(globalIndex);
  };

  const closeLightbox = () => setLightboxIndex(null);

  const navigateLightbox = (direction, e) => {
    e.stopPropagation();
    if (lightboxIndex === null) return;
    let newIndex = lightboxIndex + direction;
    if (newIndex < 0) newIndex = dokumentasiList.length - 1;
    if (newIndex >= dokumentasiList.length) newIndex = 0;
    setLightboxIndex(newIndex);
  };

  const activeLightboxItem = lightboxIndex !== null ? dokumentasiList[lightboxIndex] : null;

  return (
    <div className={styles.page}>
      <div className="page-header">
        <div className="container">
          <motion.h1
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            Dokumentasi Kegiatan
          </motion.h1>
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.5, delay: 0.2 }}
          >
            Jelajahi kumpulan momen berharga, agenda pembinaan, aksi sosial, dan kebersamaan di Rayon Ciawi 3.
          </motion.p>
        </div>
      </div>

      <div className="container">
        <div className={styles.filterContainer}>
          {categoriesList.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`${styles.filterBtn} ${selectedCategory === cat ? styles.filterActive : ""}`}
            >
              {cat === "ALL" ? "Semua Kegiatan" : cat}
            </button>
          ))}
        </div>

        <motion.div
          layout
          variants={containerVariants}
          initial="initial"
          animate="animate"
          key={selectedCategory}
          className={styles.gallery}
        >
          <AnimatePresence mode="popLayout">
            {filteredData.map((item) => (
              <motion.div
                key={item.id}
                layout
                variants={itemVariants}
                className={styles.galleryItem}
                onClick={() => openLightbox(item)}
              >
                <div className={styles.imageCard} style={{ position: "relative" }}>
                  <img
                    src={item.foto}
                    alt={item.namaKegiatan}
                    className={styles.photo}
                  />
                  <div className={styles.overlay}>
                    <FiMaximize2 className={styles.detailIcon} />
                    <div className={styles.overlayInfo}>
                      <span className={styles.overlayDate}>
                        <FiCalendar /> {item.tanggal}
                      </span>
                      <h3 className={styles.overlayTitle}>{item.namaKegiatan}</h3>
                    </div>
                  </div>
                  {/* <EditPhotoButton
                    loading={loadingId === item.id}
                    onPhotoChange={(file) => handlePhotoChange(item, file)}
                  /> */}
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </motion.div>
      </div>

      <AnimatePresence>
        {activeLightboxItem && (
          <motion.div
            className={styles.lightbox}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={closeLightbox}
          >
            <button className={styles.closeBtn} onClick={closeLightbox} aria-label="Close Lightbox">
              <FiX />
            </button>

            <button className={`${styles.navBtn} ${styles.prevBtn}`} onClick={(e) => navigateLightbox(-1, e)} aria-label="Previous image">
              <FiChevronLeft />
            </button>
            <button className={`${styles.navBtn} ${styles.nextBtn}`} onClick={(e) => navigateLightbox(1, e)} aria-label="Next image">
              <FiChevronRight />
            </button>

            <motion.div
              className={`${styles.lightboxContent} glass`}
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 20 }}
              transition={{ type: "spring", stiffness: 200, damping: 25 }}
              onClick={(e) => e.stopPropagation()}
            >
              <div className={styles.lightboxImageContainer}>
                <img
                  src={activeLightboxItem.foto}
                  alt={activeLightboxItem.namaKegiatan}
                  className={styles.lightboxImage}
                />
              </div>

              <div className={styles.lightboxDetails}>
                <div className={styles.lightboxHeader}>
                  <span className={styles.categoryBadge}>{activeLightboxItem.kategori}</span>
                  <span className={styles.lightboxDate}>
                    <FiCalendar /> {activeLightboxItem.tanggal}
                  </span>
                </div>
                <h2 className={styles.lightboxTitle}>{activeLightboxItem.namaKegiatan}</h2>
                <p className={styles.lightboxDesc}>{activeLightboxItem.deskripsi}</p>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
