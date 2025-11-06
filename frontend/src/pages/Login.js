// src/pages/Login.js (Düzeltilmiş ve Tam Kod)

import React, { useState } from "react";
import { loginUser } from "../services/api";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

function Login() {
  // 🔥 EKSİK OLAN STATE TANIMLAMALARI BURAYA GELDİ:
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  
  // React Router ve Context kancaları
  const navigate = useNavigate();
  const { setIsAuthenticated } = useAuth(); 

  async function handleSubmit(e) {
    e.preventDefault();

    try {
      // 1. email ve password başarıyla kullanıldı.
      const data = await loginUser({ email, password });

      if (data.access_token) {
        localStorage.setItem("token", data.access_token);
        
        setIsAuthenticated(true); 
        
        // 2. setMessage başarıyla kullanıldı.
        setMessage("✅ Giriş başarılı! Profil sayfasına yönlendiriliyorsunuz...");

        setTimeout(() => {
          navigate("/profile"); 
        }, 1000);
      } 
      else if (data.detail) {
        setMessage("❌ " + data.detail);
      } 
      else {
        setMessage("⚠️ Beklenmedik bir yanıt alındı.");
      }
    } catch (err) {
      console.error(err);
      setMessage("🚫 Sunucuya bağlanılamadı.");
    }
  }

  // 🔥 return() kısmı da eksik, formun görünmesi için eklenmeli.
  return (
    // Görünüm (styles objesini dahil etmedim, sizde muhtemelen altta tanımlı)
    <div style={styles.container}> 
      <div style={styles.card}>
        <h2>Giriş Yap</h2>
        {/* onSubmit={handleSubmit} fonksiyonunuzu burada çağırır */}
        <form onSubmit={handleSubmit}> 
          <input
            type="email"
            placeholder="E-posta"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
          <input
            type="password"
            placeholder="Şifre"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
          <button type="submit">Giriş</button>
        </form>

        {message && <p>{message}</p>}
      </div>
    </div>
  );
}

// styles objesi buraya gelecek (eskisinden kopyalayabilirsiniz)
const styles = { /* ... */ }; 

export default Login;