import api from "./axios";

export const interactionApi = {
  // Likes
  likeVideo: (videoId) => api.post(`/likes/video/${videoId}`),
  unlikeVideo: (videoId) => api.delete(`/likes/video/${videoId}`),
  likeComment: (commentId) => api.post(`/likes/comment/${commentId}`),
  unlikeComment: (commentId) => api.delete(`/likes/comment/${commentId}`),
  getLikedVideos: (params = {}) => api.get("/likes/videos", { params }),
  checkLikeStatus: (params) => api.get("/likes/status", { params }),

  // Comments
  getVideoComments: (videoId, params = {}) =>
    api.get(`/comments/${videoId}`, { params }),
  addComment: (videoId, content) =>
    api.post(`/comments/${videoId}`, { content }),
  updateComment: (commentId, content) =>
    api.patch(`/comments/c/${commentId}`, { content }),
  deleteComment: (commentId) => api.delete(`/comments/c/${commentId}`),

  // Subscriptions
  subscribe: (channelId) => api.post(`/subscriptions/c/${channelId}`),
  unsubscribe: (channelId) => api.delete(`/subscriptions/c/${channelId}`),
  getSubscriptionStatus: (channelId) =>
    api.get(`/subscriptions/c/${channelId}/status`),
  getChannelSubscribers: (channelId, params = {}) =>
    api.get(`/subscriptions/c/${channelId}`, { params }),
  getSubscribedChannels: (subscriberId, params = {}) =>
    api.get(`/subscriptions/u/${subscriberId}`, { params }),
};
