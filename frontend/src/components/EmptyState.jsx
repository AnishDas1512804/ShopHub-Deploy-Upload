export default function EmptyState({
    title='Nothing here yet',
    description = 'There is no data to display right now.',
    actionLabel,
    actionTo = '/',
    onAction,
    icon = '📦',

}){
    return(
        <div className="flex min-h-64 flex-col items-center justify-center px-4 py-12 text-center">
            <div
                className="mb-5 flex h-20 w-20 items-center justify-center rounded-full bg-indigo-50 text-4xl"
            aria-hidden={"true"}>
                {icon}
            </div>

            <h2 className="text-xl font-bold tracking-tight text-slate-900">
                {title}
            </h2>

            <p className="mt-2 max-w-md text-sm leading-6 text-slate-500">
                {description}
            </p>

            {actionLabel && (
                onAction ? (
                    <button
                        type="button"
                        onClick={onAction}
                        className="btn-primary mt-6"
                    >
                        {actionLabel}
                    </button>
                ):(
                    <Link to={actionTo} className="btn-primary mt-6">
                        {actionLabel}
                    </Link>
                )
            )}
        </div>
    );
}