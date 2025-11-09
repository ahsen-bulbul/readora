import React, { useEffect, useState } from "react";
import { getBooks, createBook } from "../api/api";

const Books = () => {
  const [books, setBooks] = useState([]);
  const [form, setForm] = useState({ title: "", author: "", description: "" });
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const fetchBooks = async () => {
    try {
      const data = await getBooks();
      setBooks(data);
    } catch {
      setError("Kitaplar yüklenemedi.");
    }
  };

  useEffect(() => {
    fetchBooks();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const token = localStorage.getItem("access_token");
    if (!token) {
      setError("Giriş yapmanız gerekiyor.");
      return;
    }

    try {
      await createBook(form);
      setForm({ title: "", author: "", description: "" });
      setSuccess("Kitap eklendi!");
      setError("");
      fetchBooks();
    } catch {
      setError("Kitap eklenemedi.");
      setSuccess("");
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

      <form onSubmit={handleSubmit} className="books-form">
        <h2>Yeni Kitap Ekle</h2>
        <input
          type="text"
          placeholder="Kitap Adı"
          value={form.title}
          onChange={(e) => setForm({ ...form, title: e.target.value })}
          required
        />
        <input
          type="text"
          placeholder="Yazar"
          value={form.author}
          onChange={(e) => setForm({ ...form, author: e.target.value })}
          required
        />
        <textarea
          placeholder="Açıklama"
          value={form.description}
          onChange={(e) => setForm({ ...form, description: e.target.value })}
        />
        <button type="submit">Kitap Ekle</button>
        {success && <p className="form-message success">{success}</p>}
        {error && <p className="form-message error">{error}</p>}
      </form>

      <div className="books-grid">
        {books.map((book) => (
          <article key={book.id} className="books-card">
            <h3>{book.title}</h3>
            <p className="books-card-author">{book.author}</p>
            {book.description && <p>{book.description}</p>}
          </article>
        ))}
      </div>
    </div>
  );
};

export default Books;
