import {
    createContext,
    useState,
    useEffect,
    useCallback,
} from 'react';
import type { ReactNode } from "react"
import { useNavigate } from 'react-router-dom';
import { authApi } from '../features/auth/api/authApi';
import type { User, LoginData, RegisterData } from '../features/auth/types/auth.types';

interface AuthContextType {
    user: User | null;
    isLoading: boolean;
    isAuthenticated: boolean;
    login: (data: LoginData) => Promise<void>;
    register: (data: RegisterData) => Promise<void>;
    logout: () => Promise<void>;
    refreshUser: () => Promise<void>;
}

export const AuthContext = createContext<AuthContextType | undefined>(undefined);

interface AuthProviderProps {
    children: ReactNode;
}

export function AuthProvider({ children }: AuthProviderProps) {
    const [user, setUser] = useState<User | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const navigate = useNavigate();

    /**
     * Initialize auth state on mount
     * This is the ONLY place we check initial auth status
     */
    const initializeAuth = useCallback(async () => {
        try {
            const profileData = await authApi.getProfile();
            setUser(profileData.user);
        } catch (error: any) {
            // Not authenticated or error fetching profile
            setUser(null);
        } finally {
            setIsLoading(false);
        }
    }, []);

    /**
     * Refresh user data (useful after profile updates)
     */
    const refreshUser = useCallback(async () => {
        try {
            const profileData = await authApi.getProfile();
            setUser(profileData.user);
        } catch (error) {
            console.error('Failed to refresh user:', error);
            setUser(null);
        }
    }, []);

    /**
     * Login user
     */
    const login = useCallback(
        async (data: LoginData) => {
            const response = await authApi.login(data);
            setUser(response.user);
            // Navigation will be handled by the component
        },
        []
    );

    /**
     * Register user
     */
    const register = useCallback(
        async (data: RegisterData) => {
            await authApi.register(data);
        },
        []
    );

    /**
     * Logout user
     */
    const logout = useCallback(async () => {
        try {
            await authApi.logout();
        } catch (error) {
            console.error('Logout failed:', error);
        } finally {
            // Clear user state regardless of API call success
            setUser(null);
            navigate('/login', { replace: true });
        }
    }, [navigate]);

    /**
     * Handle unauthorized events from axios interceptor
     * This is triggered when refresh token fails
     */
    useEffect(() => {
        const handleUnauthorized = () => {
            setUser(null);
            navigate('/login', { replace: true });
        };

        window.addEventListener('auth:unauthorized', handleUnauthorized);

        return () => {
            window.removeEventListener('auth:unauthorized', handleUnauthorized);
        };
    }, [navigate]);

    /**
     * Initialize auth state on mount
     * THIS IS THE SINGLE SOURCE OF TRUTH FOR AUTH STATE
     */
    useEffect(() => {
        initializeAuth();
    }, [initializeAuth]);

    const value: AuthContextType = {
        user,
        isLoading,
        isAuthenticated: !!user,
        login,
        register,
        logout,
        refreshUser,
    };

    return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
