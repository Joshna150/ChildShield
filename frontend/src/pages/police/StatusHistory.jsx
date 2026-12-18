import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Clock } from "lucide-react";
import DashboardLayout from "../../layouts/DashboardLayout";
import { getAllPoliceReports } from "../../services/PoliceService";
import { getChildStatusHistory } from "../../services/childService";
import StatusBadge from "../../components/common/StatusBadge";
import {
    EmptyState,
    ErrorAlert,
    LoadingState,
} from "../../components/common/StateFeedback";
import { formatDateTime } from "../../utils/formatters";

function StatusHistory() {
    const [reports, setReports] = useState([]);
    const [selectedId, setSelectedId] = useState("");
    const [history, setHistory] = useState([]);
    const [loadingReports, setLoadingReports] = useState(true);
    const [loadingHistory, setLoadingHistory] = useState(false);
    const [error, setError] = useState("");

    const loadReports = useCallback(async () => {
        try {
            setError("");
            const data = await getAllPoliceReports({ page: 1, limit: 50 });
            const list = data.reports || [];
            setReports(list);
            if (list.length > 0) {
                setSelectedId(String(list[0].id));
            }
        } catch (err) {
            setError(
                err.response?.data?.message || "Failed to load reports list."
            );
        } finally {
            setLoadingReports(false);
        }
    }, []);

    useEffect(() => {
        loadReports();
    }, [loadReports]);

    useEffect(() => {
        if (!selectedId) {
            setHistory([]);
            return;
        }

        let mounted = true;
        setLoadingHistory(true);
        getChildStatusHistory(selectedId)
            .then((data) => {
                if (mounted) setHistory(data.history || []);
            })
            .catch((err) => {
                if (mounted) {
                    setError(
                        err.response?.data?.message ||
                            "Failed to load status history."
                    );
                }
            })
            .finally(() => {
                if (mounted) setLoadingHistory(false);
            });

        return () => {
            mounted = false;
        };
    }, [selectedId]);

    const selectedReport = reports.find((r) => String(r.id) === selectedId);

    return (
        <DashboardLayout
            title="Case Status History"
            subtitle="Inspect the chronological audit log of status changes per report"
        >
            <div className="space-y-5">
                <ErrorAlert message={error} onRetry={loadReports} />

                {loadingReports ? (
                    <LoadingState message="Loading cases..." />
                ) : reports.length === 0 ? (
                    <EmptyState
                        title="No cases available"
                        description="Once missing-child reports are submitted, their status timelines can be inspected here."
                    />
                ) : (
                    <>
                        <div className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-4 sm:flex-row sm:items-center sm:justify-between">
                            <div className="flex-1">
                                <label
                                    htmlFor="report-select"
                                    className="mb-1 block text-xs font-semibold uppercase tracking-wider text-slate-500"
                                >
                                    Select Missing-Child Case
                                </label>
                                <select
                                    id="report-select"
                                    value={selectedId}
                                    onChange={(e) => setSelectedId(e.target.value)}
                                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-teal-600 focus:outline-none"
                                >
                                    {reports.map((r) => (
                                        <option key={r.id} value={r.id}>
                                            #{r.id} — {r.child_name} ({r.status})
                                        </option>
                                    ))}
                                </select>
                            </div>

                            {selectedReport && (
                                <Link
                                    to={`/police/reports/${selectedReport.id}`}
                                    className="shrink-0 rounded-lg bg-slate-900 px-4 py-2.5 text-xs font-semibold text-white hover:bg-slate-800"
                                >
                                    Open Case Details
                                </Link>
                            )}
                        </div>

                        <div className="rounded-xl border border-slate-200 bg-white p-6">
                            <div className="mb-4 flex items-center gap-2">
                                <Clock className="h-4 w-4 text-teal-600" />
                                <h2 className="text-base font-bold text-slate-900">
                                    Audit Timeline{" "}
                                    {selectedReport ? `— ${selectedReport.child_name}` : ""}
                                </h2>
                            </div>

                            {loadingHistory ? (
                                <LoadingState message="Loading timeline..." />
                            ) : history.length === 0 ? (
                                <EmptyState
                                    title="No status transitions logged"
                                    description="Status changes performed by police or admins will appear here."
                                />
                            ) : (
                                <ol className="space-y-5 border-l-2 border-slate-200 pl-5">
                                    {history.map((item) => (
                                        <li key={item.id} className="relative">
                                            <span className="absolute -left-[27px] top-1.5 h-3 w-3 rounded-full bg-teal-600" />
                                            <div className="flex flex-wrap items-center gap-2">
                                                <StatusBadge status={item.new_status} />
                                                {item.old_status && (
                                                    <span className="text-xs text-slate-500">
                                                        transitioned from{" "}
                                                        <strong>{item.old_status}</strong>
                                                    </span>
                                                )}
                                            </div>
                                            {item.notes && (
                                                <p className="mt-1.5 text-sm text-slate-700">
                                                    {item.notes}
                                                </p>
                                            )}
                                            <p className="mt-1 text-xs text-slate-400">
                                                Updated by{" "}
                                                {item.changed_by_name || "System"}{" "}
                                                {item.changed_by_role
                                                    ? `(${item.changed_by_role})`
                                                    : ""}{" "}
                                                • {formatDateTime(item.changed_at)}
                                            </p>
                                        </li>
                                    ))}
                                </ol>
                            )}
                        </div>
                    </>
                )}
            </div>
        </DashboardLayout>
    );
}

export default StatusHistory;
