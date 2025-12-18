import React, { useEffect, useState } from "react";
import {
  deleteBook,
  deleteReading,
  getCurrentUser,
  getMyBooks,
  getMyReadings,
  updateBook,
  updateReading,
} from "../api/api";

const Books = () => {
  const [books, setBooks] = useState([]);
  const [error, setError] = useState("");
  const [editingBookId, setEditingBookId] = useState(null);
  const [editForm, setEditForm] = useState({
    title: "",
    description: "",
    rating: 5,
  });
  const [actionMessage, setActionMessage] = useState("");
  const [user, setUser] = useState(null);
  const [myReadings, setMyReadings] = useState([]);
  const [readingError, setReadingError] = useState("");
  const [editingReadingId, setEditingReadingId] = useState(null);
  const [readingForm, setReadingForm] = useState({
    rating: 5,
    comment: "",
    quote: "",
  });
  const [activeTab, setActiveTab] = useState("books");

  const fetchBooks = async () => {
    try {
      const data = await getMyBooks();
      setBooks(data);
    } catch {
      setError("Kitaplar yüklenemedi.");
    }
  };

  const fetchReadings = async () => {
    try {
      const data = await getMyReadings();
      setMyReadings(data);
      setReadingError("");
    } catch {
      setReadingError("Okuma kayıtları yüklenemedi.");
    }
  };

  useEffect(() => {
    const loadData = async () => {
      fetchBooks();
      fetchReadings();
      try {
        const current = await getCurrentUser();
        setUser(current);
        if (current.role === "author") {
          setActiveTab("books");
        } else {
          setActiveTab("readings");
        }
      } catch {
        // kullanıcı bilgisi zorunlu değil
      }
    };
    loadData();
  }, []);

  const startEdit = (book) => {
    setEditingBookId(book.id);
    setEditForm({
      title: book.title || "",
      description: book.description || "",
      rating: book.rating || 5,
    });
    setActionMessage("");
  };

  const cancelEdit = () => {
    setEditingBookId(null);
    setEditForm({ title: "", description: "", rating: 5 });
  };

  const handleEditChange = (field, value) => {
    setEditForm((prev) => ({ ...prev, [field]: value }));
  };

  const submitEdit = async (e) => {
    e.preventDefault();
    if (!editingBookId) return;
    try {
      await updateBook(editingBookId, {
        title: editForm.title,
        description: editForm.description,
        rating: Number(editForm.rating),
      });
      setActionMessage("Kitap güncellendi.");
      cancelEdit();
      fetchBooks();
    } catch {
      setActionMessage("Kitap güncellenemedi.");
    }
  };

  const handleDelete = async (bookId) => {
    const confirmDelete = window.confirm("Bu kitabı silmek istediğine emin misin?");
    if (!confirmDelete) return;
    try {
      await deleteBook(bookId);
      setActionMessage("Kitap silindi.");
      if (editingBookId === bookId) {
        cancelEdit();
      }
      fetchBooks();
    } catch {
      setActionMessage("Kitap silinemedi.");
    }
  };

  const startReadingEdit = (reading) => {
    setEditingReadingId(reading.id);
    setReadingForm({
      rating: reading.rating || 5,
      comment: reading.comment || "",
      quote: reading.quote || "",
    });
  };

  const cancelReadingEdit = () => {
    setEditingReadingId(null);
    setReadingForm({ rating: 5, comment: "", quote: "" });
  };

  const handleReadingChange = (field, value) => {
    setReadingForm((prev) => ({ ...prev, [field]: value }));
  };

  const submitReadingEdit = async (readingId) => {
    try {
      await updateReading(readingId, {
        rating: Number(readingForm.rating),
        comment: readingForm.comment.trim() || null,
        quote: readingForm.quote.trim() || null,
      });
      cancelReadingEdit();
      fetchReadings();
    } catch {
      setReadingError("Okuma kaydı güncellenemedi.");
    }
  };

  const handleReadingDelete = async (readingId) => {
    const confirmDelete = window.confirm("Bu okuma kaydını silmek istiyor musun?");
    if (!confirmDelete) return;
    try {
      await deleteReading(readingId);
      if (editingReadingId === readingId) {
        cancelReadingEdit();
      }
      fetchReadings();
    } catch {
      setReadingError("Okuma kaydı silinemedi.");
    }
  };

  return (
    <div className="books-page">
      <div className="books-header">
        <div>
          <p>Kitap arşivin</p>
          <h1>Kitaplar</h1>
        </div>
        <span className="books-badge">{books.length}</span>
      </div>

      {user?.role === "author" && (
        <div className="books-toggle">
          <button
            type="button"
            className={activeTab === "books" ? "active" : ""}
            onClick={() => setActiveTab("books")}
          >
            Kitaplarım
          </button>
          <button
            type="button"
            className={activeTab === "readings" ? "active" : ""}
            onClick={() => setActiveTab("readings")}
          >
            Okuma Kayıtlarım
          </button>
        </div>
      )}

      {error && <p className="form-message error">{error}</p>}
      {readingError && <p className="form-message error">{readingError}</p>}

      {editingBookId && (
        <section className="books-edit-box">
          <h3>Kitabını Güncelle</h3>
          <form className="books-edit-form" onSubmit={submitEdit}>
            <input
              type="text"
              value={editForm.title}
              onChange={(e) => handleEditChange("title", e.target.value)}
              placeholder="Kitap adı"
              required
            />
            <textarea
              value={editForm.description}
              onChange={(e) => handleEditChange("description", e.target.value)}
              placeholder="Açıklama"
            />
            <label className="books-edit-rating">
              Puan
              <select
                value={editForm.rating}
                onChange={(e) => handleEditChange("rating", Number(e.target.value))}
              >
                {[5, 4, 3, 2, 1].map((value) => (
                  <option key={value} value={value}>
                    {value}
                  </option>
                ))}
              </select>
            </label>
            <div className="books-edit-actions">
              <button type="submit">Kaydet</button>
              <button type="button" className="secondary" onClick={cancelEdit}>
                Vazgeç
              </button>
            </div>
          </form>
          {actionMessage && <p className="form-message">{actionMessage}</p>}
        </section>
      )}

      <div className="books-grid">
        {((user?.role === "author" && activeTab === "books") || user?.role !== "author") &&
          books.map((book) => (
            <article key={book.id} className="books-card">
              <h3>{book.title}</h3>
              <p className="books-card-author">
                {book.author?.username || book.author_name || "Bilinmeyen Yazar"}
              </p>
            <p className="books-card-rating">Puan: {book.rating ?? "—"}</p>
            {book.description && <p>{book.description}</p>}
            {user && book.owner_id === user.id && (
              <div className="books-card-actions">
                <button type="button" onClick={() => startEdit(book)}>
                  Düzenle
                </button>
                <button
                  type="button"
                  className="danger"
                  onClick={() => handleDelete(book.id)}
                >
                  Sil
                </button>
              </div>
            )}
          </article>
        ))}
        {((user?.role === "author" && activeTab === "readings") ||
          (user && user.role !== "author")) &&
          myReadings.map((reading) => (
            <article key={`reading-${reading.id}`} className="books-card">
              <h3>{reading.book?.title}</h3>
              <p className="books-card-author">
                {reading.book?.author?.username ||
                  reading.book?.author_name ||
                  "Bilinmeyen Yazar"}
              </p>
              {editingReadingId === reading.id ? (
                <form
                  className="books-edit-form"
                  onSubmit={(e) => {
                    e.preventDefault();
                    submitReadingEdit(reading.id);
                  }}
                >
                  <label className="books-edit-rating">
                    Puan
                    <select
                      value={readingForm.rating}
                      onChange={(e) => handleReadingChange("rating", Number(e.target.value))}
                    >
                      {[5, 4, 3, 2, 1].map((value) => (
                        <option key={value} value={value}>
                          {value}
                        </option>
                      ))}
                    </select>
                  </label>
                  <textarea
                    value={readingForm.comment}
                    onChange={(e) => handleReadingChange("comment", e.target.value)}
                    placeholder="İnceleme"
                  />
                  <textarea
                    value={readingForm.quote}
                    onChange={(e) => handleReadingChange("quote", e.target.value)}
                    placeholder="Alıntı"
                  />
                  <div className="books-edit-actions">
                    <button type="submit">Kaydet</button>
                    <button type="button" className="secondary" onClick={cancelReadingEdit}>
                      Vazgeç
                    </button>
                  </div>
                </form>
              ) : (
                <>
                  <p className="books-card-rating">Okur Puanı: {reading.rating}/5</p>
                  {reading.comment && <p>{reading.comment}</p>}
                  {reading.quote && <blockquote>{reading.quote}</blockquote>}
                </>
              )}
              <p className="books-card-rating">Beğeni: {reading.likes ?? 0}</p>
              <small>{new Date(reading.created_at).toLocaleDateString("tr-TR")}</small>
              {editingReadingId !== reading.id && (
                <div className="books-card-actions">
                  <button type="button" onClick={() => startReadingEdit(reading)}>
                    Düzenle
                  </button>
                  <button
                    type="button"
                    className="danger"
                    onClick={() => handleReadingDelete(reading.id)}
                  >
                    Sil
                  </button>
                </div>
              )}
            </article>
          ))}
      </div>
    </div>
  );
};

export default Books;
