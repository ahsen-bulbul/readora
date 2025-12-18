import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { createBook, getCurrentUser } from "../api/api";
import ShareReadingPanel from "../components/ShareReadingPanel";

const AddBook = () => {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [rating, setRating] = useState(5);
  const [currentUser, setCurrentUser] = useState(null);
  const [userLoading, setUserLoading] = useState(true);
  const [userError, setUserError] = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    const loadData = async () => {
      try {
        const userData = await getCurrentUser();
        setCurrentUser(userData);
      } catch (error) {
        console.error("Kullanıcı bilgisi alınamadı:", error);
        setUserError("Kullanıcı bilgisi alınamadı.");
      } finally {
        setUserLoading(false);
      }
    };
    loadData();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await createBook({
        title,
        description,
        rating,
      });

      alert("Kitap başarıyla eklendi!");
      setRating(5);
      setTitle("");
      setDescription("");
      navigate("/books");
    } catch (error) {
      console.error("Kitap eklenirken hata:", error);
      alert("Kitap eklenemedi! Girişinizi kontrol edin.");
    }
  };

  const renderContent = () => {
    if (userLoading) {
      return (
        <div className="add-book-container">
          <p>Profil bilgileri yükleniyor...</p>
        </div>
      );
    }

    if (currentUser?.role !== "author") {
      return (
        <div className="add-book-container">
          <div className="add-book-restricted">
            <p>Bu alan sadece yazar hesapları tarafından kullanılabilir.</p>
            <p>Yetkili değilseniz yöneticinizle iletişime geçin.</p>
          </div>
        </div>
      );
    }

    return (
      <div className="author-share-grid">
        <div className="add-book-container">
          <h2>Yeni Kitap Ekle</h2>
          <p>Kitaplığını zenginleştirmek için aşağıdaki formu doldur.</p>
          <form onSubmit={handleSubmit}>
            <input
              type="text"
              placeholder="Kitap Adı"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
            />
            <textarea
              placeholder="Açıklama"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              required
            ></textarea>
            <label className="add-book-rating">
              Puan (1-5)
              <select value={rating} onChange={(e) => setRating(Number(e.target.value))}>
                {[5, 4, 3, 2, 1].map((value) => (
                  <option key={value} value={value}>
                    {value}
                  </option>
                ))}
              </select>
            </label>
            <button type="submit">Ekle</button>
          </form>
        </div>
        <ShareReadingPanel
          className="add-book-container share-reading-inline"
          title="Okuma Kaydı Paylaş"
          description="Okurların da görebileceği yeni okuma kaydını seç ve paylaş."
        />
      </div>
    );
  };

  return (
    <div className="add-book-page author-dual-page">
      {renderContent()}
      {userError && <p className="form-message error">{userError}</p>}
    </div>
  );
};

export default AddBook;
