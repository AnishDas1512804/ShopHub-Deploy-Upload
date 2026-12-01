
import { createContext, useCallback, useContext, useState } from "react";

const ToastContext = createContext(null);

export function ToastProvider({ children }) {
    const [toasts, setToasts] = useState([]);

    const removeToast = useCallback((id) => {
        setToasts((current) => current.filter((toast) => toast.id !== id));
    }, []);

    const showToast = useCallback(
        (message, type = "info") => {
            const id = Date.now() + Math.random();

            const toast = {
                id,
                message,
                type,
            };

            setToasts((current) => [...current, toast]);

            setTimeout(() => {
                removeToast(id);
            }, 3500);
        },
        [removeToast]
    );

    const success = useCallback(
        (message) => showToast(message, "success"),
        [showToast]
    );

    const error = useCallback(
        (message) => showToast(message, "error"),
        [showToast]
    );

    const info = useCallback(
        (message) => showToast(message, "info"),
        [showToast]
    );

    return (
        <ToastContext.Provider value={{ success, error, info }}>
            {children}

            <div className="fixed right-4 top-4 z-[100] flex w-full max-w-sm flex-col gap-3">
                {toasts.map((toast) => (
                    <div
                        key={toast.id}
                        className={`rounded-xl border px-4 py-3 text-sm font-medium shadow-lg ${
                            toast.type === "success"
                                ? "border-green-200 bg-green-50 text-green-800"
                                : toast.type === "error"
                                    ? "border-red-200 bg-red-50 text-red-800"
                                    : "border-blue-200 bg-blue-50 text-blue-800"
                        }`}
                    >
                        {toast.message}
                    </div>
                ))}
            </div>
        </ToastContext.Provider>
    );
}

export function useToast() {
    const context = useContext(ToastContext);

    if (!context) {
        throw new Error("useToast must be used inside ToastProvider");
    }

    return context;
}
