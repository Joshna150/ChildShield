import { Link } from "react-router-dom";
import { ShieldAlert } from "lucide-react";
import useAuth from "../hooks/useAuth";
import { getDashboardPath } from "../utils/formatters";

function Unauthorized() {
    const { user } = useAuth();

    return (
        <div className="flex min-h-screen items-center justify-center bg-slate-50 px-4">
            <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm">
                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-red-50 text-red-600">
                    <ShieldAlert className="h-6 w-6" />
                </div>
                <h1 className="mt-4 text-2xl font-bold text-slate-900">
                    403 — Access Restricted
                </h1>
                <p className="mt-2 text-sm text-slate-600">
                    Your account role does not have permission to view this page.
                </p>
                <div className="mt-6 flex justify-center gap-3">
                    <Link
                        to={user ? getDashboardPath(user.role) : "/"}
                        className="rounded-xl bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white hover:bg-slate-800"
                    >
                        {user ? "Back to Dashboard" : "Back to Home"}
                    </Link>
                </div>
            </div>
        </div>
    );
}

export default Unauthorized;
