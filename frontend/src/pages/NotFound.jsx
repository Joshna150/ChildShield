import { Link } from "react-router-dom";

function NotFound() {
    return (
        <div className="flex min-h-screen flex-col items-center justify-center bg-slate-50 px-4 text-center">
            <span className="rounded-full bg-slate-200 px-3 py-1 text-xs font-bold text-slate-700">
                404 Error
            </span>
            <h1 className="mt-4 text-3xl font-bold text-slate-900">
                Page Not Found
            </h1>
            <p className="mt-2 max-w-md text-sm text-slate-600">
                The page you requested does not exist or may have been moved.
            </p>
            <Link
                to="/"
                className="mt-6 rounded-xl bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white hover:bg-slate-800"
            >
                Back to Home
            </Link>
        </div>
    );
}

export default NotFound;
