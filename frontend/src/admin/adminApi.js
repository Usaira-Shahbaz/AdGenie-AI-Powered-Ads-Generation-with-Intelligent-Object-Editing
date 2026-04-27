const BASE = import.meta.env.VITE_API_URL || "http://localhost:5000/api";
export const SERVER = BASE.replace("/api", "");

const req = async (path, options = {}) => {
  const token = localStorage.getItem("token");
  const res = await fetch(`${BASE}/admin${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    },
  });
  const newToken = res.headers.get("x-new-token");
  if (newToken) localStorage.setItem("token", newToken);
  if (res.status === 401 || res.status === 403) {
    window.location.href = "/login";
    throw new Error("Unauthorized");
  }
  return res.json();
};

export const adminApi = {
  getOverview: () => req("/overview"),
  // Users
  getUsers: (params = {}) => req(`/users?${new URLSearchParams(params)}`),
  getUser: (id) => req(`/users/${id}`),
  updateUser: (id, body) => req(`/users/${id}`, { method: "PUT", body: JSON.stringify(body) }),
  deleteUser: (id) => req(`/users/${id}`, { method: "DELETE" }),
  toggleUserStatus: (id) => req(`/users/${id}/toggle-status`, { method: "PATCH" }),
  // Chats
  getChats: (params = {}) => req(`/chats?${new URLSearchParams(params)}`),
  deleteChat: (id) => req(`/chats/${id}`, { method: "DELETE" }),
  // Images
  getImages: (params = {}) => req(`/images?${new URLSearchParams(params)}`),
  deleteImage: (id) => req(`/images/${id}`, { method: "DELETE" }),
  // Models
  getModels: (params = {}) => req(`/models?${new URLSearchParams(params)}`),
  deleteModel: (id) => req(`/models/${id}`, { method: "DELETE" }),
  // Reviews
  getReviews: (params = {}) => req(`/reviews?${new URLSearchParams(params)}`),
  approveReview: (id) => req(`/reviews/${id}/approve`, { method: "PATCH" }),
  rejectReview: (id) => req(`/reviews/${id}/reject`, { method: "PATCH" }),
  toggleFeaturedReview: (id) => req(`/reviews/${id}/toggle-featured`, { method: "PATCH" }),
  deleteReview: (id) => req(`/reviews/${id}`, { method: "DELETE" }),
};
