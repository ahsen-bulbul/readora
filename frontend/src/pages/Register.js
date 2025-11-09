import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import API from "../api/api";

function Register() {
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const navigate = useNavigate();

  const handleRegister = async (e) => {
    e.preventDefault();
    try {
      await API.post("/users/register", { username, email, password });
      alert("Kayıt başarılı! Şimdi giriş yapabilirsin.");
      navigate("/login");
    } catch (err) {
      alert("Kayıt sırasında bir hata oluştu");
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-card">
        <h2 className="auth-title">Kayıt Ol</h2>
        <p className="auth-subtitle">Hemen kaydol ve kitaplarını paylaşmaya başla.</p>
        <form onSubmit={handleRegister} className="auth-form">
          <label>
            Kullanıcı Adı
            <input
              type="text"
              placeholder="kullanici"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              required
            />
          </label>
          <label>
            E-posta
            <input
              type="email"
              placeholder="ornek@mail.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </label>
          <label>
            Şifre
            <input
              type="password"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </label>
          <button type="submit" className="auth-button">
            Kayıt Ol
          </button>
        </form>
        <p className="auth-helper">
          Zaten hesabın var mı? <Link to="/login">Giriş Yap</Link>
        </p>
      </div>
    </div>
  );
}

export default Register;
