import React, { useEffect, useMemo, useState } from "react";
import { useParams } from "react-router-dom";
import {
  getBookById,
  getReviewsByBook,
  createReview,
} from "../api/api";

const BookDetail = () => {
  const { id } = useParams();
  const [book, setBook] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [submitStatus, setSubmitStatus] = useState("");

  const fetchData = async () => {
    setLoading(true);
    setError("");
    try {
      const [bookData, reviewData] = await Promise.all([
        getBookById(id),
        getReviewsByBook(id),
      ]);
      setBook(bookData);
      setReviews(reviewData);
    } catch (err) {
      console.error("Kitap detayları alınamadı:", err);
      setError("Kitap bilgileri yüklenirken bir sorun oluştu.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const averageRating = useMemo(() => {
    if (reviews.length === 0) return null;
    const sum = reviews.reduce((acc, curr) => acc + curr.rating, 0);
    return (sum / reviews.length).toFixed(1);
  }, [reviews]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitStatus("");
    try {
      await createReview({
        book_id: Number(id),
        rating: Number(rating),
        comment: comment.trim() || null,
      });
      setComment("");
      setRating(5);
      setSubmitStatus("Değerlendirme kaydedildi!");
      fetchData();
    } catch (err) {
      console.error("Değerlendirme eklenemedi:", err);
      setSubmitStatus("Değerlendirme eklenemedi. Lütfen tekrar deneyin.");
    }
  };

  if (loading) {
    return (
      <div className="page-state">
        <div className="loader" />
        <p className="state-text">Kitap yükleniyor...</p>
      </div>
    );
  }

  if (error || !book) {
    return (
      <div className="page-state">
        <div className="state-card error">
          <p>{error || "Kitap bulunamadı."}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="book-detail">
      <header className="book-detail-head">
        <div>
          <p className="book-detail-meta">Kitap #{book.id}</p>
          <h1>{book.title}</h1>
          <p className="book-detail-author">{book.author}</p>
        </div>
        <div className="book-detail-rating">
          <span>Ortalama Puan</span>
          <strong>{averageRating ?? "—"}</strong>
          {averageRating && <small>{reviews.length} oy</small>}
        </div>
      </header>

      {book.description && <p className="book-detail-description">{book.description}</p>}

      <section className="review-form-section">
        <h2>Bu Kitabı Değerlendir</h2>
        <form className="review-form" onSubmit={handleSubmit}>
          <label>
            Puan
            <select value={rating} onChange={(e) => setRating(e.target.value)}>
              {[5, 4, 3, 2, 1].map((value) => (
                <option key={value} value={value}>
                  {value}
                </option>
              ))}
            </select>
          </label>
          <label>
            Yorum
            <textarea
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="İzlenimlerini paylaşmak ister misin?"
            />
          </label>
          <button type="submit">Gönder</button>
        </form>
        {submitStatus && <p className="review-status">{submitStatus}</p>}
      </section>

      <section className="review-list-section">
        <h2>Yorumlar</h2>
        {reviews.length === 0 ? (
          <div className="review-empty">Henüz yorum yapılmamış.</div>
        ) : (
          <div className="review-list">
            {reviews.map((review) => (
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
  );
};

export default BookDetail;
