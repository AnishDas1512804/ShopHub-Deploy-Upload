
import { useState } from "react";
import {
    Link,
    Navigate,
    useNavigate,
} from "react-router-dom";

import { useAuth } from "../context/AuthContext.jsx";
import { Field } from "../components/ui.jsx";

export default function Register() {
    const { register, isAuthenticated } = useAuth();
    const navigate = useNavigate();

    const [form, setForm] = useState({
        firstName: "",
        lastName: "",
        email: "",
        phone: "",
        username: "",
        password: "",
    });

    const [showPassword, setShowPassword] = useState(false);
    const [error, setError] = useState("");
    const [busy, setBusy] = useState(false);

    if (isAuthenticated) {
        return <Navigate to="/" replace />;
    }

    const handleChange = (field) => (event) => {
        setForm((previous) => ({
            ...previous,
            [field]: event.target.value,
        }));
    };

    const handleSubmit = async (event) => {
        event.preventDefault();
        setError("");
        setBusy(true);

        try {
            await register({
                ...form,
                firstName: form.firstName.trim(),
                lastName: form.lastName.trim(),
                email: form.email.trim(),
                phone: form.phone.trim(),
                username: form.username.trim(),
            });

            navigate("/", { replace: true });
        } catch (err) {
            setError(err.message || "Unable to create your account.");
        } finally {
            setBusy(false);
        }
    };

    return (
        <main className="flex min-h-[80vh] items-center justify-center bg-slate-50 px-4 py-12">
            <div className="grid w-full max-w-5xl overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xl md:grid-cols-2">

                <div className="hidden flex-col justify-between bg-gradient-to-br from-indigo-700 via-indigo-600 to-violet-800 p-10 text-white md:flex">
                    <div>
                        <h1 className="text-2xl font-extrabold">
                            ShopHub<span className="text-indigo-200">.</span>
                        </h1>

                        <p className="mt-16 text-sm font-semibold">
                            Join our community
                        </p>

                        <h2 className="mt-4 text-4xl font-bold leading-tight">
                            Your next
                            <span className="block text-indigo-200">
                                favourite store.
                            </span>
                        </h2>

                        <p className="mt-5 max-w-sm leading-7 text-indigo-100">
                            Create your account and discover a better way
                            to shop. Explore products and manage all your
                            orders in one place.
                        </p>
                    </div>

                    <p className="text-sm text-indigo-200">
                        Simple shopping. Better experiences.
                    </p>
                </div>

                <div className="p-6 sm:p-10">
                    <form onSubmit={handleSubmit} className="space-y-5">

                        <div>
                            <p className="text-sm font-semibold text-indigo-600">
                                GET STARTED
                            </p>

                            <h2 className="mt-2 text-3xl font-bold tracking-tight text-slate-900">
                                Create account
                            </h2>

                            <p className="mt-2 text-sm text-slate-500">
                                Fill in your details to join ShopHub.
                            </p>
                        </div>

                        {error && (
                            <div
                                role="alert"
                                className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
                            >
                                {error}
                            </div>
                        )}

                        <div className="grid gap-4 sm:grid-cols-2">
                            <Field label="First name">
                                <input
                                    className="input"
                                    value={form.firstName}
                                    onChange={handleChange("firstName")}
                                    placeholder="First name"
                                    required
                                    autoComplete="given-name"
                                    disabled={busy}
                                />
                            </Field>

                            <Field label="Last name">
                                <input
                                    className="input"
                                    value={form.lastName}
                                    onChange={handleChange("lastName")}
                                    placeholder="Last name"
                                    required
                                    autoComplete="family-name"
                                    disabled={busy}
                                />
                            </Field>
                        </div>

                        <Field label="Email address">
                            <input
                                className="input"
                                type="email"
                                value={form.email}
                                onChange={handleChange("email")}
                                placeholder="you@example.com"
                                required
                                autoComplete="email"
                                disabled={busy}
                            />
                        </Field>

                        <Field label="Phone number">
                            <input
                                className="input"
                                type="tel"
                                value={form.phone}
                                onChange={handleChange("phone")}
                                placeholder="Enter phone number"
                                required
                                autoComplete="tel"
                                disabled={busy}
                            />
                        </Field>

                        <Field label="Username">
                            <input
                                className="input"
                                value={form.username}
                                onChange={handleChange("username")}
                                placeholder="Choose a username"
                                required
                                minLength={3}
                                autoComplete="username"
                                disabled={busy}
                            />
                        </Field>

                        <Field label="Password">
                            <div className="relative">
                                <input
                                    className="input pr-16"
                                    type={showPassword ? "text" : "password"}
                                    value={form.password}
                                    onChange={handleChange("password")}
                                    placeholder="Create a password"
                                    required
                                    minLength={6}
                                    autoComplete="new-password"
                                    disabled={busy}
                                />

                                <button
                                    type="button"
                                    onClick={() => setShowPassword((value) => !value)}
                                    className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-semibold text-indigo-600"
                                >
                                    {showPassword ? "Hide" : "Show"}
                                </button>
                            </div>

                            <p className="mt-1 text-xs text-slate-500">
                                Password must contain at least 6 characters.
                            </p>
                        </Field>

                        <button
                            type="submit"
                            disabled={busy}
                            className="btn-primary w-full py-3"
                        >
                            {busy ? "Creating account..." : "Create account"}
                        </button>

                        <p className="text-center text-sm text-slate-500">
                            Already have an account?{" "}
                            <Link
                                to="/login"
                                className="font-semibold text-indigo-600 hover:text-indigo-700"
                            >
                                Sign in
                            </Link>
                        </p>

                    </form>
                </div>
            </div>
        </main>
    );
}
