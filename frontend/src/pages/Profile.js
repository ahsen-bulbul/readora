// Profile.js
import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { uploadProfile } from "../services/api";

export default function Profile() {
  const [user, setUser] = useState(null);
  const [msg, setMsg] = useState("");
  const [file, setFile] = useState(null);
  const navigate = useNavigate();

  const token = localStorage.getItem("token");

  useEffect(() => {
    if (!token) {
      navigate("/login");
      return;
    }

    (async () => {
      try {
        const res = await fetch("http://127.0.0.1:8000/users/me", {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (res.status === 200) {
          const data = await res.json();
          setUser(data);
        } else {
          // token geçersiz veya başka hata
          localStorage.removeItem("token");
          navigate("/login");
        }
      } catch (err) {
        console.error(err);
        setMsg("Sunucuya bağlanılamadı.");
      }
    })();
  }, [token, navigate]);

  const handleUpload = async () => {
    if (!file) return setMsg("Önce bir dosya seçin.");
    try {
      const data = await uploadProfile(file, token); // services/api.uploadProfile kullanır
      if (data.detail || data.message) setMsg(data.detail || data.message);
      else setMsg("Profil fotoğrafı yüklendi.");
      // yeniden yükle
      const r = await fetch("http://127.0.0.1:8000/users/me", {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (r.ok) setUser(await r.json());
    } catch (err) {
      console.error(err);
      setMsg("Yükleme sırasında hata oluştu.");
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    navigate("/login");
  };

  if (!user) {
    return <div style={{ textAlign: "center", marginTop: 80 }}>Yükleniyor...</div>;
  }

  // profile_image sütununda eğer relative path saklıysa full URL oluştur:
  const profileUrl = user.profile_image
    ? (user.profile_image.startsWith("http") ? user.profile_image : `http://127.0.0.1:8000${user.profile_image}`)
    : null;

  return (
    <div style={{ maxWidth: 900, margin: "40px auto", padding: 20 }}>
      <div style={{ display: "flex", gap: 24 }}>
        <div style={{ width: 260, textAlign: "center" }}>
          <div style={{
            width: 220, height: 220, borderRadius: 12, overflow: "hidden", background: "#eee", margin: "0 auto"
          }}>
            {profileUrl ? (
              <img src={profileUrl} alt="profile" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
            ) : (
              <div style={{display:"flex", alignItems:"center", justifyContent:"center", height:"100%", color:"#666"}}>
                Profil Fotoğrafı Yok
              </div>
            )}
          </div>

          <div style={{ marginTop: 12 }}>
            <input
              type="file"
              accept="image/*"
              onChange={(e) => setFile(e.target.files[0])}
            />
            <button onClick={handleUpload} style={{ display: "block", marginTop: 8 }}>Yükle</button>
          </div>

          <button onClick={handleLogout} style={{ marginTop: 16, display: "block" }}>Çıkış Yap</button>
          {msg && <p style={{ marginTop: 10 }}>{msg}</p>}
        </div>

        <div style={{ flex: 1 }}>
          <h2>{user.username}</h2>
          <p><strong>Email:</strong> {user.email}</p>
          <p><strong>Kayıt:</strong> {new Date(user.created_at).toLocaleString()}</p>
          {/* İleride: user.note_count veya benzeri alanlar gösterilebilir */}
        </div>
      </div>
    </div>
  );
}
