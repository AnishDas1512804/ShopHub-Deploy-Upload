import {useEffect} from "react";

const styles = {
    success: {
        icon: '✓',
        container: 'border-green-200 bg-green-50 text-green-800',
        iconColor: 'text-green-600',
    },
    error: {
        icon: '!',
        container: 'border-red-200 bg-red-50 text-red-800',
        iconColor: 'text-red-600',
    },
    info: {
        icon: 'i',
        container: 'border-blue-200 bg-blue-50 text-blue-800',
        iconColor: 'text-blue-600',
    },
};

export default function Toast({
    id,
    type = 'info',
    message,
    onClose,
    duration = 4000,
}){
    const style = style[type] ?? styles.info;

    useEffect(() => {
        if(!duration) return undefined;

        const timer = setTimeout(() => {
            onClose?.(id);
        }, duration);

        return () => clearTimeout(timer);
    },[id, duration, onClose]);

    return(
        <div
            role={type === 'error' ? 'alert' : 'status'}
            className={`flex w-full max-w-sm items-start gap-3 rounded-xl border p-4 shadow-lg ${style.container}`}>
            <span
                className = {`flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-white font-bold ${style.iconColor}`}
            aria-hidden={"true"}
            >
                {style.icon}
            </span>
            <p className="flex-1 break-words pt-0.5 text-sm font-medium">
                {message}
            </p>

            <button type="button"
            onClick={() => onClose?.(id)}
            aria-label="Dismiss notification"
            className={"rounded px-1 text-lg leading-5 opacity-60 transition hover:opacity-100"}
            >
                ×
            </button>
        </div>
    );
}