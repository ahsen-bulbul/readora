import React from "react";
import { NavLink, useNavigate } from "react-router-dom";

const Navbar = () => {
  const navigate = useNavigate();

  const handleLogout = () => {
    localStorage.removeItem("access_token");
    localStorage.removeItem("user_role");
    window.dispatchEvent(new Event("storage"));
    navigate("/login");
  };

  const role = localStorage.getItem("user_role");
  const isAuthor = role === "author";
  const isReader = role === "reader";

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
        {isAuthor && (
          <NavLink to="/add" className={getLinkClass}>
            Kitap Ekle
          </NavLink>
        )}
        {isReader && (
          <NavLink to="/share" className={getLinkClass}>
            Okuma Paylaş
          </NavLink>
        )}
        <NavLink to="/notifications" className={getLinkClass}>
          Bildirimler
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
