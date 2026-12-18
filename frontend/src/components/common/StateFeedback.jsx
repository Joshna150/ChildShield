import { AlertCircle, CheckCircle2, Inbox, Loader2 } from "lucide-react";

export function LoadingState({ message = "Loading data..." }) {
    return (
        <div className="flex flex-col items-center justify-center rounded-xl border border-slate-200 bg-white py-12 text-center">
            <Loader2 className="h-7 w-7 animate-spin text-teal-600" />
            <p className="mt-3 text-sm font-medium text-slate-600">{message}</p>
        </div>
    );
}

export function ErrorAlert({ message, onRetry }) {
    if (!message) return null;
    return (
        <div
            role="alert"
            className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
        >
            <div className="flex items-center gap-2.5">
                <AlertCircle className="h-4 w-4 shrink-0 text-red-600" />
                <span>{message}</span>
            </div>
            {onRetry && (
                <button
                    type="button"
                    onClick={onRetry}
                    className="rounded-lg border border-red-300 bg-white px-3 py-1 text-xs font-semibold text-red-700 hover:bg-red-100"
                >
                    Retry
                </button>
            )}
        </div>
    );
}

export function SuccessAlert({ message }) {
    if (!message) return null;
    return (
        <div
            role="status"
            className="flex items-center gap-2.5 rounded-xl border border-teal-200 bg-teal-50 px-4 py-3 text-sm text-teal-900"
        >
            <CheckCircle2 className="h-4 w-4 shrink-0 text-teal-600" />
            <span>{message}</span>
        </div>
    );
}

export function EmptyState({ title, description, action }) {
    return (
        <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-300 bg-white px-6 py-12 text-center">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-slate-100 text-slate-500">
                <Inbox className="h-6 w-6" />
            </div>
            <h3 className="mt-4 text-base font-semibold text-slate-900">
                {title}
            </h3>
            {description && (
                <p className="mt-1.5 max-w-md text-sm text-slate-600">
                    {description}
                </p>
            )}
            {action && <div className="mt-5">{action}</div>}
        </div>
    );
}
