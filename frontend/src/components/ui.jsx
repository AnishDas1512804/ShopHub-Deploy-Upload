
import { useEffect, useState } from 'react';
import { titleCase } from '../utils/format';

export function Spinner({ className = 'h-6 w-6' }) {
    return (
        <svg
            className={`animate-spin text-brand-600 ${className}`}
            viewBox="0 0 24 24"
            fill="none"
            aria-label="Loading"
        >
            <circle
                cx="12"
                cy="12"
                r="10"
                stroke="currentColor"
                strokeWidth="4"
                className="opacity-25"
            />
            <path
                d="M4 12a8 8 0 018-8"
                stroke="currentColor"
                strokeWidth="4"
                strokeLinecap="round"
            />
        </svg>
    );
}

export function PageLoader() {
    return (
        <div className="flex justify-center py-24">
            <Spinner className="h-8 w-8" />
        </div>
    );
}

export function ErrorBox({ message, onRetry }) {
    return (
        <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            <p>{message}</p>

            {onRetry && (
                <button
                    onClick={onRetry}
                    className="mt-2 font-medium underline"
                >
                    Try again
                </button>
            )}
        </div>
    );
}

export function EmptyState({ title, text, action }) {
    return (
        <div className="card flex flex-col items-center px-6 py-16 text-center">
            <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-brand-50 text-brand-600">
                <svg
                    className="h-7 w-7"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.7"
                    viewBox="0 0 24 24"
                >
                    <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4"
                    />
                </svg>
            </div>

            <h3 className="text-lg font-semibold text-slate-900">
                {title}
            </h3>

            {text && (
                <p className="mt-1 max-w-sm text-sm text-slate-500">
                    {text}
                </p>
            )}

            {action && <div className="mt-5">{action}</div>}
        </div>
    );
}

const badgeColors = {
    PENDING: 'bg-amber-100 text-amber-800',
    PROCESSING: 'bg-blue-100 text-blue-800',
    PACKED: 'bg-indigo-100 text-indigo-800',
    SHIPPED: 'bg-violet-100 text-violet-800',
    OUT_FOR_DELIVERY: 'bg-fuchsia-100 text-fuchsia-800',
    DELIVERED: 'bg-emerald-100 text-emerald-800',
    SUCCESS: 'bg-emerald-100 text-emerald-800',
    IN_STOCK: 'bg-emerald-100 text-emerald-800',
    LOW_STOCK: 'bg-amber-100 text-amber-800',
    OUT_OF_STOCK: 'bg-red-100 text-red-800',
    CANCELLED: 'bg-red-100 text-red-800',
    FAILED: 'bg-red-100 text-red-800',
    RETURNED: 'bg-orange-100 text-orange-800',
    REFUNDED: 'bg-orange-100 text-orange-800'
};

export function StatusBadge({ status }) {
    if (!status) return null;

    return (
        <span
            className={`inline-block whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-medium ${
                badgeColors[status] || 'bg-slate-100 text-slate-700'
            }`}
        >
      {titleCase(status)}
    </span>
    );
}

const gradients = [
    'from-indigo-400 to-purple-500',
    'from-sky-400 to-indigo-500',
    'from-emerald-400 to-teal-500',
    'from-amber-400 to-orange-500',
    'from-rose-400 to-pink-500'
];

export function ProductImage({ product, className = '' }) {
    const [failed, setFailed] = useState(false);

    useEffect(() => {
        setFailed(false);
    }, [product?.imageUrl]);

    if (product?.imageUrl && !failed) {
        return (
            <img
                src={product.imageUrl}
                alt={product.productName}
                loading="lazy"
                onError={() => setFailed(true)}
                className={`object-cover ${className}`}
            />
        );
    }

    const gradient =
        gradients[(product?.productId ?? 0) % gradients.length];

    return (
        <div
            className={`flex items-center justify-center bg-gradient-to-br ${gradient} text-4xl font-bold text-white/90 ${className}`}
        >
            {(product?.productName || '?')
                .charAt(0)
                .toUpperCase()}
        </div>
    );
}

export function Modal({
                          title,
                          onClose,
                          children,
                          wide = false
                      }) {
    useEffect(() => {
        const onKey = (e) => {
            if (e.key === 'Escape') onClose();
        };

        document.addEventListener('keydown', onKey);

        return () => {
            document.removeEventListener('keydown', onKey);
        };
    }, [onClose]);

    return (
        <div
            className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-slate-900/50 p-4 sm:items-center"
            onMouseDown={onClose}
        >
            <div
                role="dialog"
                aria-modal="true"
                className={`card w-full ${
                    wide ? 'max-w-2xl' : 'max-w-lg'
                } p-6`}
                onMouseDown={(e) => e.stopPropagation()}
            >
                <div className="mb-4 flex items-center justify-between">
                    <h2 className="text-lg font-semibold text-slate-900">
                        {title}
                    </h2>

                    <button
                        onClick={onClose}
                        className="rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
                        aria-label="Close"
                    >
                        <svg
                            className="h-5 w-5"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                            viewBox="0 0 24 24"
                        >
                            <path
                                strokeLinecap="round"
                                d="M6 6l12 12M18 6L6 18"
                            />
                        </svg>
                    </button>
                </div>

                {children}
            </div>
        </div>
    );
}

export function Field({ label, children, hint }) {
    return (
        <label className="block">
      <span className="mb-1 block text-sm font-medium text-slate-700">
        {label}
      </span>

            {children}

            {hint && (
                <span className="mt-1 block text-xs text-slate-500">
          {hint}
        </span>
            )}
        </label>
    );
}

export function PageHeader({ title, subtitle, actions }) {
    return (
        <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
            <div>
                <h1 className="text-2xl font-bold tracking-tight text-slate-900">
                    {title}
                </h1>

                {subtitle && (
                    <p className="mt-1 text-sm text-slate-500">
                        {subtitle}
                    </p>
                )}
            </div>

            {actions}
        </div>
    );
}

export function QuantityStepper({
                                    value,
                                    onChange,
                                    min = 1,
                                    max = 99,
                                    disabled
                                }) {
    return (
        <div className="inline-flex items-center rounded-lg border border-slate-300 bg-white">
            <button
                type="button"
                disabled={disabled || value <= min}
                onClick={() => onChange(value - 1)}
                className="px-3 py-1.5 text-slate-600 hover:bg-slate-50 disabled:opacity-40"
                aria-label="Decrease quantity"
            >
                −
            </button>

            <span className="w-8 select-none text-center text-sm font-medium">
        {value}
      </span>

            <button
                type="button"
                disabled={disabled || value >= max}
                onClick={() => onChange(value + 1)}
                className="px-3 py-1.5 text-slate-600 hover:bg-slate-50 disabled:opacity-40"
                aria-label="Increase quantity"
            >
                +
            </button>
        </div>
    );
}

