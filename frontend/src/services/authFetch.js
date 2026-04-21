// Shared authenticated fetch — handles 401 (expired) and 403 (deactivated)
// Use this everywhere instead of raw fetch() for authenticated requests

const API_BASE = import.meta.env.VITE_API_URL || "http://localhost:5000/api";
export const SERVER_BASE = API_BASE.replace("/api", "");

export async function authFetch(url, options = {}) {
  const token = localStorage.getItem("token");

  const headers = {
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...options.headers,
  };

  // Don't set Content-Type for FormData
  if (!(options.body instanceof FormData) && !headers["Content-Type"]) {
    headers["Content-Type"] = "application/json";
  }

  const response = await fetch(url, { ...options, headers });

  // Sliding session — update token if server issued a new one
  const newToken = response.headers.get("x-new-token");
  if (newToken) localStorage.setItem("token", newToken);

  if (response.status === 401) {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    window.location.replace("/login");
    throw new Error("Session expired. Please log in again.");
  }

  if (response.status === 403) {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    let msg = "Your account has been deactivated. Please contact support.";
    try {
      const data = await response.clone().json();
      msg = data.message || msg;
    } catch (_) {}
    window.location.replace("/login");
    throw new Error(msg);
  }

  return response;
}
