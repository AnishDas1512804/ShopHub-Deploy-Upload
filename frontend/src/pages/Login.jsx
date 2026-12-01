
import { useState } from 'react';
import {
    Link,
    Navigate,
    useLocation,
    useNavigate,
} from 'react-router-dom';

import {
    EmailRequiredError,
    useAuth,
} from '../context/AuthContext';

import { Field } from '../components/ui';

export default function Login() {
    const { login, isAuthenticated } = useAuth();

    const navigate = useNavigate();
    const location = useLocation();

    const from = location.state?.from || '/';

    const [form, setForm] = useState({
        username: '',
        password: '',
        email: '',
    });

    const [needEmail, setNeedEmail] = useState(false);
    const [showPassword, setShowPassword] = useState(false);
    const [error, setError] = useState('');
    const [busy, setBusy] = useState(false);

    if (isAuthenticated) {
        return <Navigate to={from} replace />;
    }

    const handleChange = (field) => (event) => {
        setForm((previous) => ({
            ...previous,
            [field]: event.target.value,
        }));
    };

    const handleSubmit = async (event) => {
        event.preventDefault();

        setError('');
        setBusy(true);

        try {
            await login(
                form.username.trim(),
                form.password,
                needEmail ? form.email : undefined
            );

            navigate(from, { replace: true });
        } catch (err) {
            if (err instanceof EmailRequiredError) {
                setNeedEmail(true);
                setError(err.message);
            } else {
                setError(
                    err.status === 404
                        ? 'No account found with that username.'
                        : err.message || 'Unable to sign in. Please try again.'
                );
            }
        } finally {
            setBusy(false);
        }
    };

    return (
        <main className="flex min-h-[80vh] items-center justify-center bg-slate-50 px-4 py-12">
            <div className="grid w-full max-w-5xl overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xl md:grid-cols-2">

                <div className="hidden flex-col justify-between bg-gradient-to-br from-indigo-700 via-indigo-600 to-violet-800 p-10 text-white md:flex">
                    <div>
                        <p className="text-2xl font-extrabold tracking-tight">
                            ShopHub<span className="text-indigo-200">.</span>
                        </p>

                        <p className="mt-16 text-sm font-semibold uppercase tracking-[0.2em] text-indigo-200">
                            Your shopping destination
                        </p>

                        <h1 className="mt-4 text-4xl font-bold leading-tight">
                            Shopping made
                            <span className="block text-indigo-200">
                simple and easy.
              </span>
                        </h1>

                        <p className="mt-5 max-w-sm leading-7 text-indigo-100">
                            Discover products, manage your orders, and enjoy
                            a seamless shopping experience.
                        </p>
                    </div>

                    <p className="text-sm text-indigo-200">
                        Welcome to ShopHub.
                    </p>
                </div>

                <div className="flex items-center justify-center p-6 sm:p-10">
                    <form onSubmit={handleSubmit} className="w-full max-w-md space-y-5">

                        <div>
                            <p className="text-sm font-semibold text-indigo-600">
                                ACCOUNT LOGIN
                            </p>

                            <h2 className="mt-2 text-3xl font-bold tracking-tight text-slate-900">
                                Welcome back
                            </h2>

                            <p className="mt-2 text-sm text-slate-500">
                                Sign in to continue shopping.
                            </p>
                        </div>

                        {error && (
                            <div
                                role="alert"
                                className={`rounded-lg px-4 py-3 text-sm ${
                                    needEmail
                                        ? 'border border-amber-200 bg-amber-50 text-amber-800'
                                        : 'border border-red-200 bg-red-50 text-red-700'
                                }`}
                            >
                                {error}
                            </div>
                        )}

                        <Field label="Username">
                            <input
                                className="input"
                                type="text"
                                placeholder="Enter your username"
                                value={form.username}
                                onChange={handleChange('username')}
                                required
                                autoComplete="username"
                                autoFocus
                                disabled={busy}
                            />
                        </Field>

                        <Field label="Password">
                            <div className="relative">
                                <input
                                    className="input pr-16"
                                    type={showPassword ? 'text' : 'password'}
                                    placeholder="Enter your password"
                                    value={form.password}
                                    onChange={handleChange('password')}
                                    required
                                    autoComplete="current-password"
                                    disabled={busy}
                                />

                                <button
                                    type="button"
                                    onClick={() => setShowPassword((value) => !value)}
                                    className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-semibold text-indigo-600"
                                >
                                    {showPassword ? 'Hide' : 'Show'}
                                </button>
                            </div>
                        </Field>

                        {needEmail && (
                            <Field
                                label="Account email"
                                hint="Used to look up your profile on this device."
                            >
                                <input
                                    className="input"
                                    type="email"
                                    placeholder="Enter your account email"
                                    value={form.email}
                                    onChange={handleChange('email')}
                                    required
                                    disabled={busy}
                                />
                            </Field>
                        )}

                        <button
                            type="submit"
                            disabled={busy}
                            className="btn-primary w-full py-3"
                        >
                            {busy ? 'Signing in...' : 'Sign in'}
                        </button>

                        <p className="text-center text-sm text-slate-500">
                            Don't have an account?{' '}
                            <Link
                                to="/register"
                                className="font-semibold text-indigo-600 hover:text-indigo-700"
                            >
                                Create an account
                            </Link>
                        </p>

                    </form>
                </div>
            </div>
        </main>
    );
}
