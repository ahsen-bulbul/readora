import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import axios from "axios";

const BookDetail = () => {
  const { id } = useParams();
  const [book, setBook] = useState(null);

  useEffect(() => {
    axios
      .get(`http://localhost:0000/api/books/${id}`)
      .then((res) => setBook(res.data))
      .catch((err) => console.error("Kitap detay alınamadı:", err));
  }, [id]);

  if (!book) {
    return <p>Yükleniyor...</p>;
  }

  return (
    <div className="book-detail">
      <h2>{book.title}</h2>
      <h4>Yazar: {book.author}</h4>
      <p>{book.description}</p>
    </div>
  );
};

export default BookDetail;
