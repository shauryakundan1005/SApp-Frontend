import api from "./axios";

export const libraryApi = {
  // Playlists
  createPlaylist: (payload) => api.post("/playlists", payload),
  getUserPlaylists: (userId, params = {}) =>
    api.get(`/playlists/user/${userId}`, { params }),
  getPlaylistById: (playlistId) => api.get(`/playlists/${playlistId}`),
  getPlaylistVideos: (playlistId, params = {}) =>
    api.get(`/playlists/${playlistId}/videos`, { params }),
  updatePlaylist: (playlistId, payload) =>
    api.patch(`/playlists/${playlistId}`, payload),
  deletePlaylist: (playlistId) => api.delete(`/playlists/${playlistId}`),
  addVideoToPlaylist: (playlistId, videoId) =>
    api.post(`/playlists/${playlistId}/videos/${videoId}`),
  removeVideoFromPlaylist: (playlistId, videoId) =>
    api.delete(`/playlists/${playlistId}/videos/${videoId}`),

  // Watch History
  getWatchHistory: (params = {}) => api.get("/history", { params }),
  addToWatchHistory: (videoId) => api.post(`/history/${videoId}`),
  removeFromWatchHistory: (videoId) => api.delete(`/history/${videoId}`),
  clearWatchHistory: () => api.delete("/history"),

  // Dashboard
  getChannelStats: () => api.get("/dashboard/stats"),
  getChannelVideos: (params = {}) => api.get("/dashboard/videos", { params }),
};
