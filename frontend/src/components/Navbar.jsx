
import { useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";

const linkClass = ({ isActive }) =>
    `rounded-lg px-3 py-2 text-sm font-medium transition ${
        isActive
            ? "bg-indigo-50 text-indigo-700"
            : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
    }`;

export default function Navbar() {
    const { user, isAuthenticated, isAdmin, logout } = useAuth();
    const { count } = useCart();
    const navigate = useNavigate();
    const [open, setOpen] = useState(false);
    const [mobileOpen, setMobileOpen] = useState(false);

    const handleLogout = () => {
        logout();
        setOpen(false);
        setMobileOpen(false);
        navigate("/");
    };

    const closeMobileMenu = () => setMobileOpen(false);

    return (
        <header className="sticky top-0 z-50 border-b border-slate-200 bg-white/95 shadow-sm backdrop-blur">
            <div className="mx-auto flex h-16 max-w-7xl items-center gap-4 px-4 sm:px-6 lg:px-8">
                <Link
                    to="/"
                    onClick={closeMobileMenu}
                    className="flex shrink-0 items-center gap-2"
                >
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-600 text-lg font-bold text-white">
            S
          </span>
                    <span className="text-xl font-bold tracking-tight text-slate-900">
            Shop<span className="text-indigo-600">Hub</span>
          </span>
                </Link>

                <nav className="ml-6 hidden items-center gap-1 md:flex">
                    <NavLink to="/" end className={linkClass}>
                        Shop
                    </NavLink>

                    {isAuthenticated && (
                        <NavLink to="/orders" className={linkClass}>
                            My Orders
                        </NavLink>
                    )}

                    {isAdmin && (
                        <NavLink to="/admin" className={linkClass}>
                            Admin
                        </NavLink>
                    )}
                </nav>

                <div className="ml-auto flex items-center gap-2">
                    {isAuthenticated && (
                        <Link
                            to="/cart"
                            aria-label={`Shopping cart with ${count} items`}
                            className="relative rounded-xl p-2.5 text-slate-600 transition hover:bg-slate-100 hover:text-indigo-600"
                        >
                            <svg
                                className="h-6 w-6"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="1.7"
                                viewBox="0 0 24 24"
                            >
                                <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    d="M3 3h2l2.2 11.2a2 2 0 002 1.6h8.9a2 2 0 001.9-1.4L22 7H6"
                                />
                                <circle cx="10" cy="20" r="1" />
                                <circle cx="18" cy="20" r="1" />
                            </svg>

                            {count > 0 && (
                                <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-indigo-600 px-1 text-xs font-semibold text-white">
                  {count}
                </span>
                            )}
                        </Link>
                    )}

                    {isAuthenticated ? (
                        <div className="relative">
                            <button
                                type="button"
                                onClick={() => setOpen((current) => !current)}
                                className="flex items-center gap-2 rounded-xl px-2 py-1.5 transition hover:bg-slate-100"
                            >
                <span className="flex h-9 w-9 items-center justify-center rounded-full bg-indigo-100 text-sm font-bold text-indigo-700">
                  {(user?.firstname || user?.firstName || "U")
                      .charAt(0)
                      .toUpperCase()}
                </span>

                                <span className="hidden max-w-28 truncate text-sm font-semibold text-slate-700 lg:block">
                  {user?.firstname || user?.firstName || "Account"}
                </span>

                                <svg
                                    className="hidden h-4 w-4 text-slate-500 sm:block"
                                    fill="none"
                                    stroke="currentColor"
                                    strokeWidth="2"
                                    viewBox="0 0 24 24"
                                >
                                    <path
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        d="m6 9 6 6 6-6"
                                    />
                                </svg>
                            </button>

                            {open && (
                                <>
                                    <button
                                        type="button"
                                        aria-label="Close account menu"
                                        className="fixed inset-0 z-10 cursor-default"
                                        onClick={() => setOpen(false)}
                                    />

                                    <div className="absolute right-0 z-20 mt-3 w-60 overflow-hidden rounded-xl border border-slate-200 bg-white py-2 shadow-xl">
                                        <div className="border-b border-slate-100 px-4 py-3">
                                            <p className="truncate text-sm font-semibold text-slate-900">
                                                {user?.firstname || user?.firstName}{" "}
                                                {user?.lastname || user?.lastName}
                                            </p>
                                            <p className="truncate text-xs text-slate-500">
                                                {user?.email}
                                            </p>
                                        </div>

                                        <Link
                                            to="/orders"
                                            onClick={() => setOpen(false)}
                                            className="block px-4 py-2.5 text-sm text-slate-700 hover:bg-slate-50"
                                        >
                                            My Orders
                                        </Link>

                                        {isAdmin && (
                                            <Link
                                                to="/admin"
                                                onClick={() => setOpen(false)}
                                                className="block px-4 py-2.5 text-sm text-slate-700 hover:bg-slate-50"
                                            >
                                                Admin Dashboard
                                            </Link>
                                        )}

                                        <button
                                            type="button"
                                            onClick={handleLogout}
                                            className="block w-full px-4 py-2.5 text-left text-sm font-medium text-red-600 hover:bg-red-50"
                                        >
                                            Sign out
                                        </button>
                                    </div>
                                </>
                            )}
                        </div>
                    ) : (
                        <div className="hidden items-center gap-2 sm:flex">
                            <Link
                                to="/login"
                                className="rounded-lg px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-100"
                            >
                                Sign in
                            </Link>

                            <Link
                                to="/register"
                                className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700"
                            >
                                Create account
                            </Link>
                        </div>
                    )}

                    <button
                        type="button"
                        onClick={() => setMobileOpen((current) => !current)}
                        className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 md:hidden"
                        aria-label="Toggle navigation"
                    >
                        {mobileOpen ? (
                            <svg
                                className="h-6 w-6"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="2"
                                viewBox="0 0 24 24"
                            >
                                <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    d="m6 6 12 12M18 6 6 18"
                                />
                            </svg>
                        ) : (
                            <svg
                                className="h-6 w-6"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="2"
                                viewBox="0 0 24 24"
                            >
                                <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    d="M4 6h16M4 12h16M4 18h16"
                                />
                            </svg>
                        )}
                    </button>
                </div>
            </div>

            {mobileOpen && (
                <nav className="border-t border-slate-200 bg-white px-4 py-3 md:hidden">
                    <div className="flex flex-col gap-1">
                        <NavLink
                            to="/"
                            end
                            onClick={closeMobileMenu}
                            className={linkClass}
                        >
                            Shop
                        </NavLink>

                        {isAuthenticated ? (
                            <>
                                <NavLink
                                    to="/orders"
                                    onClick={closeMobileMenu}
                                    className={linkClass}
                                >
                                    My Orders
                                </NavLink>

                                {isAdmin && (
                                    <NavLink
                                        to="/admin"
                                        onClick={closeMobileMenu}
                                        className={linkClass}
                                    >
                                        Admin Dashboard
                                    </NavLink>
                                )}

                                <button
                                    type="button"
                                    onClick={handleLogout}
                                    className="rounded-lg px-3 py-2 text-left text-sm font-medium text-red-600 hover:bg-red-50"
                                >
                                    Sign out
                                </button>
                            </>
                        ) : (
                            <>
                                <Link
                                    to="/login"
                                    onClick={closeMobileMenu}
                                    className={linkClass}
                                >
                                    Sign in
                                </Link>

                                <Link
                                    to="/register"
                                    onClick={closeMobileMenu}
                                    className={linkClass}
                                >
                                    Create account
                                </Link>
                            </>
                        )}
                    </div>
                </nav>
            )}
        </header>
    );
}
