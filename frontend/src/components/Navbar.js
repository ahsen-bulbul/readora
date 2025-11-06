import React from "react";
import { Link } from "react-router-dom";
import "./Navbar.css";

function Navbar() {
  return (
    <nav className="navbar">
      <h2>📘 Readora</h2>
      <div>
        <Link to="/">Ana Sayfa</Link>
        <Link to="/login">Giriş</Link>
        <Link to="/register">Kayıt Ol</Link>
      </div>
    </nav>
  );
}

export default Navbar;
