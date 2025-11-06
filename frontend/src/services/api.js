const BASE_URL = "http://127.0.0.1:8000";

export async function registerUser(data) {
  const res = await fetch(`${BASE_URL}/users/register`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  return res.json();
}

export async function loginUser(data) {
  const res = await fetch(`${BASE_URL}/users/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  return res.json();
}
export async function uploadProfile(file, token) {
    const formData = new FormData();
    formData.append("file", file);

    const res = await fetch(`${BASE_URL}/users/upload-profile`, {
        method: "POST",
        headers: { "Authorization": `Bearer ${token}` }, // Content-Type otomatik
        body: formData
    });
    return res.json();
}

