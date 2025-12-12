// src/features/auth/types/auth.types.ts

export interface User {
  id: string;
  email: string;
  username: string;
  name: string;
  integrations: {
    github: {
      connected: boolean;
    };
    youtube: {
      connected: boolean;
    };
  };
  publicProfile: {
    enabled: boolean;
    displayName: string;
  };
  createdAt: string;
  updatedAt: string;
}

export interface RegisterData {
  name: string;
  username: string;
  email: string;
  password: string;
}

export interface LoginData {
  email: string;
  password: string;
}

export interface AuthResponse {
  user: User;
}
