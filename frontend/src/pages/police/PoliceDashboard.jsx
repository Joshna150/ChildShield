import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
    AlertTriangle,
    ArrowRight,
    CheckCircle2,
    Clock,
    Eye,
    FileText,
    ShieldAlert,
    Trash2,
} from "lucide-react";
import DashboardLayout from "../../layouts/DashboardLayout";
import useAuth from "../../hooks/useAuth";
import useSocket from "../../hooks/useSocket";
import {
    getAllPoliceReports,
    getPoliceDashboard,
} from "../../services/PoliceService";
import StatusBadge from "../../components/common/StatusBadge";
import {
    EmptyState,
    ErrorAlert,
    LoadingState,
} from "../../components/common/StateFeedback";
import { formatDate } from "../../utils/formatters";

function PoliceDashboard() {
    const { user } = useAuth();
    const [dashboard, setDashboard] = useState(null);
    const [recentReports, setRecentReports] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const loadDashboard = useCallback(async () => {
        try {
            setError("");
            const [dashRes, reportsRes] = await Promise.all([
                getPoliceDashboard(),
                getAllPoliceReports({ page: 1, limit: 5 }),
            ]);
            setDashboard(dashRes.dashboard);
            setRecentReports(reportsRes.reports || []);
        } catch (err) {
            setError(
                err.response?.data?.message || "Unable to load police dashboard."
            );
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        loadDashboard();
    }, [loadDashboard]);

    useSocket({
        onReportCreated: loadDashboard,
        onReportUpdated: loadDashboard,
        onSightingCreated: loadDashboard,
    });

    const stats = [
        {
            title: "Total Reports",
            value: dashboard?.total_reports ?? 0,
            icon: FileText,
            tone: "bg-slate-100 text-slate-800",
        },
        {
            title: "Active Missing",
            value: dashboard?.missing_cases ?? 0,
            icon: AlertTriangle,
            tone: "bg-red-50 text-red-700",
        },
        {
            title: "Pending Verification",
            value: dashboard?.pending_verification ?? 0,
            icon: ShieldAlert,
            tone: "bg-amber-50 text-amber-800",
        },
        {
            title: "Pending Sightings",
            value: dashboard?.pending_sightings ?? 0,
            icon: Eye,
            tone: "bg-teal-50 text-teal-700",
        },
        {
            title: "Found Cases",
            value: dashboard?.found_cases ?? 0,
            icon: CheckCircle2,
            tone: "bg-emerald-50 text-emerald-700",
        },
        {
            title: "Last 7 Days",
            value: dashboard?.recent_reports ?? 0,
            icon: Clock,
            tone: "bg-slate-100 text-slate-700",
        },
    ];

    return (
        <DashboardLayout
            title="Police Operations Dashboard"
            subtitle={`Officer ${user?.full_name || ""} — Active case coordination`}
            actions={
                <Link
                    to="/police/reports"
                    className="rounded-lg bg-slate-900 px-3.5 py-2 text-xs font-semibold text-white hover:bg-slate-800"
                >
                    Manage All Reports
                </Link>
            }
        >
            <div className="space-y-6">
                <ErrorAlert message={error} onRetry={loadDashboard} />

                {loading ? (
                    <LoadingState message="Loading operations overview..." />
                ) : (
                    <>
                        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                            {stats.map((stat) => {
                                const Icon = stat.icon;
                                return (
                                    <div
                                        key={stat.title}
                                        className="rounded-xl border border-slate-200 bg-white p-5"
                                    >
                                        <div className="flex items-center justify-between">
                                            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                                                {stat.title}
                                            </span>
                                            <div className={`rounded-lg p-2 ${stat.tone}`}>
                                                <Icon className="h-4 w-4" />
                                            </div>
                                        </div>
                                        <p className="mt-3 text-2xl font-bold text-slate-900">
                                            {stat.value}
                                        </p>
                                    </div>
                                );
                            })}
                        </div>


                        {/* Removal Requests Quick Link */}
                        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                            <Link
                                to="/police/removal-requests"
                                className="flex items-center gap-4 rounded-xl border border-slate-200 bg-white p-5 transition hover:border-teal-400 hover:shadow-md"
                            >
                                <div className="rounded-lg bg-amber-100 p-3">
                                    <Trash2 className="h-6 w-6 text-amber-700" />
                                </div>

                                <div>
                                    <h3 className="font-semibold text-slate-900">
                                        Removal Requests
                                    </h3>
                                    <p className="mt-1 text-sm text-slate-500">
                                        Review parent requests to remove reports.
                                    </p>
                                </div>
                            </Link>
                        </div>


                        <div className="rounded-xl border border-slate-200 bg-white p-6">
                            <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
                                <div>
                                    <h2 className="text-base font-bold text-slate-900">
                                        Latest Incoming Reports
                                    </h2>
                                    <p className="text-xs text-slate-500">
                                        Review verification status and respond to active cases
                                    </p>
                                </div>
                                <Link
                                    to="/police/reports"
                                    className="inline-flex items-center gap-1 text-xs font-semibold text-teal-700 hover:underline"
                                >
                                    View full case queue
                                    <ArrowRight className="h-3.5 w-3.5" />
                                </Link>
                            </div>

                            {recentReports.length === 0 ? (
                                <EmptyState
                                    title="No reports recorded yet"
                                    description="Submitted missing-child reports will appear here automatically."
                                />
                            ) : (
                                <div className="overflow-x-auto">
                                    <table className="w-full text-left text-sm">
                                        <thead>
                                            <tr className="border-b border-slate-200 text-xs uppercase tracking-wider text-slate-500">
                                                <th className="pb-3 pr-4">Child</th>
                                                <th className="pb-3 pr-4">Last Seen</th>
                                                <th className="pb-3 pr-4">Status</th>
                                                <th className="pb-3 pr-4">Verification</th>
                                                <th className="pb-3 pr-4">Sightings</th>
                                                <th className="pb-3 text-right">Action</th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-slate-100">
                                            {recentReports.map((report) => (
                                                <tr key={report.id}>
                                                    <td className="py-3.5 pr-4">
                                                        <div className="flex items-center gap-3">
                                                            {report.photo_url ? (
                                                                <img
                                                                    src={report.photo_url}
                                                                    alt={report.child_name}
                                                                    className="h-10 w-10 rounded-lg border border-slate-200 object-cover"
                                                                />
                                                            ) : (
                                                                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-slate-100 text-[10px] text-slate-400">
                                                                    N/A
                                                                </div>
                                                            )}
                                                            <div>
                                                                <p className="font-semibold text-slate-900">
                                                                    {report.child_name}
                                                                </p>
                                                                <p className="text-xs text-slate-500">
                                                                    Age {report.age} •{" "}
                                                                    {report.gender || "N/A"}
                                                                </p>
                                                            </div>
                                                        </div>
                                                    </td>
                                                    <td className="py-3.5 pr-4 text-xs text-slate-600">
                                                        <p className="font-medium text-slate-800">
                                                            {report.last_seen_location}
                                                        </p>
                                                        <p>{formatDate(report.last_seen_date)}</p>
                                                    </td>
                                                    <td className="py-3.5 pr-4">
                                                        <StatusBadge status={report.status} />
                                                    </td>
                                                    <td className="py-3.5 pr-4">
                                                        <StatusBadge
                                                            status={report.verification_status}
                                                        />
                                                    </td>
                                                    <td className="py-3.5 pr-4 text-xs font-semibold text-slate-700">
                                                        {report.sightings_count ?? 0}
                                                    </td>
                                                    <td className="py-3.5 text-right">
                                                        <Link
                                                            to={`/police/reports/${report.id}`}
                                                            className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                                                        >
                                                            Inspect
                                                        </Link>
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            )}
                        </div>
                    </>
                )}
            </div>
        </DashboardLayout>
    );
}

export default PoliceDashboard;
