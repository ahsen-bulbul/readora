import React from "react";
import "./Home.css";

function Home() {
  return (
    <div className="home-container">
      <header className="navbar">
        <h1 className="logo">Readora</h1>
        <nav>
          <a href="/">Ana Sayfa</a>
          <a href="/register">Kayıt Ol</a>
          <a href="/login">Giriş Yap</a>
        </nav>
      </header>

      <main className="main-content">
        <h2>Not Paylaşım Sistemine Hoş Geldiniz! 📚</h2>
        <p>
          Readora ile ders notlarını kolayca paylaşabilir, diğer öğrencilerin notlarını görüntüleyebilir ve birlikte başarınıza ulaşabilirsiniz 🚀
        </p>

        <div className="buttons">
          <a href="/register" className="btn primary">Hemen Başla</a>
          <a href="/login" className="btn secondary">Zaten Üyeyim</a>
        </div>

        <section className="features">
          <div className="card">
            <h3>📘 Not Paylaşımı</h3>
            <p>Kendi ders notlarını yükle, diğer öğrencilerle paylaş.</p>
          </div>
          <div className="card">
            <h3>🔍 Not Ara</h3>
            <p>Ders adına göre arama yaparak aradığın notu kolayca bul.</p>
          </div>
          <div className="card">
            <h3>🏆 Topluluk</h3>
            <p>Yorum yap, oylama yap ve topluluğa katkıda bulun.</p>
          </div>
        </section>
      </main>

      <footer className="footer">
        © 2025 Readora. Tüm hakları saklıdır.
      </footer>
    </div>
  );
}

export default Home;
