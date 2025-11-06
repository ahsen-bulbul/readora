// src/context/AuthContext.js

import React, { createContext, useState, useEffect, useContext } from 'react';

// Context'i oluştur
const AuthContext = createContext();

// Provider bileşeni (App.js'i bununla sarmalayacağız)
export const AuthProvider = ({ children }) => {
    // State'i tanımla
    const [isAuthenticated, setIsAuthenticated] = useState(false);

    // Uygulama yüklendiğinde (veya AuthProvider yüklendiğinde) token'ı kontrol et
    useEffect(() => {
        const token = localStorage.getItem('token');
        setIsAuthenticated(!!token);
    }, []);

    // Token'ı silme ve durumu güncelleme
    const logout = () => {
        localStorage.removeItem('token');
        setIsAuthenticated(false);
    };

    // Tüm bileşenlere sağlanacak değerler
    const contextValue = {
        isAuthenticated,
        setIsAuthenticated, // Login bileşeninin durumu güncellemesi için
        logout,
    };

    return (
        <AuthContext.Provider value={contextValue}>
            {children}
        </AuthContext.Provider>
    );
};

// Context'i kolayca kullanmak için kanca (hook)
export const useAuth = () => {
    return useContext(AuthContext);
};