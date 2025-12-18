import React, { useEffect, useState } from "react";
import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import "./App.css";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Books from "./pages/Books";
import AddBook from "./pages/AddBook";
import BookDetail from "./pages/BookDetail";
import Profile from "./pages/Profile";
import Home from "./pages/Home";
import UserProfile from "./pages/UserProfile";
import ShareReading from "./pages/ShareReading";
import Notifications from "./pages/Notifications";
import Navbar from "./components/Navbar";

function App() {
  const [token, setToken] = useState(localStorage.getItem("access_token"));
  const [role, setRole] = useState(localStorage.getItem("user_role"));

  // Token değiştiğinde yeniden yüklenmesini sağla
  useEffect(() => {
    const handleStorageChange = () => {
      setToken(localStorage.getItem("access_token"));
      setRole(localStorage.getItem("user_role"));
    };
    window.addEventListener("storage", handleStorageChange);
    return () => window.removeEventListener("storage", handleStorageChange);
  }, []);

  const isAuthor = role === "author";
  const isReader = role === "reader";

  return (
    <Router>
      {/* Navbar sadece giriş yapılmışsa görünür */}
      {token && <Navbar />}

      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        {token ? (
          <>
            <Route path="/" element={<Home />} />
            <Route path="/books" element={<Books />} />
            <Route
              path="/add"
              element={isAuthor ? <AddBook /> : <Navigate to="/" replace />}
            />
            <Route
              path="/share"
              element={isReader ? <ShareReading /> : <Navigate to="/" replace />}
            />
            <Route path="/notifications" element={<Notifications />} />
            <Route path="/books/:id" element={<BookDetail />} />
            <Route path="/profile" element={<Profile />} />
            <Route path="/users/:id" element={<UserProfile />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </>
        ) : (
          <Route path="*" element={<Navigate to="/login" replace />} />
        )}
      </Routes>
    </Router>
  );
}

export default App;
