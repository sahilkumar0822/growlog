// src/features/auth/api/authApi.ts
import api from "../../../lib/axios";
import { API_ENDPOINTS } from "../../../config/endpoints";
import type {
  RegisterData,
  LoginData,
  AuthResponse,
} from "../types/auth.types";

export const authApi = {
  // Register new user
  register: async (data: RegisterData): Promise<AuthResponse> => {
    const response = await api.post(API_ENDPOINTS.auth.register, data);
    return response.data;
  },

  // Login user
  login: async (data: LoginData): Promise<AuthResponse> => {
    const response = await api.post(API_ENDPOINTS.auth.login, data);
    return response.data;
  },

  // Get current user profile
  getProfile: async () => {
    const response = await api.get(API_ENDPOINTS.auth.profile);
    return response.data;
  },

  // Logout user
  logout: async () => {
    const response = await api.post(API_ENDPOINTS.auth.logout);
    return response.data;
  },

  // Refresh access token
  refreshToken: async () => {
    const response = await api.post(API_ENDPOINTS.auth.refresh);
    return response.data;
  },
};
