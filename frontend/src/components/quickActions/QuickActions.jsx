import { Link } from "react-router-dom";
import { AlertTriangle, Bell, Eye, Shield } from "lucide-react";
import useAuth from "../../hooks/useAuth";
import { getDashboardPath } from "../../utils/formatters";

function QuickActions() {
    const { user } = useAuth();

    const actions = [
        {
            title: "Report Missing Child",
            description:
                "File a structured missing-child report with photograph and last-seen location.",
            link: user?.role === "parent" ? "/report-child" : "/register",
            cta: user?.role === "parent" ? "Submit report" : "Register & report",
            icon: AlertTriangle,
            accent: "bg-red-50 text-red-600",
        },
        {
            title: "Track Report Status",
            description:
                "Monitor verification status, police updates, and complete status history.",
            link: user ? getDashboardPath(user.role) : "/login",
            cta: "Open dashboard",
            icon: Shield,
            accent: "bg-teal-50 text-teal-700",
        },
        {
            title: "Submit Sighting Info",
            description:
                "Share verified sighting location and time details on an active case.",
            link: user
                ? user.role === "parent"
                    ? "/parent/reports"
                    : "/police/reports"
                : "/login",
            cta: "View cases",
            icon: Eye,
            accent: "bg-slate-100 text-slate-800",
        },
        {
            title: "Alert Notifications",
            description:
                "Receive real-time updates whenever authorities review or update a case.",
            link: user ? "/notifications" : "/login",
            cta: "View alerts",
            icon: Bell,
            accent: "bg-teal-50 text-teal-700",
        },
    ];

    return (
        <section className="bg-slate-50 px-4 py-14 sm:px-6 lg:px-8">
            <div className="mx-auto max-w-7xl">
                <div className="mb-8 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
                    <div>
                        <p className="text-xs font-semibold uppercase tracking-wider text-teal-700">
                            Quick Access
                        </p>
                        <h2 className="mt-1 text-2xl font-bold text-slate-900">
                            Essential Safety Actions
                        </h2>
                    </div>
                    <p className="max-w-md text-sm text-slate-600">
                        Access reporting, case verification, and alert notifications based
                        on your authorized role.
                    </p>
                </div>

                <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
                    {actions.map((action) => {
                        const Icon = action.icon;
                        return (
                            <Link
                                key={action.title}
                                to={action.link}
                                className="group flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-5 transition hover:border-teal-300 hover:shadow-md"
                            >
                                <div>
                                    <div
                                        className={`inline-flex h-10 w-10 items-center justify-center rounded-lg ${action.accent}`}
                                    >
                                        <Icon className="h-5 w-5" />
                                    </div>
                                    <h3 className="mt-4 text-base font-semibold text-slate-900">
                                        {action.title}
                                    </h3>
                                    <p className="mt-1.5 text-sm leading-6 text-slate-600">
                                        {action.description}
                                    </p>
                                </div>
                                <span className="mt-4 text-xs font-semibold text-teal-700 group-hover:underline">
                                    {action.cta} →
                                </span>
                            </Link>
                        );
                    })}
                </div>
            </div>
        </section>
    );
}

export default QuickActions;