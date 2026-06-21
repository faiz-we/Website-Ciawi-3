import React, { useState, useEffect, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { FiSearch, FiMail, FiBookOpen, FiAward } from "react-icons/fi";
import { getData, STORAGE_KEYS, fetchPhotos, uploadPhoto, syncPhotoUrlToPrestasi } from "../utils/storage";
import EditPhotoButton from "../components/EditPhotoButton";
import styles from "./Siswa.module.css";

const containerVariants = {
  initial: {},
  animate: {
    transition: { staggerChildren: 0.05 }
  }
};

const cardVariants = {
  initial: { opacity: 0, scale: 0.9, y: 20 },
  animate: { 
    opacity: 1, 
    scale: 1, 
    y: 0,
    transition: { type: "spring", stiffness: 260, damping: 25 } 
  },
  exit: { opacity: 0, scale: 0.9, y: 20, transition: { duration: 0.2 } }
};

export default function Siswa() {
  const [siswaList, setSiswaList] = useState([]);
  const [photoMap, setPhotoMap] = useState({});
  const [loadingId, setLoadingId] = useState(null);
  const [activeTab, setActiveTab] = useState("Kelas 11");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedMajor, setSelectedMajor] = useState("ALL");
  const [hasAchievementsOnly, setHasAchievementsOnly] = useState(false);

  useEffect(() => {
    const load = async () => {
      const photos = await fetchPhotos(STORAGE_KEYS.SISWA);
      setPhotoMap(photos);
      setSiswaList(getData(STORAGE_KEYS.SISWA, photos));
    };
    load();
  }, []);

  const handlePhotoChange = async (student, file) => {
    setLoadingId(student.id);
    try {
      // Upload foto siswa ke Supabase
      const url = await uploadPhoto(STORAGE_KEYS.SISWA, student.id, file);
      if (url) {
        // Update tampilan halaman siswa
        const newMap = { ...photoMap, [String(student.id)]: url };
        setPhotoMap(newMap);
        setSiswaList(getData(STORAGE_KEYS.SISWA, newMap));

        // Sync URL yang sama ke Supabase untuk entry prestasi yang namanya cocok
        await syncPhotoUrlToPrestasi(student.nama, url);
      }
    } finally {
      setLoadingId(null);
    }
  };

  const majorsList = useMemo(() => {
    const majors = new Set(siswaList.map((s) => s.jurusan));
    return ["ALL", ...Array.from(majors)];
  }, [siswaList]);

  const filteredStudents = useMemo(() => {
    return siswaList.filter((student) => {
      const matchesTab = student.angkatan === activeTab;
      const matchesSearch = 
        student.nama.toLowerCase().includes(searchQuery.toLowerCase()) ||
        student.jurusan.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesMajor = selectedMajor === "ALL" || student.jurusan === selectedMajor;
      const matchesAchievements = !hasAchievementsOnly || (student.prestasi && student.prestasi.length > 0);
      return matchesTab && matchesSearch && matchesMajor && matchesAchievements;
    });
  }, [siswaList, activeTab, searchQuery, selectedMajor, hasAchievementsOnly]);

  return (
    <div className={styles.page}>
      <div className="page-header">
        <div className="container">
          <motion.h1
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            Profil Siswa Rayon
          </motion.h1>
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.5, delay: 0.2 }}
          >
            Menampilkan data siswa-siswi Rayon Ciawi 3 yang dikelompokkan berdasarkan angkatan kelas, lengkap dengan detail jurusan dan prestasi.
          </motion.p>
        </div>
      </div>

      <div className="container">
        <div className={`${styles.filterBar} glass`}>
          <div className={styles.searchBox}>
            <FiSearch className={styles.searchIcon} />
            <input
              type="text"
              placeholder="Cari nama atau jurusan..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className={styles.searchInput}
            />
          </div>

          <div className={styles.filters}>
            <div className={styles.selectWrapper}>
              <FiBookOpen className={styles.selectIcon} />
              <select
                value={selectedMajor}
                onChange={(e) => setSelectedMajor(e.target.value)}
                className={styles.selectInput}
              >
                {majorsList.map((major) => (
                  <option key={major} value={major}>
                    {major === "ALL" ? "Semua Jurusan" : major}
                  </option>
                ))}
              </select>
            </div>

            <label className={styles.checkboxLabel}>
              <input
                type="checkbox"
                checked={hasAchievementsOnly}
                onChange={(e) => setHasAchievementsOnly(e.target.checked)}
                className={styles.checkboxInput}
              />
              <span className={styles.checkboxCustom}></span>
              <FiAward className={styles.checkboxIcon} /> Berprestasi Saja
            </label>
          </div>
        </div>

        <div className={styles.tabsContainer}>
          {["Kelas 10", "Kelas 11", "Kelas 12"].map((grade) => (
            <button
              key={grade}
              onClick={() => setActiveTab(grade)}
              className={`${styles.tabBtn} ${activeTab === grade ? styles.tabActive : ""}`}
            >
              {grade}
            </button>
          ))}
        </div>

        <motion.div
          layout
          variants={containerVariants}
          initial="initial"
          animate="animate"
          className={styles.grid}
        >
          <AnimatePresence mode="popLayout">
            {filteredStudents.length > 0 ? (
              filteredStudents.map((student) => (
                <motion.div
                  key={student.id}
                  layout
                  variants={cardVariants}
                  whileHover={{ 
                    y: -8, 
                    boxShadow: "var(--glow-accent)",
                    transition: { duration: 0.25 }
                  }}
                  className={styles.card}
                >
                  <div className={styles.cardHeader}>
                    <div className={styles.photoFrame} style={{ position: "relative" }}>
                      <img
                        src={student.foto}
                        alt={student.nama}
                        className={styles.photo}
                      />
                      {/* <EditPhotoButton
                        loading={loadingId === student.id}
                        onPhotoChange={(file) => handlePhotoChange(student, file)}
                      /> */}
                    </div>  
                    <h3 className={styles.name}>{student.nama}</h3>
                    <span className={styles.majorTag}>{student.jurusan}</span>
                  </div>

                  <div className={styles.badgeSection}>
                    {student.prestasi && student.prestasi.length > 0 ? (
                      <span className={styles.achievementBadge}>
                        <FiAward /> {student.prestasi.length} Prestasi
                      </span>
                    ) : (
                      <span className={styles.emptyBadge}>Anggota Rayon</span>
                    )}
                  </div>

                  <div className={styles.overlay}>
                    <div className={styles.overlayContent}>
                      <p className={styles.motto}>"{student.motto || 'Berkarakter, Kompeten, Berprestasi.'}"</p>
                      
                      {student.prestasi && student.prestasi.length > 0 && (
                        <div className={styles.overlayAchievements}>
                          <h5>Prestasi Utama:</h5>
                          <ul>
                            {student.prestasi.map((p, idx) => (
                              <li key={idx}>{p}</li>
                            ))}
                          </ul>
                        </div>
                      )}
                      
                      <div className={styles.overlayFooter}>
                        <a href={`mailto:${student.email}`} className={styles.emailLink}>
                          <FiMail /> Hubungi
                        </a>
                      </div>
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
                <h3>Tidak Ada Hasil Ditemukan</h3>
                <p>Coba sesuaikan pencarian atau filter yang Anda gunakan.</p>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      </div>
    </div>
  );
}
