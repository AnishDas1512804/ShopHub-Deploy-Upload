
import {
    Link,
    Navigate,
    Outlet,
    Route,
    Routes,
    useLocation,
} from "react-router-dom";

import Navbar from "./components/Navbar.jsx";
import { useAuth } from "./context/AuthContext.jsx";

import Admin from "./pages/Admin.jsx";
import Cart from "./pages/Cart.jsx";
import Checkout from "./pages/Checkout.jsx";
import Home from "./pages/Home.jsx";
import Login from "./pages/Login.jsx";
import OrderDetail from "./pages/OrderDetail.jsx";
import Orders from "./pages/Orders.jsx";
import ProductDetail from "./pages/ProductDetail.jsx";
import Register from "./pages/Register.jsx";

function RequireAuth({ admin = false }) {
    const { isAuthenticated, isAdmin } = useAuth();
    const location = useLocation();

    if (!isAuthenticated) {
        return (
            <Navigate
                to="/login"
                replace
                state={{ from: location }}
            />
        );
    }

    if (admin && !isAdmin) {
        return <Navigate to="/" replace />;
    }

    return <Outlet />;
}

function NotFound() {
    return (
        <div className="mx-auto max-w-md px-4 py-24 text-center">
            <p className="text-5xl font-bold text-indigo-600">404</p>

            <h1 className="mt-4 text-2xl font-semibold text-slate-900">
                Page not found
            </h1>

            <p className="mt-3 text-slate-600">
                We couldn't find the page you were looking for.
            </p>

            <Link to="/" className="btn-primary mt-6 inline-block">
                Back to shop
            </Link>
        </div>
    );
}

export default function App() {
    return (
        <div className="flex min-h-screen flex-col">
            <Navbar />

            <main className="flex-1">
                <Routes>
                    <Route path="/" element={<Home />} />
                    <Route path="/products/:id" element={<ProductDetail />} />
                    <Route path="/login" element={<Login />} />
                    <Route path="/register" element={<Register />} />

                    <Route element={<RequireAuth />}>
                        <Route path="/cart" element={<Cart />} />
                        <Route path="/checkout" element={<Checkout />} />
                        <Route path="/orders" element={<Orders />} />
                        <Route path="/orders/:id" element={<OrderDetail />} />
                    </Route>

                    <Route element={<RequireAuth admin />}>
                        <Route path="/admin" element={<Admin />} />
                    </Route>

                    <Route path="*" element={<NotFound />} />
                </Routes>
            </main>

            <footer className="border-t border-slate-200 bg-white py-6 text-center text-sm text-slate-500">
                © {new Date().getFullYear()} ShopHub. All rights reserved.
            </footer>
        </div>
    );
}
