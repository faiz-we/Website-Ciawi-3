import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { FiX, FiZoomIn, FiZoomOut, FiRotateCcw, FiDownload } from "react-icons/fi";
import styles from "./CertificateModal.module.css";

export default function CertificateModal({ cert, onClose }) {
  const [scale, setScale] = useState(1);

  if (!cert) return null;

  const handleZoomIn = () => setScale((prev) => Math.min(prev + 0.25, 3));
  const handleZoomOut = () => setScale((prev) => Math.max(prev - 0.25, 0.75));
  const handleReset = () => setScale(1);

  const handleDownload = () => {
    // Trigger download
    const link = document.createElement("a");
    link.href = cert.fotoSertifikat;
    link.target = "_blank";
    link.download = `${cert.namaSertifikat}-${cert.nama}.jpg`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <AnimatePresence>
      <motion.div
        className={styles.overlay}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
      >
        <motion.div
          className={`${styles.modalContainer} glass`}
          initial={{ scale: 0.9, opacity: 0, y: 30 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          exit={{ scale: 0.9, opacity: 0, y: 30 }}
          transition={{ type: "spring", damping: 25, stiffness: 300 }}
          onClick={(e) => e.stopPropagation()} // Prevent close on modal content click
        >
          {/* Header */}
          <div className={styles.header}>
            <div className={styles.meta}>
              <span className={styles.kategoriBadge}>{cert.kategori}</span>
              <h2 className={styles.title}>{cert.namaSertifikat}</h2>
              <p className={styles.subtitle}>
                Diberikan kepada <strong>{cert.nama}</strong> oleh {cert.penerbit} &bull; {cert.tanggal}
              </p>
            </div>
            <button className={styles.closeBtn} onClick={onClose} aria-label="Close modal">
              <FiX />
            </button>
          </div>

          {/* Body with Zoom wrapper */}
          <div className={styles.imageWrapper}>
            <div className={styles.imageOverflow}>
              <motion.img
                src={cert.fotoSertifikat}
                alt={cert.namaSertifikat}
                className={styles.certImage}
                style={{ transform: `scale(${scale})` }}
                animate={{ scale }}
                transition={{ duration: 0.15 }}
              />
            </div>

            {/* Float Controls */}
            <div className={styles.controls}>
              <button onClick={handleZoomOut} disabled={scale <= 0.75} title="Zoom Out" className={styles.controlBtn}>
                <FiZoomOut />
              </button>
              <button onClick={handleReset} disabled={scale === 1} title="Reset Zoom" className={styles.controlBtn}>
                <FiRotateCcw />
              </button>
              <button onClick={handleZoomIn} disabled={scale >= 3} title="Zoom In" className={styles.controlBtn}>
                <FiZoomIn />
              </button>
              <div className={styles.controlDivider}></div>
              <button onClick={handleDownload} title="Download" className={`${styles.controlBtn} ${styles.downloadBtn}`}>
                <FiDownload />
              </button>
            </div>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
