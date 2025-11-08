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
    await createBook(form); // ✅ token artık otomatik gidiyor
    setForm({ title: "", author: "", description: "" });
    setSuccess("Kitap eklendi!");
    fetchBooks();
  } catch {
    setError("Kitap eklenemedi.");
  }
    };


  return (
    <div className="p-8 bg-gray-100 min-h-screen">
      <h1 className="text-3xl font-bold text-center mb-6">Kitaplar</h1>

      {/* Kitap Ekleme Formu */}
      <form
        onSubmit={handleSubmit}
        className="bg-white shadow-md p-6 rounded-lg max-w-md mx-auto mb-10"
      >
        <input
          type="text"
          placeholder="Kitap Adı"
          value={form.title}
          onChange={(e) => setForm({ ...form, title: e.target.value })}
          className="w-full border p-2 rounded mb-2"
          required
        />
        <input
          type="text"
          placeholder="Yazar"
          value={form.author}
          onChange={(e) => setForm({ ...form, author: e.target.value })}
          className="w-full border p-2 rounded mb-2"
          required
        />
        <textarea
          placeholder="Açıklama"
          value={form.description}
          onChange={(e) => setForm({ ...form, description: e.target.value })}
          className="w-full border p-2 rounded mb-2"
        />
        <button
          type="submit"
          className="bg-green-500 hover:bg-green-600 text-white py-2 px-4 rounded w-full"
        >
          Kitap Ekle
        </button>
        {success && <p className="text-green-600 mt-2">{success}</p>}
        {error && <p className="text-red-600 mt-2">{error}</p>}
      </form>

      {/* Kitap Listesi */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {books.map((book) => (
          <div key={book.id} className="bg-white shadow p-4 rounded-lg">
            <h2 className="text-xl font-semibold">{book.title}</h2>
            <p className="text-gray-600 italic">{book.author}</p>
            <p className="text-gray-700 mt-2">{book.description}</p>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Books;
