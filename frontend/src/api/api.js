import axios from "axios";

const API = axios.create({
  baseURL: "http://localhost:8000",
});

// 🔐 Her istekten önce token'ı otomatik ekle
API.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("access_token");

    if (token) {
      // 🔥 Boşlukları temizle
      const cleanToken = token.trim();
      config.headers.Authorization = `Bearer ${cleanToken}`;
      console.log("📦 Gönderilen Token:", cleanToken);
    } else {
      console.warn("⚠️ Token bulunamadı!");
    }

    return config;
  },
  (error) => Promise.reject(error)
);

// ===== USERS =====

// Profil bilgilerini al
export const getCurrentUser = async () => {
  const res = await API.get("/users/me");
  return res.data;
};

// Profil bilgilerini güncelle
export const updateUser = async (data) => {
  const res = await API.put("/users/me", data);
  return res.data;
};

// Profil fotoğrafını güncelle
export const updateProfileImage = async (formData) => {
  const res = await API.put("/users/profile-image", formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });
  return res.data;
};

// ===== BOOKS =====

// Kitapları getir
export const getBooks = async () => {
  const res = await API.get("/books/");
  return res.data;
};

// Kullanıcının kitaplarını getir
export const getMyBooks = async () => {
  const res = await API.get("/books/mine");
  return res.data;
};

// Belirli kullanıcının kitaplarını getir
export const getBooksByUser = async (userId) => {
  const res = await API.get(`/books/user/${userId}`);
  return res.data;
};

// Kitap detayını getir
export const getBookById = async (bookId) => {
  const res = await API.get(`/books/${bookId}`);
  return res.data;
};

// Yeni kitap ekle
export const createBook = async (bookData) => {
  const res = await API.post("/books/", bookData);
  return res.data;
};

// Kitap güncelle
export const updateBook = async (bookId, data) => {
  const res = await API.put(`/books/${bookId}`, data);
  return res.data;
};

// Kitap sil
export const deleteBook = async (bookId) => {
  const res = await API.delete(`/books/${bookId}`);
  return res.data;
};

// Kitabı beğen
export const likeBook = async (bookId) => {
  const res = await API.post(`/books/${bookId}/like`);
  return res.data;
};

// Kitap yorumlarını getir
export const getReviewsByBook = async (bookId) => {
  const res = await API.get(`/reviews/book/${bookId}`);
  return res.data;
};

// Yeni yorum (rating) ekle
export const createReview = async (data) => {
  const res = await API.post("/reviews/", data);
  return res.data;
};

// Kullanıcı arama
export const searchUsers = async (query) => {
  const res = await API.get("/users/search", { params: { query } });
  return res.data;
};

// Bir kullanıcının herkese açık profili
export const getUserById = async (userId) => {
  const res = await API.get(`/users/${userId}`);
  return res.data;
};

// ===== READINGS =====

export const getReadings = async () => {
  const res = await API.get("/readings/");
  return res.data;
};

export const getMyReadings = async () => {
  const res = await API.get("/readings/mine");
  return res.data;
};

export const createReading = async (data) => {
  const res = await API.post("/readings/", data);
  return res.data;
};

export const updateReading = async (readingId, data) => {
  const res = await API.put(`/readings/${readingId}`, data);
  return res.data;
};

export const deleteReading = async (readingId) => {
  const res = await API.delete(`/readings/${readingId}`);
  return res.data;
};

export const likeReading = async (readingId) => {
  const res = await API.post(`/readings/${readingId}/like`);
  return res.data;
};

// ===== NOTIFICATIONS =====

export const getNotifications = async () => {
  const res = await API.get("/notifications/");
  return res.data;
};

export const markNotificationRead = async (notificationId) => {
  const res = await API.post(`/notifications/${notificationId}/read`);
  return res.data;
};

export default API;
