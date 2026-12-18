import { Link } from "react-router-dom";
import useAuth from "../../hooks/useAuth";
import { getDashboardPath } from "../../utils/formatters";

function CTA() {
    const { user } = useAuth();
    const target = user
        ? user.role === "parent"
            ? "/report-child"
            : getDashboardPath(user.role)
        : "/report-child";

    return (
        <section className="bg-slate-50 px-4 py-14 sm:px-6 lg:px-8">
            <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-6 rounded-2xl bg-slate-900 px-6 py-10 text-white sm:px-10 lg:flex-row lg:items-center">
                <div>
                    <h2 className="text-2xl font-bold sm:text-3xl">
                        Every Second Matters
                    </h2>
                    <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-300">
                        Report Faster. Search Smarter. Reunite Sooner. Submit an official
                        report so law enforcement can begin verification immediately.
                    </p>
                </div>

                <Link
                    to={target}
                    className="shrink-0 rounded-xl bg-red-600 px-6 py-3.5 text-sm font-semibold text-white transition hover:bg-red-700"
                >
                    {user && user.role !== "parent"
                        ? "Open Portal"
                        : "Report Missing Child"}
                </Link>
            </div>
        </section>
    );
}

export default CTA;