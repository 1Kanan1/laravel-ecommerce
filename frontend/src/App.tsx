import { useEffect, useState } from 'react';
import { Route, Routes } from 'react-router';
import { apiRequest } from './lib/api';

interface HealthResponse {
    status: string;
    app: string;
    laravel_version: string;
    php_version: string;
}

function HomePage() {
    const [health, setHealth] = useState<HealthResponse | null>(null);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        apiRequest<HealthResponse>('/api/health')
            .then(setHealth)
            .catch((err: Error) => setError(err.message));
    }, []);

    return (
        <main className="mx-auto max-w-2xl px-6 py-16">
            <h1 className="text-3xl font-semibold tracking-tight">Storefront</h1>
            {error && <p className="mt-3 text-red-600">API error: {error}</p>}
            {health ? (
                <p className="mt-3 text-neutral-600">
                    Connected to {health.app} (Laravel {health.laravel_version}, PHP {health.php_version}).
                </p>
            ) : (
                !error && <p className="mt-3 text-neutral-500">Connecting to API...</p>
            )}
        </main>
    );
}

export default function App() {
    return (
        <Routes>
            <Route path="/" element={<HomePage />} />
        </Routes>
    );
}
