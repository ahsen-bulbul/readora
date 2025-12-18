import React, { useEffect, useState } from "react";
import { getCurrentUser, getMyBooks, updateProfileImage } from "../api/api";

function Profile() {
  const [user, setUser] = useState(null);
  const [error, setError] = useState("");
  const [selectedFile, setSelectedFile] = useState(null);
  const [successMsg, setSuccessMsg] = useState("");
  const [previewUrl, setPreviewUrl] = useState(null);
  const [loading, setLoading] = useState(false);
  const [userBooks, setUserBooks] = useState([]);
  const [booksError, setBooksError] = useState("");

  useEffect(() => {
    let isMounted = true;
    const fetchData = async () => {
      try {
        const userData = await getCurrentUser();
        if (!isMounted) return;
        setUser(userData);
      } catch (err) {
        console.error("Profil bilgileri alınamadı:", err);
        if (isMounted) {
          setError("Profil bilgileri alınamadı.");
        }
        return;
      }

      try {
        const booksData = await getMyBooks();
        if (!isMounted) return;
        setUserBooks(booksData);
        setBooksError("");
      } catch (err) {
        console.error("Kitaplar alınamadı:", err);
        if (isMounted) {
          setBooksError("Kitaplar yüklenirken bir hata oluştu.");
        }
      }
    };

    fetchData();
    return () => {
      isMounted = false;
    };
  }, []);

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setSelectedFile(file);
      const reader = new FileReader();
      reader.onloadend = () => setPreviewUrl(reader.result);
      reader.readAsDataURL(file);
    }
  };

  const handleImageUpload = async () => {
    if (!selectedFile) return setError("Lütfen bir dosya seçin.");

    setLoading(true);
    const formData = new FormData();
    formData.append("file", selectedFile);

    try {
      const updatedUser = await updateProfileImage(formData);
      setUser(updatedUser);
      setSuccessMsg("Profil resmi başarıyla güncellendi!");
      setError("");
      setSelectedFile(null);
      setPreviewUrl(null);
    } catch (err) {
      console.error("Resim yükleme hatası:", err);
      setError("Resim yüklenirken hata oluştu.");
    } finally {
      setLoading(false);
      setTimeout(() => setSuccessMsg(""), 3000);
    }
  };

  const handleCancel = () => {
    setSelectedFile(null);
    setPreviewUrl(null);
  };

  if (error && !user) {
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
        <div className="loader" />
        <p className="state-text">Yükleniyor...</p>
      </div>
    );
  }

  const currentImage =
    previewUrl ||
    (user.profile_image ? `http://localhost:8000/${user.profile_image}` : null);

  return (
    <div className="profile-page">
      <div className="profile-card">
        <div className="profile-cover" />

        <div className="profile-content">
          <div className="profile-main">
            <div className="profile-avatar-wrapper">
              <div className="profile-avatar">
                {currentImage ? (
                  <img src={currentImage} alt="Profil" />
                ) : (
                  <span>{user.username?.charAt(0).toUpperCase()}</span>
                )}
              </div>
              <label className="profile-upload-trigger">
                📷
                <input
                  type="file"
                  onChange={handleImageChange}
                  accept="image/*"
                />
              </label>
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

          {selectedFile && (
            <div className="profile-upload-box">
              <div className="profile-upload-head">
                <span>Yeni Profil Resmi</span>
                <button type="button" onClick={handleCancel}>
                  ✕
                </button>
              </div>
              <div className="profile-upload-body">
                {previewUrl && (
                  <img src={previewUrl} alt="Önizleme" className="profile-upload-preview" />
                )}
                <div className="profile-upload-info">
                  <p>{selectedFile.name}</p>
                  <small>{(selectedFile.size / 1024).toFixed(1)} KB</small>
                </div>
                <button
                  type="button"
                  className="profile-upload-button"
                  onClick={handleImageUpload}
                  disabled={loading}
                >
                  {loading ? "Yükleniyor..." : "Güncelle"}
                </button>
              </div>
            </div>
          )}

          {successMsg && (
            <div className="alert success">
              <span>✓</span>
              <p>{successMsg}</p>
            </div>
          )}

          {error && user && (
            <div className="alert error">
              <span>✕</span>
              <p>{error}</p>
            </div>
          )}

          <section className="profile-books">
            <div className="profile-books-header">
              <div>
                <h2>Eklediğin Kitaplar</h2>
                <p>Bu hesapla oluşturduğun tüm kitaplar aşağıda listelenir.</p>
              </div>
              <span className="profile-books-count">{userBooks.length}</span>
            </div>

            {booksError && (
              <p className="profile-edit-message">{booksError}</p>
            )}
            {userBooks.length === 0 && !booksError ? (
              <div className="profile-books-empty">
                Henüz kitabın yok. İlk kitabını ekleyerek başla!
              </div>
            ) : (
              <div className="profile-books-list">
                {userBooks.map((book) => (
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
}

export default Profile;
