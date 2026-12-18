import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Activity } from "lucide-react";
import DashboardLayout from "../../layouts/DashboardLayout";
import { getAdminActivity } from "../../services/adminService";
import StatusBadge from "../../components/common/StatusBadge";
import {
    EmptyState,
    ErrorAlert,
    LoadingState,
} from "../../components/common/StateFeedback";
import { formatDateTime } from "../../utils/formatters";

function AdminActivity() {
    const [activity, setActivity] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const loadActivity = useCallback(async () => {
        try {
            setLoading(true);
            setError("");
            const data = await getAdminActivity(40);
            setActivity(data.activity || []);
        } catch (err) {
            setError(
                err.response?.data?.message || "Failed to load activity log."
            );
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        loadActivity();
    }, [loadActivity]);

    return (
        <DashboardLayout
            title="Platform Activity Monitor"
            subtitle="Chronological audit log of account registrations and case status updates"
        >
            <div className="space-y-5">
                <ErrorAlert message={error} onRetry={loadActivity} />

                {loading ? (
                    <LoadingState message="Loading activity log..." />
                ) : activity.length === 0 ? (
                    <EmptyState
                        title="No system activity recorded"
                        description="Account registrations and case status changes will appear here."
                    />
                ) : (
                    <div className="rounded-xl border border-slate-200 bg-white p-6">
                        <div className="mb-4 flex items-center gap-2">
                            <Activity className="h-4 w-4 text-teal-600" />
                            <h2 className="text-base font-bold text-slate-900">
                                Recent Events ({activity.length})
                            </h2>
                        </div>

                        <div className="divide-y divide-slate-100">
                            {activity.map((ev, index) => (
                                <div
                                    key={`${ev.event_type}-${ev.event_id}-${index}`}
                                    className="flex flex-col justify-between gap-2 py-3.5 sm:flex-row sm:items-center"
                                >
                                    <div className="text-sm">
                                        {ev.event_type === "status_change" ? (
                                            <div>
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
                                                {ev.notes && (
                                                    <p className="mt-1 text-xs text-slate-500">
                                                        Note: {ev.notes}
                                                    </p>
                                                )}
                                            </div>
                                        ) : (
                                            <p className="text-slate-800">
                                                Account created:{" "}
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
                    </div>
                )}
            </div>
        </DashboardLayout>
    );
}

export default AdminActivity;
