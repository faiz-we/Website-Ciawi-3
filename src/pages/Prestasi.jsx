import React, { useState, useEffect, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { FiCalendar, FiGlobe, FiMapPin, FiStar } from "react-icons/fi";
import { getData, STORAGE_KEYS, fetchPhotos, uploadPhoto } from "../utils/storage";
import EditPhotoButton from "../components/EditPhotoButton";
import styles from "./Prestasi.module.css";

const containerVariants = {
  initial: {},
  animate: {
    transition: { staggerChildren: 0.15 }
  }
};

const timelineItemVariants = {
  initial: { opacity: 0, y: 50 },
  animate: { 
    opacity: 1, 
    y: 0,
    transition: { type: "spring", stiffness: 100, damping: 20 }
  }
};

export default function Prestasi() {
  const [prestasiList, setPrestasiList] = useState([]);
  const [photoMap, setPhotoMap] = useState({});
  const [loadingId, setLoadingId] = useState(null);
  const [filterLevel, setFilterLevel] = useState("ALL");

  useEffect(() => {
    const load = async () => {
      const photos = await fetchPhotos(STORAGE_KEYS.PRESTASI);
      setPhotoMap(photos);
      setPrestasiList(getData(STORAGE_KEYS.PRESTASI, photos));
    };
    load();
  }, []);

  const handlePhotoChange = async (item, file) => {
    setLoadingId(item.id);
    try {
      const url = await uploadPhoto(STORAGE_KEYS.PRESTASI, item.id, file);
      if (url) {
        const newMap = { ...photoMap, [String(item.id)]: url };
        setPhotoMap(newMap);
        setPrestasiList(getData(STORAGE_KEYS.PRESTASI, newMap));
      }
    } finally {
      setLoadingId(null);
    }
  };

  const filteredPrestasi = useMemo(() => {
    const sorted = [...prestasiList].sort((a, b) => b.tahun - a.tahun);
    if (filterLevel === "ALL") return sorted;
    return sorted.filter((p) => p.tingkat === filterLevel);
  }, [prestasiList, filterLevel]);

  const getLevelBadgeStyle = (tingkat) => {
    switch (tingkat.toLowerCase()) {
      case "nasional": return styles.badgeNasional;
      case "provinsi": return styles.badgeProvinsi;
      case "kabupaten": return styles.badgeKabupaten;
      default: return styles.badgeSekolah;
    }
  };

  return (
    <div className={styles.page}>
      <div className="page-header">
        <div className="container">
          <motion.h1
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            Prestasi Siswa Rayon
          </motion.h1>
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.5, delay: 0.2 }}
          >
            Menyajikan rekaman jejak prestasi, penghargaan, dan kejuaraan yang berhasil diraih oleh siswa-siswi berbakat Rayon Ciawi 3.
          </motion.p>
        </div>
      </div>

      <div className="container">
        <div className={styles.filterContainer}>
          {["ALL", "Nasional", "Provinsi", "Kabupaten", "Sekolah"].map((level) => (
            <button
              key={level}
              onClick={() => setFilterLevel(level)}
              className={`${styles.filterBtn} ${filterLevel === level ? styles.filterActive : ""}`}
            >
              {level === "ALL" ? "Semua Tingkat" : level}
            </button>
          ))}
        </div>

        <div className={styles.timelineContainer}>
          <div className={styles.timelineLine}></div>

          <motion.div
            variants={containerVariants}
            initial="initial"
            animate="animate"
            key={filterLevel}
            className={styles.timelineGrid}
          >
            <AnimatePresence mode="popLayout">
              {filteredPrestasi.length > 0 ? (
                filteredPrestasi.map((item, index) => {
                  const isEven = index % 2 === 0;
                  return (
                    <motion.div
                      key={item.id}
                      variants={timelineItemVariants}
                      layout
                      className={`${styles.timelineItem} ${isEven ? styles.leftSide : styles.rightSide}`}
                    >
                      <div className={styles.timelineDot}>
                        <FiStar className={styles.dotIcon} />
                      </div>

                      <motion.div 
                        whileHover={{ y: -5, boxShadow: "var(--shadow-lg)" }}
                        className={`${styles.card} glass`}
                      >
                        <div className={styles.cardHeader}>
                          <span className={`${styles.levelBadge} ${getLevelBadgeStyle(item.tingkat)}`}>
                            {item.tingkat === "Nasional" ? <FiGlobe /> : <FiMapPin />} {item.tingkat}
                          </span>
                          <span className={styles.yearBadge}>
                            <FiCalendar /> {item.tahun}
                          </span>
                        </div>

                        <h3 className={styles.achTitle}>{item.prestasi}</h3>
                        
                        <div className={styles.studentInfo}>
                          <div style={{ position: "relative", display: "inline-block" }}>
                            <img
                              src={item.foto}
                              alt={item.nama}
                              className={styles.studentPhoto}
                            />
                            {/* <EditPhotoButton
                              loading={loadingId === item.id}
                              onPhotoChange={(file) => handlePhotoChange(item, file)}
                            /> */}
                          </div>
                          <div>
                            <span className={styles.studentLabel}>Diraih oleh:</span>
                            <h4 className={styles.studentName}>{item.nama}</h4>
                          </div>
                        </div>

                        <p className={styles.desc}>{item.deskripsi}</p>
                      </motion.div>
                    </motion.div>
                  );
                })
              ) : (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className={styles.noResults}
                >
                  <h3>Belum Ada Data Prestasi</h3>
                  <p>Tidak ada prestasi siswa yang terdaftar untuk tingkat ini.</p>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
