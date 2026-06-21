import React from "react";
import { Link } from "react-router-dom";
import { FiInstagram, FiYoutube, FiGlobe, FiGithub, FiHeart } from "react-icons/fi";
import styles from "./Footer.module.css";

export default function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className={styles.footer}>
      <div className={styles.container}>
        <div className={styles.grid}>
          {/* Brand Info */}
          <div className={styles.brandCol}>
            <Link to="/" className={styles.logo}>
              <span className={styles.logoAccent}>CIAWI</span>
              <span className={styles.logoText}>3</span>
            </Link>
            <p className={styles.description}>
              Rayon Ciawi 3 merupakan bagian dari keluarga besar SMK Wikrama Bogor. Berkomitmen membentuk karakter siswa yang beriman, bertakwa, berakhlak mulia, disiplin, serta unggul dalam kompetensi keahlian masing-masing.
            </p>
          </div>

          {/* Quick Links */}
          <div className={styles.linksCol}>
            <h3 className={styles.title}>Menu Cepat</h3>
            <ul className={styles.linkList}>
              <li><Link to="/">Beranda</Link></li>
              <li><Link to="/pembimbing">Profil Pembimbing</Link></li>
              <li><Link to="/siswa">Direktori Siswa</Link></li>
              <li><Link to="/prestasi">Prestasi Siswa</Link></li>
              <li><Link to="/sertifikat">Sertifikat</Link></li>
              <li><Link to="/dokumentasi">Dokumentasi Kegiatan</Link></li>
            </ul>
          </div>

          {/* Contact / Address Info */}
          <div className={styles.contactCol}>
            <h3 className={styles.title}>Sekolah Kami</h3>
            <p className={styles.contactItem}>
              <strong>SMK Wikrama Bogor</strong>
            </p>
            <p className={styles.contactItem}>
              Jl. Raya Wangun Kel. Sindangsari, Kec. Bogor Timur, Kota Bogor, Jawa Barat 16146.
            </p>
            <p className={styles.contactItem}>
              Email: <a href="mailto:info@smkwikrama.sch.id">info@smkwikrama.sch.id</a>
            </p>
            <p className={styles.contactItem}>
              Telp: (0251) 8242411
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}
