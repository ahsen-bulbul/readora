import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { getBooksByUser, getUserById } from "../api/api";

const UserProfile = () => {
  const { id } = useParams();
  const [user, setUser] = useState(null);
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadData = async () => {
      setLoading(true);
      setError("");
      try {
        const [userData, userBooks] = await Promise.all([
          getUserById(id),
          getBooksByUser(id),
        ]);
        setUser(userData);
        setBooks(userBooks);
      } catch (err) {
        console.error("Kullanıcı profili alınamadı", err);
        setError("Kullanıcı profili yüklenemedi.");
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, [id]);

  const avatar = user?.profile_image
    ? `http://localhost:8000/${user.profile_image}`
    : null;

  if (loading) {
    return (
      <div className="page-state">
        <div className="loader" />
        <p className="state-text">Profil yükleniyor...</p>
      </div>
    );
  }

  if (error || !user) {
    return (
      <div className="page-state">
        <div className="state-card error">
          <p>{error || "Kullanıcı bulunamadı."}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="profile-page">
      <div className="profile-card">
        <div className="profile-cover" />
        <div className="profile-content">
          <div className="profile-main">
            <div className="profile-avatar-wrapper">
              <div className="profile-avatar">
                {avatar ? (
                  <img src={avatar} alt={user.username} />
                ) : (
                  <span>{user.username?.charAt(0).toUpperCase()}</span>
                )}
              </div>
            </div>
            <div className="profile-info">
              <h1>{user.username}</h1>
              <p className="profile-mail">{user.email}</p>
              <div className="profile-badges">
                <span>ID: {user.id}</span>
                <span className={`profile-status ${user.is_active ? "active" : "inactive"}`}>
                  {user.is_active ? "✓ Aktif" : "Pasif"}
                </span>
              </div>
            </div>
          </div>

          <section className="profile-books">
            <div className="profile-books-header">
              <div>
                <h2>{user.username} tarafından eklenen kitaplar</h2>
                <p>Bu profildeki kullanıcıya ait tüm kitaplar.</p>
              </div>
              <span className="profile-books-count">{books.length}</span>
            </div>

            {books.length === 0 ? (
              <div className="profile-books-empty">
                Bu kullanıcı henüz kitap eklememiş.
              </div>
            ) : (
              <div className="profile-books-list">
                {books.map((book) => (
                  <article key={book.id} className="profile-book-card">
                    <div className="profile-book-head">
                      <div>
                        <h3>{book.title}</h3>
                        <p>{book.author?.username || book.author_name || "Bilinmeyen Yazar"}</p>
                      </div>
                      <span>
                        {new Date(book.created_at).toLocaleDateString("tr-TR")}
                      </span>
                    </div>
                    {book.description && <p>{book.description}</p>}
                  </article>
                ))}
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  );
};

export default UserProfile;
