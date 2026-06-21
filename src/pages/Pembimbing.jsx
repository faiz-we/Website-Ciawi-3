import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { FiMail, FiInstagram, FiLinkedin } from "react-icons/fi";
import { getData, STORAGE_KEYS, fetchPhotos, uploadPhoto } from "../utils/storage";
import EditPhotoButton from "../components/EditPhotoButton";
import styles from "./Pembimbing.module.css";

const containerVariants = {
  initial: {},
  animate: {
    transition: { staggerChildren: 0.15 },
  },
};

const cardVariants = {
  initial: { opacity: 0, y: 40 },
  animate: { 
    opacity: 1, 
    y: 0,
    transition: { duration: 0.6, ease: [0.6, -0.05, 0.01, 0.9] } 
  },
};

export default function Pembimbing() {
  const [pembimbing, setPembimbing] = useState([]);
  const [photoMap, setPhotoMap] = useState({});
  const [loadingId, setLoadingId] = useState(null);

  useEffect(() => {
    const load = async () => {
      const photos = await fetchPhotos(STORAGE_KEYS.PEMBIMBING);
      setPhotoMap(photos);
      setPembimbing(getData(STORAGE_KEYS.PEMBIMBING, photos));
    };
    load();
  }, []);

  const handlePhotoChange = async (mentor, file) => {
    setLoadingId(mentor.id);
    try {
      const url = await uploadPhoto(STORAGE_KEYS.PEMBIMBING, mentor.id, file);
      if (url) {
        const newMap = { ...photoMap, [String(mentor.id)]: url };
        setPhotoMap(newMap);
        setPembimbing(getData(STORAGE_KEYS.PEMBIMBING, newMap));
      }
    } finally {
      setLoadingId(null);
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
            Pembimbing Rayon
          </motion.h1>
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.5, delay: 0.2 }}
          >
            Mengenal lebih dekat para guru pembimbing yang membina, mengarahkan, dan mendampingi siswa-siswi Rayon Ciawi 3.
          </motion.p>
        </div>
      </div>

      <div className="container">
        <motion.div
          variants={containerVariants}
          initial="initial"
          animate="animate"
          className={styles.grid}
        >
          {pembimbing.map((mentor) => (
            <motion.div
              key={mentor.id}
              variants={cardVariants}
              whileHover={{ 
                y: -10,
                boxShadow: "var(--shadow-card-hover)",
                borderColor: "var(--brand-yellow)",
                transition: { duration: 0.25, ease: "easeInOut" }
              }}
              className={styles.card}
            >
              <div className={styles.photoContainer} style={{ position: "relative" }}>
                <img
                  src={mentor.foto}
                  alt={mentor.nama}
                  className={styles.photo}
                />
                <div className={styles.rayonTag}>Rayon {mentor.rayon}</div>
                {/* <EditPhotoButton
                  loading={loadingId === mentor.id}
                  onPhotoChange={(file) => handlePhotoChange(mentor, file)}
                /> */}
              </div>

              <div className={styles.info}>
                <span className={styles.roleTag}>{mentor.jabatan}</span>
                <h2 className={styles.name}>{mentor.nama}</h2>
                
                <div className={styles.divider}></div>
                
                <div className={styles.mottoWrapper}>
                  <span className={styles.mottoLabel}>Motto:</span>
                  <p className={styles.motto}>"{mentor.motto}"</p>
                </div>

                <p className={styles.desc}>{mentor.deskripsi}</p>
              </div>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </div>
  );
}
