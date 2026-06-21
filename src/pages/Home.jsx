import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { FiUsers, FiAward, FiFileText, FiArrowRight } from "react-icons/fi";
import { getData, STORAGE_KEYS, fetchPhotos, uploadPhoto } from "../utils/storage";
import EditPhotoButton from "../components/EditPhotoButton";
import styles from "./Home.module.css";

const DEFAULT_HERO_IMG = "https://images.unsplash.com/photo-1522202176988-66273c2fd55f?auto=format&fit=crop&q=80&w=600";
const DEFAULT_CTA_IMG  = "https://images.unsplash.com/photo-1528605248644-14dd04022da1?auto=format&fit=crop&q=80&w=400";

// ID tetap untuk dua gambar di Home
const HERO_IMG_ID  = "hero";
const CTA_IMG_ID   = "cta";

const staggerContainer = {
  initial: {},
  animate: { transition: { staggerChildren: 0.15 } },
};

const fadeInUp = {
  initial: { opacity: 0, y: 30 },
  animate: { opacity: 1, y: 0, transition: { duration: 0.6, ease: "easeOut" } },
};

const floatVariants = (duration, delay) => ({
  animate: {
    y: [0, -12, 0],
    x: [0, 8, 0],
    rotate: [0, 5, 0],
    transition: { duration, delay, repeat: Infinity, repeatType: "reverse", ease: "easeInOut" },
  },
});

export default function Home() {
  const [mousePos, setMousePos]     = useState({ x: 0, y: 0 });
  const [counts, setCounts]         = useState({ siswa: 12, prestasi: 7, sertifikat: 6 });
  const [heroImg, setHeroImg]       = useState(DEFAULT_HERO_IMG);
  const [ctaImg, setCtaImg]         = useState(DEFAULT_CTA_IMG);
  const [loadingHero, setLoadingHero] = useState(false);
  const [loadingCta, setLoadingCta]   = useState(false);

  useEffect(() => {
    const load = async () => {
      // Hitung jumlah data
      const siswaList     = getData(STORAGE_KEYS.SISWA);
      const prestasiList  = getData(STORAGE_KEYS.PRESTASI);
      const sertifikatList = getData(STORAGE_KEYS.SERTIFIKAT);
      setCounts({
        siswa:      siswaList.length     || 12,
        prestasi:   prestasiList.length  || 7,
        sertifikat: sertifikatList.length || 6,
      });

      // Ambil foto home dari Supabase
      const photos = await fetchPhotos(STORAGE_KEYS.HOME);
      if (photos[HERO_IMG_ID]) setHeroImg(photos[HERO_IMG_ID]);
      if (photos[CTA_IMG_ID])  setCtaImg(photos[CTA_IMG_ID]);
    };
    load();
  }, []);

  const handleHeroChange = async (file) => {
    setLoadingHero(true);
    try {
      const url = await uploadPhoto(STORAGE_KEYS.HOME, HERO_IMG_ID, file);
      if (url) setHeroImg(url);
    } finally {
      setLoadingHero(false);
    }
  };

  const handleCtaChange = async (file) => {
    setLoadingCta(true);
    try {
      const url = await uploadPhoto(STORAGE_KEYS.HOME, CTA_IMG_ID, file);
      if (url) setCtaImg(url);
    } finally {
      setLoadingCta(false);
    }
  };

  const handleMouseMove = (e) => {
    const x = (e.clientX - window.innerWidth  / 2) / 40;
    const y = (e.clientY - window.innerHeight / 2) / 40;
    setMousePos({ x, y });
  };

  return (
    <div className={styles.page} onMouseMove={handleMouseMove}>
      {/* Background Floating Elements */}
      <div className={styles.bgGlows}>
        <div className={`${styles.glow} ${styles.glow1} pulse-bg`}></div>
        <div className={`${styles.glow} ${styles.glow2} pulse-bg`}></div>
      </div>

      <div className={styles.shapesContainer}>
        <motion.div
          variants={floatVariants(6, 0)}
          animate="animate"
          className={`${styles.shape} ${styles.shapeCircle}`}
          style={{ transform: `translate(${mousePos.x}px, ${mousePos.y}px)` }}
        />
        <motion.div
          variants={floatVariants(8, 1)}
          animate="animate"
          className={`${styles.shape} ${styles.shapeTriangle}`}
          style={{ transform: `translate(${mousePos.x * -1.2}px, ${mousePos.y * -1.2}px)` }}
        />
        <motion.div
          variants={floatVariants(7, 0.5)}
          animate="animate"
          className={`${styles.shape} ${styles.shapeRing}`}
        />
      </div>

      {/* HERO SECTION */}
      <section className={styles.heroSection}>
        <div className="container">
          <div className={styles.heroGrid}>
            <motion.div
              variants={staggerContainer}
              initial="initial"
              animate="animate"
              className={styles.heroContent}
            >
              <motion.div variants={fadeInUp} className={styles.badge}>
                Rayon Resmi SMK Wikrama Bogor
              </motion.div>
              <motion.h1 variants={fadeInUp} className={styles.title}>
                Membentuk Pemimpin Masa Depan di <span className={styles.textHighlight}>Rayon Ciawi 3</span>
              </motion.h1>
              <motion.p variants={fadeInUp} className={styles.subtitle}>
                "Berkarakter, Kompeten, Berprestasi." Wadah pengembangan akhlak, kecerdasan digital, dan kepemimpinan kolaboratif demi menyongsong era industri modern.
              </motion.p>
              <motion.div variants={fadeInUp} className={styles.heroBtns}>
                <Link to="/siswa" className={`${styles.btn} ${styles.btnPrimary}`}>
                  Lihat Anggota <FiUsers className={styles.btnIcon} />
                </Link>
                <Link to="/prestasi" className={`${styles.btn} ${styles.btnSecondary}`}>
                  Lihat Prestasi <FiAward className={styles.btnIcon} />
                </Link>
              </motion.div>
            </motion.div>

            {/* Hero Image — bisa diedit */}
            <motion.div
              initial={{ opacity: 0, scale: 0.85 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.8, ease: "easeOut" }}
              className={styles.heroGraphicWrapper}
            >
              <div className={styles.imageCard} style={{ position: "relative" }}>
                <img
                  src={heroImg}
                  alt="Rayon Ciawi 3 members brainstorming"
                  className={styles.heroImage}
                />
                <div className={`${styles.overlayCard} glass`}>
                  <div className={styles.overlayText}>
                    <h4>Rayon Ciawi 3</h4>
                    <p>Bakti, Solidaritas, & Prestasi</p>
                  </div>
                  <div className={styles.overlayIconContainer}>
                    <FiUsers className={styles.overlayIcon} />
                  </div>
                </div>
                <EditPhotoButton
                  loading={loadingHero}
                  onPhotoChange={handleHeroChange}
                />
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* STATS SECTION */}
      <section className={styles.statsSection}>
        <div className="container">
          <motion.div
            variants={staggerContainer}
            initial="initial"
            whileInView="animate"
            viewport={{ once: true, margin: "-100px" }}
            className={styles.statsGrid}
          >
            <motion.div variants={fadeInUp} className={`${styles.statCard} glass`}>
              <div className={`${styles.statIconWrapper} ${styles.bgNavy}`}><FiUsers /></div>
              <div className={styles.statInfo}>
                <h3>{counts.siswa}</h3>
                <p>Siswa Aktif</p>
              </div>
            </motion.div>
            <motion.div variants={fadeInUp} className={`${styles.statCard} glass`}>
              <div className={`${styles.statIconWrapper} ${styles.bgRed}`}><FiAward /></div>
              <div className={styles.statInfo}>
                <h3>{counts.prestasi}+</h3>
                <p>Prestasi Juara</p>
              </div>
            </motion.div>
            <motion.div variants={fadeInUp} className={`${styles.statCard} glass`}>
              <div className={`${styles.statIconWrapper} ${styles.bgYellow}`}><FiFileText /></div>
              <div className={styles.statInfo}>
                <h3>{counts.sertifikat}+</h3>
                <p>Sertifikat Kompetensi</p>
              </div>
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* CORE VALUES SECTION */}
      <section className={styles.valuesSection}>
        <div className="container">
          <div className={styles.sectionHeader}>
            <span className={styles.sectionBadge}>Nilai-Nilai Utama</span>
            <h2>Prinsip Kehidupan Rayon Kami</h2>
            <p>Rayon Ciawi 3 dibangun di atas pondasi karakter kuat yang membimbing kehidupan sehari-hari siswa di sekolah maupun di luar sekolah.</p>
          </div>
          <div className={styles.valuesGrid}>
            <div className={styles.valueCard}>
              <div className={styles.valueNumber}>01</div>
              <h3>Karakter Utama (Disiplin)</h3>
              <p>Menghargai waktu, mematuhi tata tertib sekolah, dan menjaga integritas diri sebagai cermin profesionalisme masa depan.</p>
            </div>
            <div className={styles.valueCard}>
              <div className={styles.valueNumber}>02</div>
              <h3>Kompetensi Digital</h3>
              <p>Meningkatkan keterampilan akademis dan kejuruan secara konsisten demi menghasilkan karya teknologi yang berdaya saing global.</p>
            </div>
            <div className={styles.valueCard}>
              <div className={styles.valueNumber}>03</div>
              <h3>Solidaritas Tinggi</h3>
              <p>Mengedepankan persaudaraan, saling tolong-menolong, mentoring antar angkatan, serta empati sosial bagi sesama keluarga besar rayon.</p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA SECTION */}
      <section className={styles.ctaSection}>
        <div className="container">
          <div className={`${styles.ctaCard} glass`}>
            <div className={styles.ctaContent}>
              <h2>Ingin Mengetahui Lebih Jauh Tentang Kegiatan Kami?</h2>
              <p>Lihat dokumentasi galeri foto kegiatan mingguan, asrama, bimbingan, bakti sosial, dan rekreasi kebersamaan Rayon Ciawi 3.</p>
              <Link to="/dokumentasi" className={styles.ctaBtn}>
                Lihat Galeri Dokumentasi <FiArrowRight />
              </Link>
            </div>
            {/* CTA Image — bisa diedit */}
            <div className={styles.ctaVisual} style={{ position: "relative" }}>
              <img
                src={ctaImg}
                alt="Wikrama student activities"
                className={styles.ctaImage}
              />
              <EditPhotoButton
                loading={loadingCta}
                onPhotoChange={handleCtaChange}
              />
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
