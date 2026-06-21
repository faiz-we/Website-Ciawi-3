import React, { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { FiLock, FiX, FiCheck } from "react-icons/fi";
import styles from "./PinModal.module.css";

const ADMIN_PIN = "5783";

export default function PinModal({ isOpen, onSuccess, onClose }) {
  const [pin, setPin] = useState(["", "", "", ""]);
  const [error, setError] = useState(false);
  const [shake, setShake] = useState(false);
  const inputRefs = [useRef(), useRef(), useRef(), useRef()];

  useEffect(() => {
    if (isOpen) {
      setPin(["", "", "", ""]);
      setError(false);
      setTimeout(() => inputRefs[0].current?.focus(), 100);
    }
  }, [isOpen]); // eslint-disable-line react-hooks/exhaustive-deps

  const handleChange = (index, value) => {
    if (!/^\d?$/.test(value)) return;
    const newPin = [...pin];
    newPin[index] = value;
    setPin(newPin);
    setError(false);

    if (value && index < 3) {
      inputRefs[index + 1].current?.focus();
    }

    // Auto-check when all filled
    if (value && index === 3) {
      const fullPin = [...newPin.slice(0, 3), value].join("");
      checkPin(fullPin);
    }
  };

  const handleKeyDown = (index, e) => {
    if (e.key === "Backspace" && !pin[index] && index > 0) {
      inputRefs[index - 1].current?.focus();
    }
  };

  const checkPin = (fullPin) => {
    if (fullPin === ADMIN_PIN) {
      onSuccess();
      onClose();
    } else {
      setShake(true);
      setError(true);
      setPin(["", "", "", ""]);
      setTimeout(() => {
        setShake(false);
        inputRefs[0].current?.focus();
      }, 500);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    checkPin(pin.join(""));
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          className={styles.backdrop}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
        >
          <motion.div
            className={styles.modal}
            initial={{ scale: 0.85, opacity: 0, y: 20 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.85, opacity: 0, y: 20 }}
            transition={{ type: "spring", stiffness: 300, damping: 25 }}
            onClick={(e) => e.stopPropagation()}
          >
            {/* Close Button */}
            <button className={styles.closeBtn} onClick={onClose} aria-label="Tutup">
              <FiX />
            </button>

            {/* Icon */}
            <div className={styles.iconWrapper}>
              <FiLock className={styles.lockIcon} />
            </div>

            <h3 className={styles.title}>Masukkan PIN Admin</h3>
            <p className={styles.subtitle}>Fitur ini hanya untuk administrator rayon.</p>

            <form onSubmit={handleSubmit}>
              <motion.div
                className={styles.pinInputs}
                animate={shake ? { x: [-8, 8, -8, 8, 0] } : { x: 0 }}
                transition={{ duration: 0.4 }}
              >
                {pin.map((digit, i) => (
                  <input
                    key={i}
                    ref={inputRefs[i]}
                    type="password"
                    inputMode="numeric"
                    maxLength={1}
                    value={digit}
                    onChange={(e) => handleChange(i, e.target.value)}
                    onKeyDown={(e) => handleKeyDown(i, e)}
                    className={`${styles.pinInput} ${error ? styles.pinError : ""}`}
                    aria-label={`Digit PIN ke-${i + 1}`}
                  />
                ))}
              </motion.div>

              {error && (
                <motion.p
                  className={styles.errorMsg}
                  initial={{ opacity: 0, y: -5 }}
                  animate={{ opacity: 1, y: 0 }}
                >
                  PIN salah. Coba lagi.
                </motion.p>
              )}

              <button type="submit" className={styles.submitBtn}>
                <FiCheck /> Konfirmasi
              </button>
            </form>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
