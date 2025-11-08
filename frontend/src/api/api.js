import axios from "axios";

const API = axios.create({
  baseURL: "http://localhost:8000",
});



// Her istekten önce token'ı otomatik ekle
API.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("access_token");
    
    if (token) {
      // 🔥 KRİTİK DÜZELTME: Tokenın başındaki/sonundaki boşlukları temizleyin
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


// ===== AUTH & USER =====
export const getCurrentUser = async () => {
  const res = await API.get("/users/me");
  return res.data;
};

export const updateProfileImage = async (formData) => {
  const res = await API.put("/users/profile-image", formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });
  return res.data;
};

// ===== BOOKS =====
export const getBooks = async () => {
  const res = await API.get("/books/");
  return res.data;
};

export const createBook = async (bookData) => {
  const res = await API.post("/books/", bookData);
  return res.data;
};

export default API;

