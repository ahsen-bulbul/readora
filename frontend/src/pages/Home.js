import React, { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  getCurrentUser,
  getReadings,
  searchUsers,
  likeReading,
} from "../api/api";

const Home = () => {
  const [user, setUser] = useState(null);
  const [readings, setReadings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [readingError, setReadingError] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [searchResults, setSearchResults] = useState([]);
  const [searchLoading, setSearchLoading] = useState(false);
  const [searchError, setSearchError] = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    const loadData = async () => {
      try {
        const [userData, readingData] = await Promise.all([
          getCurrentUser(),
          getReadings(),
        ]);
        setUser(userData);
        setReadings(readingData);
        setReadingError("");
      } catch (err) {
        console.error("Ana sayfa verileri alınamadı", err);
        setError("Bilgiler yüklenirken bir sorun oluştu.");
        setReadingError("Okuma paylaşımları yüklenemedi.");
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, []);

  const profileImage = user?.profile_image
    ? `http://localhost:8000/${user.profile_image}`
    : null;

  const otherReadings = useMemo(() => {
    if (!user) return readings;
    return readings.filter((reading) => reading.user_id !== user.id);
  }, [readings, user]);

  const handleSearch = async (e) => {
    e.preventDefault();
    const term = searchTerm.trim();
    if (!term) {
      setSearchResults([]);
      setSearchError("");
      return;
    }

    setSearchLoading(true);
    setSearchError("");
    try {
      const results = await searchUsers(term);
      setSearchResults(results);
      if (results.length === 0) {
        setSearchError("Sonuç bulunamadı.");
      }
    } catch (err) {
      console.error("Kullanıcı araması başarısız", err);
      setSearchError("Kullanıcı araması başarısız oldu.");
    } finally {
      setSearchLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="page-state">
        <div className="loader" />
        <p className="state-text">Yükleniyor...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="page-state">
        <div className="state-card error">
          <p>{error}</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="page-state">
        <div className="state-card">
          <p>Kullanıcı bilgileri bulunamadı.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="home">
      <section className="home-hero">
        <div className="home-hero-inner">
          <div className="home-hero-profile">
            <div className="home-avatar">
              {profileImage ? (
                <img src={profileImage} alt="Profil" />
              ) : (
                (user.username?.charAt(0) || "?").toUpperCase()
              )}
            </div>
            <div>
              <p className="home-hero-subtitle">Hoş geldin</p>
              <h1 className="home-hero-title">{user.username}</h1>
              <p className="home-hero-mail">{user.email}</p>
            </div>
          </div>
          <p className="home-hero-text">
            Topluluktaki diğer okurların paylaştığı okuma kayıtlarını aşağıda
            bulabilirsin. Sen de deneyimlerini paylaşmak için &quot;Okuma Paylaş&quot;
            sayfasına göz atabilirsin.
          </p>
        </div>
      </section>

      <section className="home-books">
        <div className="home-search">
          <form className="home-search-form" onSubmit={handleSearch}>
            <input
              type="text"
              placeholder="Kullanıcı ara..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
            <button type="submit" disabled={searchLoading}>
              {searchLoading ? "Aranıyor..." : "Ara"}
            </button>
          </form>
          {searchError && <p className="home-search-error">{searchError}</p>}
          {searchResults.length > 0 && (
            <div className="home-search-results">
              {searchResults.map((result) => (
                <div key={result.id} className="home-search-card">
                  <div className="home-search-avatar">
                    {result.profile_image ? (
                      <img
                        src={`http://localhost:8000/${result.profile_image}`}
                        alt={result.username}
                      />
                    ) : (
                      (result.username?.charAt(0) || "?").toUpperCase()
                    )}
                  </div>
                  <div>
                    <p>{result.username}</p>
                    <small>ID: {result.id}</small>
                  </div>
                  <button
                    type="button"
                    onClick={() => navigate(`/users/${result.id}`)}
                  >
                    Profili Gör
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      <section className="home-books">
        <header className="home-books-header">
          <div>
            <h2>Diğer Okurların Paylaşımları</h2>
            <p>Topluluktan gelen okuma kayıtları.</p>
          </div>
          <span className="home-books-count">{otherReadings.length}</span>
        </header>
        {readingError && <p className="home-search-error">{readingError}</p>}
        {otherReadings.length === 0 && !readingError ? (
          <div className="home-empty">Henüz okuma paylaşımı yok.</div>
        ) : (
          <div className="home-books-list">
            {otherReadings.map((reading) => (
              <article key={reading.id} className="home-book-card">
                <div className="home-book-head">
                  <div>
                    <h3>{reading.book?.title}</h3>
                    <p>
                      {reading.book?.author?.username ||
                        reading.book?.author_name ||
                        "Bilinmeyen Yazar"}
                    </p>
                  </div>
                  <span>{reading.rating}/5</span>
                </div>
                <p className="home-book-owner">
                  {reading.book?.author?.username ||
                    reading.book?.author_name ||
                    "Okur"}
                </p>
                {reading.comment && <p>{reading.comment}</p>}
                {reading.quote && <p className="home-book-rating">“{reading.quote}”</p>}
                {user && reading.user_id !== user.id && (
                  <div className="home-book-actions">
                    <button
                      type="button"
                      className="home-like-button"
                      onClick={() => handleReadingLike(reading.id)}
                    >
                      ❤ {reading.likes ?? 0}
                    </button>
                  </div>
                )}
                {reading.user_id === user.id && (
                  <p className="home-book-rating">❤ {reading.likes ?? 0}</p>
                )}
                <small>
                  {new Date(reading.created_at).toLocaleDateString("tr-TR")}
                </small>
              </article>
            ))}
          </div>
        )}
      </section>

    </div>
  );
};

export default Home;
  const handleReadingLike = async (readingId) => {
    try {
      const updated = await likeReading(readingId);
      setReadings((prev) =>
        prev.map((reading) =>
          reading.id === readingId ? { ...reading, likes: updated.likes } : reading
        )
      );
    } catch (err) {
      console.error("Okuma kaydı beğenilemedi", err);
    }
  };
