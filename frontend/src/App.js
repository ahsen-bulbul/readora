// src/App.js (Düzeltilmiş ve Tam Hali)

import React from "react";
import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import Home from "./pages/Home";       // Artık kullanılacak
import Login from "./pages/Login";
import Register from "./pages/Register"; // Artık kullanılacak
import Profile from "./pages/Profile";
import { useAuth } from "./context/AuthContext";

function App() {
    const { isAuthenticated } = useAuth();

    return (
        <Router>
            <Routes>
                {/* 1. 🏠 ANASAYFA ROTASI EKLENDİ */}
                <Route path="/" element={<Home />} /> 

                {/* 2. Giriş Sayfası (Kullanıcı girdiyse profile yönlendir) */}
                <Route
                    path="/login"
                    element={isAuthenticated ? <Navigate to="/profile" /> : <Login />}
                />

                {/* 3. ✍️ KAYIT OLMA ROTASI EKLENDİ */}
                <Route
                    path="/register"
                    // Giriş yaptıysa yine profile yönlendir
                    element={isAuthenticated ? <Navigate to="/profile" /> : <Register />}
                />

                {/* 4. Profil Sayfası (Korumalı Rota) */}
                <Route
                    path="/profile"
                    element={isAuthenticated ? <Profile /> : <Navigate to="/login" />}
                />
            </Routes>
        </Router>
    );
}

export default App;