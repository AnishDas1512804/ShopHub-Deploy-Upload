export default function loading({
    message = 'Loading...',
    fullScreen = false,
    size = 'md',
}) {
    const sizes = {
        sm: 'h-5 w-5 border-2',
        md: 'h-8 w-8 border-[3px]',
        lg: 'h-12 w-12 border-4',
    };

    const spinnerSize = sizes[size] ?? sizes.md;

    return(
        <div
        className = {`flex flex-col items-center justify-center gap-3 ${
            fullScreen ? 'min-h-screen' : 'min-h-40 py-8'
        }`}
        role="status"
        aria-live="polite"
        >
            <div
            className={`${spinnerSize} animate-spin rounded-full border-slate-200 border-t-indigo-600`}
            aria-hidden="true"
            />

            {message && (
                <p className="text-sm font-medium text-slate-500">
                    {message}
                </p>
            )}

            <span className="sr-only">Loading</span>
        </div>
    );
}