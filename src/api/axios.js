import axios from "axios";
import { logFrontendError } from "../utils/logger";

const BASE_URL =
  (typeof __APP_BASE_URL__ !== "undefined" && __APP_BASE_URL__) ||
  "http://localhost:8000/api/v1";

export const TOKEN_STORAGE_KEYS = {
  ACCESS: "viostream_access_token",
  REFRESH: "viostream_refresh_token",
};

export const getStoredAccessToken = () =>
  localStorage.getItem(TOKEN_STORAGE_KEYS.ACCESS);

export const getStoredRefreshToken = () =>
  localStorage.getItem(TOKEN_STORAGE_KEYS.REFRESH);

export const setStoredTokens = (accessToken, refreshToken) => {
  if (accessToken) {
    localStorage.setItem(TOKEN_STORAGE_KEYS.ACCESS, accessToken);
  }
  if (refreshToken) {
    localStorage.setItem(TOKEN_STORAGE_KEYS.REFRESH, refreshToken);
  }
};

export const clearStoredTokens = () => {
  localStorage.removeItem(TOKEN_STORAGE_KEYS.ACCESS);
  localStorage.removeItem(TOKEN_STORAGE_KEYS.REFRESH);
};

const api = axios.create({
  baseURL: BASE_URL,
  withCredentials: true,
});

api.interceptors.request.use(
  (config) => {
    const token = getStoredAccessToken();
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

let isRefreshing = false;
let failedQueue = [];

const processQueue = (error, token = null) => {
  failedQueue.forEach((prom) => {
    if (error) {
      prom.reject(error);
    } else {
      prom.resolve(token);
    }
  });
  failedQueue = [];
};

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    // Never try to refresh on auth endpoints themselves
    const isAuthEndpoint =
      originalRequest?.url?.includes("/users/login") ||
      originalRequest?.url?.includes("/users/register") ||
      originalRequest?.url?.includes("/users/refresh-token");

    if (
      error.response?.status === 401 &&
      !originalRequest?._retry &&
      !isAuthEndpoint
    ) {
      const refreshToken = getStoredRefreshToken();
      if (!refreshToken) {
        clearStoredTokens();
        const method = originalRequest?.method?.toUpperCase() || "REQ";
    const url = originalRequest?.url || "";
    const status = error.response?.status || "NETWORK";
    const msg = error.response?.data?.message || error.message || "Request failed";
    logFrontendError("API", `${method} ${url} (${status})`, msg);

    return Promise.reject(error);
      }

      if (isRefreshing) {
        return new Promise((resolve, reject) => {
          failedQueue.push({ resolve, reject });
        })
          .then((newToken) => {
            originalRequest.headers.Authorization = `Bearer ${newToken}`;
            return api(originalRequest);
          })
          .catch((err) => Promise.reject(err));
      }

      originalRequest._retry = true;
      isRefreshing = true;

      try {
        const res = await axios.post(
          `${BASE_URL}/users/refresh-token`,
          { refreshToken },
          { withCredentials: true }
        );
        const { accessToken, refreshToken: newRefreshToken } = res.data.data;
        setStoredTokens(accessToken, newRefreshToken);
        processQueue(null, accessToken);
        originalRequest.headers.Authorization = `Bearer ${accessToken}`;
        return api(originalRequest);
      } catch (refreshError) {
        processQueue(refreshError, null);
        clearStoredTokens();
        window.dispatchEvent(new CustomEvent("auth:session-expired"));
        return Promise.reject(refreshError);
      } finally {
        isRefreshing = false;
      }
    }

    const method = originalRequest?.method?.toUpperCase() || "REQ";
    const url = originalRequest?.url || "";
    const status = error.response?.status || "NETWORK";
    const msg = error.response?.data?.message || error.message || "Request failed";
    logFrontendError("API", `${method} ${url} (${status})`, msg);

    return Promise.reject(error);
  }
);

export default api;
