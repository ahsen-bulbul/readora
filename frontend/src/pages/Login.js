import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import API from "../api/api";

function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    try {
      const res = await API.post("/users/login", { email, password });
      const { access_token, user } = res.data;
      localStorage.setItem("access_token", access_token);
      if (user?.role) {
        localStorage.setItem("user_role", user.role);
      } else {
        localStorage.removeItem("user_role");
      }
      window.dispatchEvent(new Event("storage"));
      const targetRoute = user?.role === "author" ? "/books" : "/";
      navigate(targetRoute);
    } catch (err) {
      alert("Geçersiz e-posta veya şifre");
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-card">
        <h2 className="auth-title">Giriş Yap</h2>
        <p className="auth-subtitle">Hesabınla giriş yap ve kitaplarını yönet.</p>
        <form onSubmit={handleLogin} className="auth-form">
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
            Giriş Yap
          </button>
        </form>
        <p className="auth-helper">
          Hesabın yok mu? <Link to="/register">Kayıt ol</Link>
        </p>
      </div>
    </div>
  );
}

export default Login;
