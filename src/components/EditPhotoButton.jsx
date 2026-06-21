import React, { useRef, useState } from "react";
import { FiCamera, FiLoader } from "react-icons/fi";
import PinModal from "./PinModal";
import styles from "./EditPhotoButton.module.css";

/**
 * EditPhotoButton
 * Props:
 *  - onPhotoChange(file) : callback dipanggil dengan File object setelah foto dipilih
 *  - loading             : boolean, tampilkan spinner saat upload
 *  - className           : optional extra class
 */
export default function EditPhotoButton({ onPhotoChange, loading = false, className = "" }) {
  const [showPin, setShowPin] = useState(false);
  const [pinPassed, setPinPassed] = useState(false);
  const fileInputRef = useRef();

  const handleEditClick = (e) => {
    e.stopPropagation();
    if (loading) return;
    if (pinPassed) {
      fileInputRef.current?.click();
    } else {
      setShowPin(true);
    }
  };

  const handlePinSuccess = () => {
    setPinPassed(true);
    setTimeout(() => fileInputRef.current?.click(), 150);
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      alert("File harus berupa gambar (JPG, PNG, WEBP, dll).");
      return;
    }

    onPhotoChange(file);
    e.target.value = "";
  };

  return (
    <>
      <button
        className={`${styles.editBtn} ${loading ? styles.loading : ""} ${className}`}
        onClick={handleEditClick}
        title={loading ? "Mengupload..." : "Ganti Foto"}
        aria-label="Ganti Foto"
        type="button"
        disabled={loading}
      >
        {loading ? <FiLoader className={styles.spinner} /> : <FiCamera />}
      </button>

      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        className={styles.hiddenInput}
        onChange={handleFileChange}
        onClick={(e) => e.stopPropagation()}
      />

      <PinModal
        isOpen={showPin}
        onSuccess={handlePinSuccess}
        onClose={() => setShowPin(false)}
      />
    </>
  );
}
