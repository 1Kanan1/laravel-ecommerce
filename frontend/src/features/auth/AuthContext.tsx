import {
    createContext,
    useContext,
    useEffect,
    useMemo,
    useState,
    type ReactNode,
} from 'react';
import { apiRequest, isAbortError } from '@/shared/api/client';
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
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
    const [user, setUser] = useState<User | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const controller = new AbortController();

        apiRequest<ResourceResponse<User>>('/api/auth/me', { signal: controller.signal })
            .then((response) => setUser(response.data))
            .catch((err) => {
                if (!isAbortError(err)) {
                    setUser(null);
                }
            })
            .finally(() => {
                if (!controller.signal.aborted) {
                    setLoading(false);
                }
            });

        return () => controller.abort();
    }, []);

    const actions = useMemo(
        () => ({
            async login(email: string, password: string): Promise<User> {
                const response = await apiRequest<ResourceResponse<User>>('/api/auth/login', {
                    method: 'POST',
                    csrf: true,
                    body: JSON.stringify({ email, password }),
                });
                setUser(response.data);
                return response.data;
            },
            async register(payload: RegisterPayload): Promise<User> {
                const response = await apiRequest<ResourceResponse<User>>('/api/auth/register', {
                    method: 'POST',
                    csrf: true,
                    body: JSON.stringify(payload),
                });
                setUser(response.data);
                return response.data;
            },
            async logout(): Promise<void> {
                await apiRequest<null>('/api/auth/logout', { method: 'POST', csrf: true });
                setUser(null);
            },
        }),
        [],
    );

    const value = useMemo(() => ({ user, loading, ...actions }), [user, loading, actions]);

    return <AuthContext value={value}>{children}</AuthContext>;
}

export function useAuth(): AuthContextValue {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error('useAuth must be used inside AuthProvider');
    }
    return context;
}
