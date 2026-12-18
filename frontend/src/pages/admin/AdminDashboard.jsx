import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
    Activity,
    AlertTriangle,
    Eye,
    FileText,
    Shield,
    UserCheck,
    Users,
} from "lucide-react";
import DashboardLayout from "../../layouts/DashboardLayout";
import {
    getAdminActivity,
    getAdminDashboard,
} from "../../services/adminService";
import StatusBadge from "../../components/common/StatusBadge";
import {
    EmptyState,
    ErrorAlert,
    LoadingState,
} from "../../components/common/StateFeedback";
import { formatDateTime } from "../../utils/formatters";

function AdminDashboard() {
    const [stats, setStats] = useState(null);
    const [activity, setActivity] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const loadAdminData = useCallback(async () => {
        try {
            setError("");
            const [dashRes, actRes] = await Promise.all([
                getAdminDashboard(),
                getAdminActivity(8),
            ]);
            setStats(dashRes.stats);
            setActivity(actRes.activity || []);
        } catch (err) {
            setError(
                err.response?.data?.message || "Failed to load admin overview."
            );
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        loadAdminData();
    }, [loadAdminData]);

    const cards = [
        {
            label: "Total Accounts",
            value: stats?.users?.total_users ?? 0,
            sub: `${stats?.users?.active_users ?? 0} active / ${stats?.users?.inactive_users ?? 0} inactive`,
            icon: Users,
            tone: "bg-slate-100 text-slate-900",
        },
        {
            label: "Police Accounts",
            value: stats?.users?.total_police ?? 0,
            sub: `${stats?.users?.total_parents ?? 0} parents • ${stats?.users?.total_admins ?? 0} admins`,
            icon: Shield,
            tone: "bg-teal-50 text-teal-700",
        },
        {
            label: "Total Child Reports",
            value: stats?.reports?.total_reports ?? 0,
            sub: `${stats?.reports?.missing_cases ?? 0} missing • ${stats?.reports?.found_cases ?? 0} found`,
            icon: FileText,
            tone: "bg-slate-100 text-slate-800",
        },
        {
            label: "Pending Verification",
            value: stats?.reports?.pending_verification ?? 0,
            sub: `${stats?.reports?.verified_reports ?? 0} verified reports`,
            icon: AlertTriangle,
            tone: "bg-amber-50 text-amber-800",
        },
        {
            label: "Total Sightings",
            value: stats?.sightings?.total_sightings ?? 0,
            sub: `${stats?.sightings?.pending_sightings ?? 0} pending review`,
            icon: Eye,
            tone: "bg-teal-50 text-teal-700",
        },
        {
            label: "Active Accounts",
            value: stats?.users?.active_users ?? 0,
            sub: "Enabled platform access",
            icon: UserCheck,
            tone: "bg-emerald-50 text-emerald-700",
        },
    ];

    return (
        <DashboardLayout
            title="System Administration"
            subtitle="Monitor users, law-enforcement accounts, reports, and platform activity"
            actions={
                <Link
                    to="/admin/users"
                    className="rounded-lg bg-slate-900 px-3.5 py-2 text-xs font-semibold text-white hover:bg-slate-800"
                >
                    Manage Users
                </Link>
            }
        >
            <div className="space-y-6">
                <ErrorAlert message={error} onRetry={loadAdminData} />

                {loading ? (
                    <LoadingState message="Loading system statistics..." />
                ) : (
                    <>
                        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                            {cards.map((card) => {
                                const Icon = card.icon;
                                return (
                                    <div
                                        key={card.label}
                                        className="rounded-xl border border-slate-200 bg-white p-5"
                                    >
                                        <div className="flex items-center justify-between">
                                            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                                                {card.label}
                                            </span>
                                            <div className={`rounded-lg p-2 ${card.tone}`}>
                                                <Icon className="h-4 w-4" />
                                            </div>
                                        </div>
                                        <p className="mt-3 text-2xl font-bold text-slate-900">
                                            {card.value}
                                        </p>
                                        <p className="mt-1 text-xs text-slate-500">{card.sub}</p>
                                    </div>
                                );
                            })}
                        </div>

                        <div className="rounded-xl border border-slate-200 bg-white p-6">
                            <div className="mb-4 flex items-center justify-between">
                                <div className="flex items-center gap-2">
                                    <Activity className="h-4 w-4 text-teal-600" />
                                    <h2 className="text-base font-bold text-slate-900">
                                        Recent System Activity
                                    </h2>
                                </div>
                                <Link
                                    to="/admin/activity"
                                    className="text-xs font-semibold text-teal-700 hover:underline"
                                >
                                    View Full Log →
                                </Link>
                            </div>

                            {activity.length === 0 ? (
                                <EmptyState
                                    title="No activity recorded yet"
                                    description="User registrations and case status updates will appear here."
                                />
                            ) : (
                                <div className="divide-y divide-slate-100">
                                    {activity.map((ev, index) => (
                                        <div
                                            key={`${ev.event_type}-${ev.event_id}-${index}`}
                                            className="flex flex-col justify-between gap-2 py-3 sm:flex-row sm:items-center"
                                        >
                                            <div className="text-sm">
                                                {ev.event_type === "status_change" ? (
                                                    <p className="text-slate-800">
                                                        <strong>{ev.actor_name || "Officer"}</strong>{" "}
                                                        updated{" "}
                                                        <Link
                                                            to={`/police/reports/${ev.child_report_id}`}
                                                            className="font-semibold text-teal-700 hover:underline"
                                                        >
                                                            {ev.child_name}
                                                        </Link>{" "}
                                                        to <StatusBadge status={ev.new_status} />
                                                    </p>
                                                ) : (
                                                    <p className="text-slate-800">
                                                        New account registered:{" "}
                                                        <strong>{ev.actor_name}</strong> ({ev.email}){" "}
                                                        <StatusBadge status={ev.actor_role} />
                                                    </p>
                                                )}
                                            </div>
                                            <span className="shrink-0 text-xs text-slate-400">
                                                {formatDateTime(ev.occurred_at)}
                                            </span>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    </>
                )}
            </div>
        </DashboardLayout>
    );
}

export default AdminDashboard;
