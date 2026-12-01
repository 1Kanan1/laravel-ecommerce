import {
    createContext,
    useCallback,
    useContext,
    useEffect,
    useState,
    type ReactNode,
} from 'react';
import { apiRequest, ensureCsrfCookie } from '@/shared/api/client';
import type { ResourceResponse, User } from '@/shared/types/api';

interface RegisterPayload {
    name: string;
    email: string;
    password: string;
    password_confirmation: string;
}

interface AuthContextValue {
    user: User | null;
    loading: boolean;
    login: (email: string, password: string) => Promise<User>;
    register: (payload: RegisterPayload) => Promise<User>;
    logout: () => Promise<void>;
    refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
    const [user, setUser] = useState<User | null>(null);
    const [loading, setLoading] = useState(true);

    const refreshUser = useCallback(async () => {
        try {
            const response = await apiRequest<ResourceResponse<User>>('/api/auth/me');
            setUser(response.data);
        } catch {
            setUser(null);
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        void refreshUser();
    }, [refreshUser]);

    const login = useCallback(async (email: string, password: string): Promise<User> => {
        await ensureCsrfCookie();
        const response = await apiRequest<ResourceResponse<User>>('/api/auth/login', {
            method: 'POST',
            body: JSON.stringify({ email, password }),
        });
        setUser(response.data);
        return response.data;
    }, []);

    const register = useCallback(async (payload: RegisterPayload): Promise<User> => {
        await ensureCsrfCookie();
        const response = await apiRequest<ResourceResponse<User>>('/api/auth/register', {
            method: 'POST',
            body: JSON.stringify(payload),
        });
        setUser(response.data);
        return response.data;
    }, []);

    const logout = useCallback(async (): Promise<void> => {
        await ensureCsrfCookie();
        await apiRequest<null>('/api/auth/logout', { method: 'POST' });
        setUser(null);
    }, []);

    return (
        <AuthContext.Provider value={{ user, loading, login, register, logout, refreshUser }}>
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth(): AuthContextValue {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error('useAuth must be used inside AuthProvider');
    }
    return context;
}
