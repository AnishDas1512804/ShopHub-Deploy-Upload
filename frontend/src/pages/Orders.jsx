
import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import { api } from "../api/services.js";

function formatOrderDate(date) {
    if (!date) return "Date unavailable";

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) {
        return "Date unavailable";
    }

    return parsedDate.toLocaleDateString("en-IN", {
        day: "numeric",
        month: "short",
        year: "numeric",
    });
}

function formatMoney(amount) {
    return new Intl.NumberFormat("en-IN", {
        style: "currency",
        currency: "INR",
        maximumFractionDigits: 2,
    }).format(Number(amount ?? 0));
}

function StatusBadge({ status }) {
    const value = String(status || "UNKNOWN").toUpperCase();

    const styles = {
        DELIVERED: "bg-green-100 text-green-700",
        PAID: "bg-green-100 text-green-700",
        CONFIRMED: "bg-blue-100 text-blue-700",
        PROCESSING: "bg-blue-100 text-blue-700",
        PENDING: "bg-yellow-100 text-yellow-700",
        CANCELLED: "bg-red-100 text-red-700",
        FAILED: "bg-red-100 text-red-700",
        SHIPPED: "bg-indigo-100 text-indigo-700",
    };

    return (
        <span
            className={`rounded-full px-3 py-1 text-xs font-semibold ${
                styles[value] || "bg-slate-100 text-slate-600"
            }`}
        >
            {value}
        </span>
    );
}

export default function Orders() {
    const { user } = useAuth();

    const userId = user?.userId ?? user?.id;

    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        let cancelled = false;

        async function fetchOrders() {
            try {
                setLoading(true);
                setError("");

                if (!userId) {
                    throw new Error("User information is unavailable. Please log in again.");
                }

                const response = await api.getOrdersByUser(userId);

                const payload = response?.data ?? response;

                const result = [
                    payload,
                    payload?.orders,
                    payload?.content,
                    payload?.data,
                    payload?.data?.orders,
                    payload?.data?.content,
                ].find(Array.isArray);

                if (!result) {
                    throw new Error("Unexpected orders response from server.");
                }

                if (!cancelled) {
                    setOrders(result);
                }
            } catch (err) {
                if (!cancelled) {
                    setError(
                        err?.response?.data?.message ||
                        err?.message ||
                        "Failed to load your orders."
                    );
                }
            } finally {
                if (!cancelled) {
                    setLoading(false);
                }
            }
        }

        fetchOrders();

        return () => {
            cancelled = true;
        };
    }, [userId]);

    const sortedOrders = useMemo(() => {
        return [...orders].sort(
            (a, b) =>
                Number(b.orderId ?? b.id ?? 0) -
                Number(a.orderId ?? a.id ?? 0)
        );
    }, [orders]);

    if (loading) {
        return (
            <div className="flex min-h-[50vh] items-center justify-center">
                <div className="h-10 w-10 animate-spin rounded-full border-4 border-indigo-200 border-t-indigo-600" />
            </div>
        );
    }

    return (
        <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6">

            <div className="mb-8">
                <h1 className="text-3xl font-bold text-slate-900">
                    My Orders
                </h1>
                <p className="mt-2 text-slate-500">
                    Track and manage your purchases.
                </p>
            </div>

            {error ? (
                <div className="rounded-xl border border-red-200 bg-red-50 p-5">
                    <p className="font-semibold text-red-700">
                        Unable to load orders
                    </p>

                    <p className="mt-2 text-sm text-red-600">
                        {error}
                    </p>

                    <button
                        onClick={() => window.location.reload()}
                        className="mt-4 rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white hover:bg-red-700"
                    >
                        Try Again
                    </button>
                </div>
            ) : sortedOrders.length === 0 ? (
                <div className="rounded-2xl border border-slate-200 bg-white px-6 py-16 text-center">
                    <h2 className="text-xl font-semibold text-slate-900">
                        No orders yet
                    </h2>

                    <p className="mt-2 text-slate-500">
                        Your purchases will appear here.
                    </p>

                    <Link
                        to="/"
                        className="mt-6 inline-block rounded-lg bg-indigo-600 px-6 py-3 font-semibold text-white hover:bg-indigo-700"
                    >
                        Start Shopping
                    </Link>
                </div>
            ) : (
                <div className="space-y-4">
                    {sortedOrders.map((order) => {
                        const orderId = order.orderId ?? order.id;

                        return (
                            <Link
                                key={orderId}
                                to={`/orders/${orderId}`}
                                className="block rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition hover:border-indigo-300 hover:shadow-md"
                            >
                                <div className="flex flex-wrap items-start justify-between gap-4">

                                    <div>
                                        <h2 className="font-semibold text-slate-900">
                                            Order #{orderId}
                                        </h2>

                                        <p className="mt-1 text-sm text-slate-500">
                                            {formatOrderDate(order.orderDate)}
                                        </p>
                                    </div>

                                    <div className="flex flex-wrap gap-2">
                                        <StatusBadge
                                            status={order.orderStatus}
                                        />

                                        <StatusBadge
                                            status={order.paymentStatus}
                                        />
                                    </div>
                                </div>

                                <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4">
                                    <span className="text-sm text-slate-500">
                                        {order.items?.length ?? 0} items
                                    </span>

                                    <span className="text-lg font-bold text-slate-900">
                                        {formatMoney(order.totalAmount)}
                                    </span>
                                </div>

                                <p className="mt-3 text-right text-sm font-medium text-indigo-600">
                                    View Order Details →
                                </p>
                            </Link>
                        );
                    })}
                </div>
            )}
        </div>
    );
}
