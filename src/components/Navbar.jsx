import React, { useState, useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { FiSun, FiMoon, FiMenu, FiX, FiAward, FiUsers, FiHome, FiFileText, FiImage } from "react-icons/fi";
import { useTheme } from "../hooks/useTheme";
import styles from "./Navbar.module.css";

const navItems = [
  { path: "/", label: "Home", icon: FiHome },
  { path: "/pembimbing", label: "Pembimbing", icon: FiUsers },
  { path: "/siswa", label: "Siswa", icon: FiUsers },
  { path: "/prestasi", label: "Prestasi", icon: FiAward },
  { path: "/sertifikat", label: "Sertifikat", icon: FiFileText },
  { path: "/dokumentasi", label: "Dokumentasi", icon: FiImage },
];

export default function Navbar() {
  const { isDark, toggleTheme } = useTheme();
  const [isOpen, setIsOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const location = useLocation();

  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 20) {
        setScrolled(true);
      } else {
        setScrolled(false);
      }
    };

    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Close mobile menu on route change
  useEffect(() => {
    setIsOpen(false);
  }, [location]);

  return (
    <nav className={`${styles.navbar} ${scrolled ? styles.scrolled : ""} glass`}>
      <div className={styles.container}>
        {/* Brand Logo */}
        <Link to="/" className={styles.logo}>
          <span className={styles.logoAccent}>CIAWI</span>
          <span className={styles.logoText}>3</span>
        </Link>

        {/* Desktop Menu */}
        <div className={styles.desktopMenu}>
          {navItems.map((item) => {
            const isActive = location.pathname === item.path;
            const Icon = item.icon;
            return (
              <Link
                key={item.path}
                to={item.path}
                className={`${styles.navLink} ${isActive ? styles.active : ""}`}
              >
                <Icon className={styles.linkIcon} />
                <span>{item.label}</span>
                {isActive && (
                  <motion.div
                    layoutId="activeUnderline"
                    className={styles.underline}
                    transition={{ type: "spring", stiffness: 380, damping: 30 }}
                  />
                )}
              </Link>
            );
          })}
        </div>

        {/* Action Controls */}
        <div className={styles.controls}>
          <button
            onClick={toggleTheme}
            className={styles.themeToggle}
            aria-label="Toggle Theme"
          >
            {isDark ? <FiSun className={styles.iconSun} /> : <FiMoon className={styles.iconMoon} />}
          </button>

          <button
            onClick={() => setIsOpen(!isOpen)}
            className={styles.menuToggle}
            aria-label="Toggle Menu"
          >
            {isOpen ? <FiX /> : <FiMenu />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.2 }}
            className={`${styles.mobileMenu} glass`}
          >
            {navItems.map((item) => {
              const isActive = location.pathname === item.path;
              const Icon = item.icon;
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  className={`${styles.mobileLink} ${isActive ? styles.mobileActive : ""}`}
                >
                  <Icon className={styles.mobileLinkIcon} />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
}
