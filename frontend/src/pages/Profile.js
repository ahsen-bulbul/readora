import React, { useEffect, useState } from "react";
import { getCurrentUser, updateProfileImage } from "../api/api";

const Profile = () => {
  const [user, setUser] = useState(null);
  const [error, setError] = useState("");
  const [selectedFile, setSelectedFile] = useState(null);
  const [successMsg, setSuccessMsg] = useState("");

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) {
      setError("Kullanıcı oturumu bulunamadı.");
      return;
    }

    getCurrentUser(token)
      .then((data) => setUser(data))
      .catch(() => setError("Profil bilgileri alınamadı."));
  }, []);

  const handleImageChange = (e) => {
    setSelectedFile(e.target.files[0]);
  };

  const handleImageUpload = async () => {
    if (!selectedFile) {
      setError("Lütfen bir dosya seçin.");
      return;
    }
    const token = localStorage.getItem("token");
    const formData = new FormData();
    formData.append("file", selectedFile);

    try {
      const updatedUser = await updateProfileImage(token, formData);
      setUser(updatedUser);
      setSuccessMsg("Profil resmi başarıyla güncellendi!");
      setError("");
    } catch {
      setError("Resim yüklenirken hata oluştu.");
    }
  };

  if (error) return <p className="text-red-600 text-center mt-10">{error}</p>;
  if (!user) return <p className="text-center mt-10">Yükleniyor...</p>;

  return (
    <div className="flex justify-center items-center min-h-screen bg-gray-100">
      <div className="bg-white shadow-lg rounded-2xl p-6 max-w-md text-center">
        <img
          src={user.profile_image || "https://via.placeholder.com/150"}
          alt="Profile"
          className="w-24 h-24 rounded-full mx-auto mb-4"
        />
        <h2 className="text-2xl font-bold text-gray-800">{user.username}</h2>
        <p className="text-gray-500">{user.email}</p>

        <div className="mt-4 text-left text-gray-700">
          <p><strong>ID:</strong> {user.id}</p>
          <p><strong>Durum:</strong> {user.is_active ? "Aktif" : "Pasif"}</p>
        </div>

        <div className="mt-6">
          <input
            type="file"
            onChange={handleImageChange}
            className="mb-2 border p-2 rounded"
          />
          <button
            onClick={handleImageUpload}
            className="bg-blue-500 hover:bg-blue-600 text-white py-2 px-4 rounded"
          >
            Profili Güncelle
          </button>
        </div>

        {successMsg && <p className="text-green-600 mt-3">{successMsg}</p>}
      </div>
    </div>
  );
};

export default Profile;
