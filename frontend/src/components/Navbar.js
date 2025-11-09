import React from "react";
import { NavLink, useNavigate } from "react-router-dom";

const Navbar = () => {
  const navigate = useNavigate();

  const handleLogout = () => {
    localStorage.removeItem("access_token");
    window.dispatchEvent(new Event("storage"));
    navigate("/login");
  };

  const getLinkClass = ({ isActive }) =>
    `navbar-link ${isActive ? "active" : ""}`.trim();

  return (
    <header className="navbar">
      <div className="navbar-brand" onClick={() => navigate("/")}>
        Readora
      </div>
      <nav className="navbar-links">
        <NavLink to="/" className={getLinkClass}>
          Ana Sayfa
        </NavLink>
        <NavLink to="/books" className={getLinkClass}>
          Kitaplar
        </NavLink>
        <NavLink to="/add" className={getLinkClass}>
          Kitap Ekle
        </NavLink>
        <NavLink to="/profile" className={getLinkClass}>
          Profil
        </NavLink>
        <button type="button" className="navbar-logout" onClick={handleLogout}>
          Çıkış
        </button>
      </nav>
    </header>
  );
};

export default Navbar;
