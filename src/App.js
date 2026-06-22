import React, { useEffect } from "react";
import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import { ThemeProvider } from "./hooks/useTheme";
import { initializeData } from "./utils/storage";
import RootLayout from "./layouts/RootLayout";
import Home from "./pages/Home";
import Pembimbing from "./pages/Pembimbing";
import Siswa from "./pages/Siswa";
import SiswaProfile from "./pages/SiswaProfile";
import Prestasi from "./pages/Prestasi";
import Sertifikat from "./pages/Sertifikat";
import Dokumentasi from "./pages/Dokumentasi";

function App() {
  useEffect(() => {
    initializeData();
  }, []);

  return (
    <ThemeProvider>
      <Router>
        <RootLayout>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/pembimbing" element={<Pembimbing />} />
            <Route path="/siswa" element={<Siswa />} />
            <Route path="/siswa/:id" element={<SiswaProfile />} />
            <Route path="/prestasi" element={<Prestasi />} />
            <Route path="/sertifikat" element={<Sertifikat />} />
            <Route path="/dokumentasi" element={<Dokumentasi />} />
            
            {/* Catch-all redirect to Home */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </RootLayout>
      </Router>
    </ThemeProvider>
  );
}

export default App;
