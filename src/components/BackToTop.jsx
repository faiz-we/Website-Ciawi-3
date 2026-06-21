import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { FiArrowUp } from "react-icons/fi";
import styles from "./BackToTop.module.css";

export default function BackToTop() {
  const [isVisible, setIsVisible] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0);

  useEffect(() => {
    const handleScroll = () => {
      const scrolled = window.scrollY;
      const height = document.documentElement.scrollHeight - window.innerHeight;
      
      if (scrolled > 400) {
        setIsVisible(true);
      } else {
        setIsVisible(false);
      }

      if (height > 0) {
        setScrollProgress((scrolled / height) * 100);
      }
    };

    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const scrollToTop = () => {
    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  // SVG parameters for scroll progress ring
  const radius = 20;
  const strokeWidth = 3;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (scrollProgress / 100) * circumference;

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.button
          initial={{ opacity: 0, scale: 0.5, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.5, y: 20 }}
          whileHover={{ scale: 1.1, y: -4 }}
          whileTap={{ scale: 0.9 }}
          onClick={scrollToTop}
          className={`${styles.button} glass`}
          aria-label="Back to Top"
        >
          {/* Progress Circle Ring */}
          <svg className={styles.progressRing} width="48" height="48">
            <circle
              className={styles.circleBg}
              stroke="rgba(35, 87, 137, 0.1)"
              fill="transparent"
              strokeWidth={strokeWidth}
              r={radius}
              cx="24"
              cy="24"
            />
            <circle
              className={styles.circleProgress}
              stroke="var(--brand-red)"
              fill="transparent"
              strokeWidth={strokeWidth}
              strokeDasharray={circumference}
              strokeDashoffset={strokeDashoffset}
              strokeLinecap="round"
              r={radius}
              cx="24"
              cy="24"
            />
          </svg>
          <FiArrowUp className={styles.icon} />
        </motion.button>
      )}
    </AnimatePresence>
  );
}
