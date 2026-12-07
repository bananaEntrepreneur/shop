import { createContext, useContext, useEffect, useState, type FormEvent, type ReactNode } from 'react';
import { api, ApiError, errorMessage } from '../lib/api';

type User = { id: string; email: string; role: 'USER' | 'ADMIN' };
type Session = {
    user: User | null;
    loading: boolean;
    error: string;
    retry: () => void;
    signedIn: (user: User) => void;
    logout: () => Promise<void>;
};
const Auth = createContext<Session | null>(null);
export const useAuth = () => useContext(Auth)!;

export function AuthProvider({ children }: { children: ReactNode }) {
    const [user, setUser] = useState<User | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [attempt, setAttempt] = useState(0);
    function retry() {
        setLoading(true);
        setError('');
        setUser(null);
        setAttempt(n => n + 1);
    }
    useEffect(() => {
        let active = true;
        api<User>('/auth/me').then(value => { if (active) setUser(value); }).catch(err => {
            if (active && !(err instanceof ApiError && err.status === 401)) setError(errorMessage(err));
        }).finally(() => { if (active) setLoading(false); });
        const expire = () => setUser(null);
        const sync = (event: StorageEvent) => { if (event.key === 'shop-auth-change') retry(); };
        window.addEventListener('session-expired', expire);
        window.addEventListener('storage', sync);
        return () => {
            active = false;
            window.removeEventListener('session-expired', expire);
            window.removeEventListener('storage', sync);
        };
    }, [attempt]);

    const notify = () => localStorage.setItem('shop-auth-change', String(Date.now()));
    function signedIn(value: User) { setUser(value); notify(); }
    async function logout() {
        try { await api('/auth/logout', 'POST'); }
        catch (err) { if (!(err instanceof ApiError && err.status === 401)) throw err; }
        setUser(null);
        notify();
        location.hash = '/login';
    }
    return <Auth.Provider value={{ user, loading, error, retry, signedIn, logout }}>{children}</Auth.Provider>;
}

export function AuthForm() {
    const { signedIn } = useAuth();
    const [register, setRegister] = useState(false);
    const [error, setError] = useState('');
    const [busy, setBusy] = useState(false);
    async function submit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        if (busy) return;
        const values = new FormData(event.currentTarget);
        setBusy(true);
        setError('');
        try {
            const user = await api<User>(register ? '/auth/register' : '/auth/login', 'POST', {
                email: values.get('email'), password: values.get('password'),
            });
            signedIn(user);
            if (location.hash === '#/login') location.hash = '/catalog';
        } catch (err) { setError(errorMessage(err)); }
        finally { setBusy(false); }
    }
    return <div className="app-page-inner narrow-page">
        <h2>{register ? 'Sign up' : 'Sign in to your catalog'}</h2>
        <form className="product-form" onSubmit={submit}>
            <label>Email address<input type="email" name="email" autoComplete="email" required maxLength={254} /></label>
            <label>Password<input key={String(register)} type="password" name="password" required
                minLength={register ? 8 : 1} maxLength={128} autoComplete={register ? 'new-password' : 'current-password'} /></label>
            {register && <small>8 to 128 characters</small>}
            {error && <p role="alert">{error}</p>}
            <div className="product-form-actions">
                <button className="btn" disabled={busy}>{busy ? 'Please wait…' : register ? 'Create account' : 'Sign in'}</button>
                <button className="btn btn--secondary" type="button" disabled={busy}
                    onClick={() => { setRegister(!register); setError(''); }}>{register ? 'Already have an account? Sign in' : 'Sign up'}</button>
            </div>
        </form>
    </div>;
}
