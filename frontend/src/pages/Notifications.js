import React, { useEffect, useState } from "react";
import { getNotifications, markNotificationRead } from "../api/api";

const Notifications = () => {
  const [notifications, setNotifications] = useState([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  const loadData = async () => {
    try {
      const data = await getNotifications();
      setNotifications(data);
      setError("");
    } catch (err) {
      console.error("Bildirimler alınamadı", err);
      setError("Bildirimler yüklenemedi.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const markRead = async (id) => {
    try {
      await markNotificationRead(id);
      loadData();
    } catch (err) {
      console.error("Bildirim okunamadı", err);
    }
  };

  if (loading) {
    return (
      <div className="page-state">
        <div className="loader" />
        <p className="state-text">Yükleniyor...</p>
      </div>
    );
  }

  return (
    <div className="notifications-page">
      <div className="notifications-head">
        <div>
          <p>Son etkileşimler</p>
          <h1>Bildirimler</h1>
        </div>
        <span className="books-badge">{notifications.length}</span>
      </div>
      {error && <p className="form-message error">{error}</p>}
      {notifications.length === 0 ? (
        <div className="page-state">
          <div className="state-card">
            <p>Henüz bildirimin yok.</p>
          </div>
        </div>
      ) : (
        <div className="notifications-list">
          {notifications.map((notification) => (
            <article
              key={notification.id}
              className={`notification-card ${notification.is_read ? "read" : ""}`}
            >
              <div>
                <p>{notification.message}</p>
                {notification.reading?.book && (
                  <small>{notification.reading.book.title}</small>
                )}
                {notification.book && <small>{notification.book.title}</small>}
                <small>
                  {new Date(notification.created_at).toLocaleDateString("tr-TR")}
                </small>
              </div>
              {!notification.is_read && (
                <button type="button" onClick={() => markRead(notification.id)}>
                  Okundu
                </button>
              )}
            </article>
          ))}
        </div>
      )}
    </div>
  );
};

export default Notifications;
