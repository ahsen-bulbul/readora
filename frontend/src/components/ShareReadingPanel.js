import React, { useEffect, useMemo, useState } from "react";
import { createReading, getBooks } from "../api/api";

const normalizeText = (value) => {
  const lower = (value || "")
    .toLocaleLowerCase("tr-TR")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim();
  return lower
    .replace(/ğ/g, "g")
    .replace(/ü/g, "u")
    .replace(/ş/g, "s")
    .replace(/ı/g, "i")
    .replace(/ö/g, "o")
    .replace(/ç/g, "c");
};

const ShareReadingPanel = ({
  title = "Okuma Paylaş",
  description = "Okuduğun kayıtlı kitaplardan birini seçip düşüncelerini paylaş.",
  className = "",
  onShared,
}) => {
  const [books, setBooks] = useState([]);
  const [selectedBook, setSelectedBook] = useState("");
  const [selectedBookInfo, setSelectedBookInfo] = useState(null);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [quote, setQuote] = useState("");
  const [status, setStatus] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");

  useEffect(() => {
    const loadBooks = async () => {
      setLoading(true);
      try {
        const data = await getBooks();
        setBooks(data);
        setError("");
      } catch (err) {
        console.error("Kitap listesi alınamadı", err);
        setError("Kitaplar yüklenirken bir sorun oluştu.");
      } finally {
        setLoading(false);
      }
    };
    loadBooks();
  }, []);

  const filteredBooks = useMemo(() => {
    const term = normalizeText(searchTerm);
    if (!term) return books;
    return books.filter((book) => {
      const titleText = normalizeText(book.title);
      const authorName = normalizeText(book.author?.username || book.author_name || "");
      return titleText.includes(term) || authorName.includes(term);
    });
  }, [books, searchTerm]);

  const resetForm = () => {
    setSelectedBook("");
    setSelectedBookInfo(null);
    setRating(5);
    setComment("");
    setQuote("");
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!selectedBook) {
      setStatus("Lütfen bir kitap seçin.");
      return;
    }

    try {
      await createReading({
        book_id: Number(selectedBook),
        rating: Number(rating),
        comment: comment.trim() || null,
        quote: quote.trim() || null,
      });
      setStatus("Paylaşım kaydedildi!");
      resetForm();
      onShared?.();
    } catch (err) {
      console.error("Paylaşım kaydedilemedi", err);
      const detail = err.response?.data?.detail;
      setStatus(detail || "Paylaşım kaydedilemedi.");
    }
  };

  const wrapperClass = ["share-reading-panel", className].filter(Boolean).join(" ");

  return (
    <div className={wrapperClass}>
      <h2>{title}</h2>
      {description && <p>{description}</p>}
      {error && <p className="form-message error">{error}</p>}
      {loading ? (
        <div className="share-reading-loading">
          <div className="loader" />
          <p className="state-text">Kitaplar yükleniyor...</p>
        </div>
      ) : (
        <form onSubmit={handleSubmit}>
          <label className="add-book-select">
            Kitap Ara ve Seç
            <input
              type="text"
              placeholder="Kitap veya yazar ara"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
            {searchTerm && (
              <div className="share-reading-search-results">
                {filteredBooks.length === 0 ? (
                  <p className="share-reading-empty">Sonuç bulunamadı.</p>
                ) : (
                  filteredBooks.map((book) => (
                    <div key={book.id} className="home-search-card">
                      <div>
                        <p>{book.title}</p>
                        <small>{book.author?.username || "Bilinmeyen Yazar"}</small>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedBook(String(book.id));
                          setSelectedBookInfo(book);
                          setSearchTerm("");
                        }}
                      >
                        Seç
                      </button>
                    </div>
                  ))
                )}
              </div>
            )}
            {selectedBookInfo && (
              <p className="form-message success">
                Seçilen: {selectedBookInfo.title} —{" "}
                {selectedBookInfo.author?.username || "Bilinmeyen Yazar"}
              </p>
            )}
          </label>
          <label className="add-book-rating">
            Puan
            <select value={rating} onChange={(e) => setRating(Number(e.target.value))}>
              {[5, 4, 3, 2, 1].map((value) => (
                <option key={value} value={value}>
                  {value}
                </option>
              ))}
            </select>
          </label>
          <textarea
            placeholder="İnceleme (opsiyonel)"
            value={comment}
            onChange={(e) => setComment(e.target.value)}
          />
          <textarea
            placeholder="Alıntı (opsiyonel)"
            value={quote}
            onChange={(e) => setQuote(e.target.value)}
          />
          <button type="submit" disabled={!selectedBook}>
            Paylaş
          </button>
          {status && <p className="form-message">{status}</p>}
        </form>
      )}
    </div>
  );
};

export default ShareReadingPanel;
