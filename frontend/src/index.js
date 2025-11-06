// src/index.js
import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import { AuthProvider } from './context/AuthContext'; // 🔥 YENİ

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(
  <React.StrictMode>
    <AuthProvider> {/* 🔥 AuthProvider ile sarmala */}
      <App />
    </AuthProvider>
  </React.StrictMode>
);