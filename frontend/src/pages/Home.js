import React, { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  getBooks,
  getCurrentUser,
  searchUsers,
  getReviewsByBook,
  likeBook,
} from "../api/api";

const Home = () => {
  const [user, setUser] = useState(null);
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [searchResults, setSearchResults] = useState([]);
  const [searchLoading, setSearchLoading] = useState(false);
  const [searchError, setSearchError] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [modalBook, setModalBook] = useState(null);
  const [modalReviews, setModalReviews] = useState([]);
  const [modalLoading, setModalLoading] = useState(false);
  const [modalError, setModalError] = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    const loadData = async () => {
      try {
        const [userData, bookData] = await Promise.all([
          getCurrentUser(),
          getBooks(),
        ]);
        setUser(userData);
        setBooks(bookData);
      } catch (err) {
        console.error("Ana sayfa verileri alınamadı", err);
        setError("Bilgiler yüklenirken bir sorun oluştu.");
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, []);

  const profileImage = user?.profile_image
    ? `http://localhost:8000/${user.profile_image}`
    : null;

  const otherBooks = useMemo(() => {
    if (!user) return books;
    return books.filter((book) => book.owner_id !== user.id);
  }, [books, user]);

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

  const openReviewModal = async (book) => {
    setModalBook(book);
    setModalOpen(true);
    setModalReviews([]);
    setModalLoading(true);
    setModalError("");
    try {
      const data = await getReviewsByBook(book.id);
      setModalReviews(data);
    } catch (err) {
      console.error("Yorumlar getirilemedi", err);
      setModalError("Yorumlar yüklenirken sorun oluştu.");
    } finally {
      setModalLoading(false);
    }
  };

  const closeModal = () => {
    setModalOpen(false);
    setModalBook(null);
    setModalReviews([]);
    setModalError("");
  };

  const handleLike = async (bookId) => {
    try {
      const updated = await likeBook(bookId);
      setBooks((prev) =>
        prev.map((book) => (book.id === bookId ? { ...book, likes: updated.likes } : book))
      );
      if (modalBook && modalBook.id === bookId) {
        setModalBook((prev) => ({ ...prev, likes: updated.likes }));
      }
    } catch (err) {
      console.error("Beğeni başarısız", err);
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
            Topluluktaki diğer okurların paylaştığı kitapları aşağıda
            bulabilirsin. Sen de katkıda bulunmak için &quot;Kitap Ekle&quot;
            bağlantısını kullanabilirsin.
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

        <header className="home-books-header">
          <div>
            <h2>Topluluk Kitapları</h2>
            <p>Diğer kullanıcıların eklediği kitaplar kronolojik listelenir.</p>
          </div>
          <span className="home-books-count">{otherBooks.length}</span>
        </header>

        {otherBooks.length === 0 ? (
          <div className="home-empty">
            Şu an diğer kullanıcıların paylaştığı bir kitap bulunmuyor.
          </div>
        ) : (
          <div className="home-books-list">
            {otherBooks.map((book) => (
              <article key={book.id} className="home-book-card">
                <div className="home-book-head">
                  <div>
                    <h3>{book.title}</h3>
                    <p>{book.author}</p>
                  </div>
                  <span>
                    {new Date(book.created_at).toLocaleDateString("tr-TR")}
                  </span>
                </div>
                <p className="home-book-owner">Kullanıcı #{book.owner_id}</p>
                {book.owner_name && (
                  <p className="home-book-owner-name">{book.owner_name}</p>
                )}
                {book.description && <p>{book.description}</p>}
                <div className="home-book-actions">
                  <button
                    type="button"
                    className="home-like-button"
                    onClick={() => handleLike(book.id)}
                  >
                    ❤ {book.likes ?? 0}
                  </button>
                  <button
                    type="button"
                    className="home-book-link"
                    onClick={() => openReviewModal(book)}
                  >
                    Yorumları Aç
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      {modalOpen && (
        <div className="modal-overlay" onClick={closeModal}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <button className="modal-close" onClick={closeModal}>
              ✕
            </button>
            {modalBook && (
              <header className="modal-header">
                <div>
                  <p className="modal-meta">Kitap #{modalBook.id}</p>
                  <h3>{modalBook.title}</h3>
                  <p className="modal-author">{modalBook.author}</p>
                </div>
                <button
                  type="button"
                  className="home-like-button"
                  onClick={() => handleLike(modalBook.id)}
                >
                  ❤ {modalBook.likes ?? 0}
                </button>
              </header>
            )}
            <section className="modal-reviews">
              {modalLoading ? (
                <div className="modal-loading">
                  <div className="loader" />
                  <p className="state-text">Yorumlar yükleniyor...</p>
                </div>
              ) : modalError ? (
                <p className="home-search-error">{modalError}</p>
              ) : modalReviews.length === 0 ? (
                <div className="review-empty">Henüz yorum yapılmamış.</div>
              ) : (
                <div className="review-list">
                  {modalReviews.map((review) => (
                    <article key={review.id} className="review-card">
                      <div className="review-card-head">
                        <span className="review-rating">{review.rating}/5</span>
                        <span className="review-date">
                          {new Date(review.created_at).toLocaleDateString("tr-TR")}
                        </span>
                      </div>
                      {review.comment && <p>{review.comment}</p>}
                    </article>
                  ))}
                </div>
              )}
            </section>
          </div>
        </div>
      )}
    </div>
  );
};

export default Home;
