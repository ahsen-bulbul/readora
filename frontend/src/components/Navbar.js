import React from "react";
import { Link } from "react-router-dom";

const Navbar = () => {
  return (
    <nav className="navbar">
      <h1>Readora</h1>
      <ul>
        <li><Link to="/">Ana Sayfa</Link></li>
        <li><Link to="/books">Kitaplar</Link></li>
        <li><Link to="/addbook">Kitap Ekle</Link></li>
        <li><Link to="/login">Giriş</Link></li>
        <li><Link to="/register">Kayıt Ol</Link></li>
      </ul>
    </nav>
  );
};

export default Navbar;
