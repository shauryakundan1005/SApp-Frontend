import api from "./axios";

export const authApi = {
  register: (formData) =>
    api.post("/users/register", formData, {
      headers: { "Content-Type": "multipart/form-data" },
    }),

  login: (credentials) => api.post("/users/login", credentials),

  logout: () => api.post("/users/logout"),

  getCurrentUser: () => api.get("/users/current-user"),

  updateAccount: (payload) => api.patch("/users/update-account", payload),

  changePassword: (payload) => api.patch("/users/change-password", payload),

  updateAvatar: (formData) =>
    api.patch("/users/avatar", formData, {
      headers: { "Content-Type": "multipart/form-data" },
    }),

  updateCoverImage: (formData) =>
    api.patch("/users/cover-image", formData, {
      headers: { "Content-Type": "multipart/form-data" },
    }),

  deleteAccount: (password) =>
    api.delete("/users/delete-account", { data: { password } }),

  getChannelProfile: (username) => api.get(`/users/channel/${username}`),
};
