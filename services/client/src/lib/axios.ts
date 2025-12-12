import axios, { AxiosError } from "axios";
import type { InternalAxiosRequestConfig } from "axios";
import { API_ENDPOINTS } from "../config/endpoints";
import { config } from "../config/env";

// Create axios instance
const api = axios.create({
  baseURL: config.apiBaseUrl,
  withCredentials: true,
  headers: {
    "Content-Type": "application/json",
  },
});

// Track if we're currently refreshing
let isRefreshing = false;

// Queue of failed requests to retry after refresh
let failedRequestsQueue: Array<{
  resolve: (value?: unknown) => void;
  reject: (reason?: unknown) => void;
}> = [];

/**
 * Process queued requests after token refresh
 */
const processQueue = (error: AxiosError | null = null) => {
  failedRequestsQueue.forEach((promise) => {
    if (error) {
      promise.reject(error);
    } else {
      promise.resolve();
    }
  });
  failedRequestsQueue = [];
};

/**
 * Request Interceptor
 * Since tokens are in HttpOnly cookies, they're sent automatically.
 * This interceptor is mainly for logging and future extensibility.
 */
api.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    // You can add request logging here in development
    if (import.meta.env.DEV) {
      console.log("📤 Request:", config.method?.toUpperCase(), config.url);
    }
    return config;
  },
  (error: AxiosError) => {
    return Promise.reject(error);
  }
);

/**
 * Response Interceptor
 * Handles automatic token refresh on 401 errors
 */
api.interceptors.response.use(
  // Success response - pass through
  (response) => {
    return response;
  },

  // Error response - handle 401 and refresh token
  async (error: AxiosError) => {
    const originalRequest = error.config as InternalAxiosRequestConfig & {
      _retry?: boolean;
    };

    // Check if error is 401 (Unauthorized)
    if (error.response?.status === 401) {
      // Skip refresh for these endpoints to avoid infinite loops
      const skipRefreshUrls = [
        API_ENDPOINTS.auth.login,
        API_ENDPOINTS.auth.register,
        API_ENDPOINTS.auth.refresh,
        API_ENDPOINTS.auth.logout,
      ];

      const requestUrl = originalRequest?.url || "";
      const shouldSkipRefresh = skipRefreshUrls.some((url) =>
        requestUrl.includes(url)
      );

      // If this is auth endpoint or already retried, reject immediately
      if (shouldSkipRefresh || originalRequest._retry) {
        // Clear any auth state here if needed
        // You can dispatch a logout event or clear user context
        window.dispatchEvent(new CustomEvent("auth:unauthorized"));
        return Promise.reject(error);
      }

      // Mark request as retried to prevent infinite loops
      originalRequest._retry = true;

      // If already refreshing, queue this request
      if (isRefreshing) {
        return new Promise((resolve, reject) => {
          failedRequestsQueue.push({ resolve, reject });
        })
          .then(() => {
            return api(originalRequest);
          })
          .catch((err) => {
            return Promise.reject(err);
          });
      }

      // Start refresh process
      isRefreshing = true;

      try {
        // Call refresh endpoint
        await api.post(API_ENDPOINTS.auth.refresh);

        // Refresh successful - process queued requests
        processQueue(null);

        // Retry the original request
        return api(originalRequest);
      } catch (refreshError) {
        // Refresh failed - reject all queued requests
        processQueue(refreshError as AxiosError);

        // Dispatch unauthorized event to trigger logout
        window.dispatchEvent(new CustomEvent("auth:unauthorized"));

        return Promise.reject(refreshError);
      } finally {
        isRefreshing = false;
      }
    }

    // For non-401 errors, reject immediately
    return Promise.reject(error);
  }
);

export default api;
