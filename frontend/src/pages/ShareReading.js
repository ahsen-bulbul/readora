import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { getCurrentUser } from "../api/api";
import ShareReadingPanel from "../components/ShareReadingPanel";

const ShareReading = () => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const loadUser = async () => {
      try {
        const userData = await getCurrentUser();
        setUser(userData);
      } catch (err) {
        console.error("Kullanıcı bilgisi alınamadı", err);
        setUser(null);
      } finally {
        setLoading(false);
      }
    };
    loadUser();
  }, []);

  if (loading) {
    return (
      <div className="page-state">
        <div className="loader" />
        <p className="state-text">Yükleniyor...</p>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="page-state">
        <div className="state-card error">
          <p>Kullanıcı bilgisi alınamadı.</p>
        </div>
      </div>
    );
  }

  if (!["reader", "author"].includes(user.role)) {
    return (
      <div className="page-state">
        <div className="state-card">
          <p>Sadece okur veya yazar hesapları okuma kaydı paylaşabilir.</p>
          <button
            type="button"
            className="secondary"
            onClick={() => navigate("/")}
          >
            Ana Sayfaya Dön
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="add-book-page share-reading-single">
      <ShareReadingPanel />
    </div>
  );
};

export default ShareReading;
