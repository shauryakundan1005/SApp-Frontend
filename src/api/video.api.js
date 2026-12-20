import api from "./axios";

export const videoApi = {
  getAllVideos: (params = {}) => api.get("/videos", { params }),

  getTrendingVideos: (params = {}) => api.get("/videos/trending", { params }),

  getVideosByUser: (userId, params = {}) =>
    api.get("/videos", { params: { ...params, userId } }),

  getVideoById: (videoId) => api.get(`/videos/${videoId}`),

  publishVideo: (formData, onUploadProgress) =>
    api.post("/videos", formData, {
      headers: { "Content-Type": "multipart/form-data" },
      onUploadProgress,
    }),

  updateVideo: (videoId, formData) =>
    api.patch(`/videos/${videoId}`, formData, {
      headers: { "Content-Type": "multipart/form-data" },
    }),

  deleteVideo: (videoId) => api.delete(`/videos/${videoId}`),

  togglePublishStatus: (videoId) =>
    api.patch(`/videos/${videoId}/toggle-publish`),

  incrementViews: (videoId) => api.patch(`/videos/${videoId}/views`),
};
