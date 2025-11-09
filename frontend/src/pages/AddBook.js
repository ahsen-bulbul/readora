// src/components/AddBook.js

import React, { useState } from "react";
// ❌ import axios from "axios"; // Bu satır kaldırıldı
import { useNavigate } from "react-router-dom";
// 🔥 TOKEN EKLEYİCİ INTERCEPTOR'A SAHİP OLAN API INSTANCE'INIZI IMPORT EDİN
import API from "../api/api"; 

const AddBook = () => {
  const [title, setTitle] = useState("");
  const [author, setAuthor] = useState("");
  const [description, setDescription] = useState("");
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      // 🔥 DÜZELTME: axios.post(...) yerine API.post(...) kullanıldı
      // API.js dosyanızdaki baseURL ayarlı olduğu için full URL yerine '/books' yeterli.
      await API.post("/books/", { 
        title,
        author,
        description,
      });
      
      alert("Kitap başarıyla eklendi!");
      navigate("/books");
    } catch (error) {
      console.error("Kitap eklenirken hata:", error);
      // 401 hatası yerine artık daha spesifik hatalar görebilirsiniz.
      alert("Kitap eklenemedi! Girişinizi kontrol edin.");
    }
  };

  return (
    <div className="add-book-page">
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
        <input
          type="text"
          placeholder="Yazar"
          value={author}
          onChange={(e) => setAuthor(e.target.value)}
          required
        />
        <textarea
          placeholder="Açıklama"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          required
        ></textarea>
        <button type="submit">Ekle</button>
      </form>
      </div>
    </div>
  );
};

export default AddBook;
