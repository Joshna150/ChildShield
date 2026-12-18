import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
    AlertTriangle,
    ArrowRight,
    CheckCircle2,
    FilePlus2,
    FileText,
    Search,
} from "lucide-react";
import DashboardLayout from "../../layouts/DashboardLayout";
import useAuth from "../../hooks/useAuth";
import useSocket from "../../hooks/useSocket";
import { getMyReports } from "../../services/childService";
import StatusBadge from "../../components/common/StatusBadge";
import {
    EmptyState,
    ErrorAlert,
    LoadingState,
} from "../../components/common/StateFeedback";
import { formatDate } from "../../utils/formatters";

function ParentDashboard() {
    const { user } = useAuth();
    const [reports, setReports] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const loadReports = useCallback(async () => {
        try {
            setError("");
            const data = await getMyReports();
            setReports(data.reports || []);
        } catch (err) {
            setError(
                err.response?.data?.message || "Unable to load your reports."
            );
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        let active = true;
        getMyReports()
            .then((data) => {
                if (active) setReports(data.reports || []);
            })
            .catch((err) => {
                if (active) {
                    setError(
                        err.response?.data?.message || "Unable to load your reports."
                    );
                }
            })
            .finally(() => {
                if (active) setLoading(false);
            });
        return () => {
            active = false;
        };
    }, []);

    useSocket({
        onReportUpdated: (updated) => {
            setReports((prev) =>
                prev.map((r) => (r.id === updated.id ? { ...r, ...updated } : r))
            );
        },
    });

    const missingCount = reports.filter((r) => r.status === "missing").length;
    const investigationCount = reports.filter(
        (r) => r.status === "under_investigation"
    ).length;
    const foundCount = reports.filter((r) => r.status === "found").length;

    const metrics = [
        {
            label: "Total Reports",
            value: reports.length,
            icon: FileText,
            tone: "text-slate-900 bg-slate-100",
        },
        {
            label: "Active Missing",
            value: missingCount,
            icon: AlertTriangle,
            tone: "text-red-700 bg-red-50",
        },
        {
            label: "Under Investigation",
            value: investigationCount,
            icon: Search,
            tone: "text-amber-700 bg-amber-50",
        },
        {
            label: "Found / Reunited",
            value: foundCount,
            icon: CheckCircle2,
            tone: "text-emerald-700 bg-emerald-50",
        },
    ];

    return (
        <DashboardLayout
            title="Parent Dashboard"
            subtitle={`Welcome back, ${user?.full_name || "Parent"}`}
            actions={
                <Link
                    to="/report-child"
                    className="inline-flex items-center gap-1.5 rounded-lg bg-red-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-red-700"
                >
                    <FilePlus2 className="h-4 w-4" />
                    Report Missing Child
                </Link>
            }
        >
            <div className="space-y-6">
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                    {metrics.map((m) => {
                        const Icon = m.icon;
                        return (
                            <div
                                key={m.label}
                                className="rounded-xl border border-slate-200 bg-white p-5"
                            >
                                <div className="flex items-center justify-between">
                                    <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                                        {m.label}
                                    </span>
                                    <div className={`rounded-lg p-2 ${m.tone}`}>
                                        <Icon className="h-4 w-4" />
                                    </div>
                                </div>
                                <p className="mt-3 text-2xl font-bold text-slate-900">
                                    {loading ? "—" : m.value}
                                </p>
                            </div>
                        );
                    })}
                </div>

                <div className="rounded-xl border border-slate-200 bg-white p-6">
                    <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
                        <div>
                            <h2 className="text-base font-bold text-slate-900">
                                Recent Missing-Child Reports
                            </h2>
                            <p className="text-xs text-slate-500">
                                Track verification status, police updates, and sightings
                            </p>
                        </div>
                        <Link
                            to="/parent/reports"
                            className="inline-flex items-center gap-1 text-xs font-semibold text-teal-700 hover:underline"
                        >
                            View all reports
                            <ArrowRight className="h-3.5 w-3.5" />
                        </Link>
                    </div>

                    <ErrorAlert message={error} onRetry={loadReports} />

                    {loading && <LoadingState message="Loading your reports..." />}

                    {!loading && !error && reports.length === 0 && (
                        <EmptyState
                            title="No missing-child reports submitted"
                            description="When you submit a report, it will appear here with real-time verification and investigation updates."
                            action={
                                <Link
                                    to="/report-child"
                                    className="inline-flex items-center gap-2 rounded-xl bg-red-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-red-700"
                                >
                                    <FilePlus2 className="h-4 w-4" />
                                    Submit First Report
                                </Link>
                            }
                        />
                    )}

                    {!loading && !error && reports.length > 0 && (
                        <div className="divide-y divide-slate-100">
                            {reports.slice(0, 5).map((report) => (
                                <div
                                    key={report.id}
                                    className="flex flex-col justify-between gap-4 py-4 first:pt-0 last:pb-0 sm:flex-row sm:items-center"
                                >
                                    <div className="flex items-center gap-4">
                                        {report.photo_url ? (
                                            <img
                                                src={report.photo_url}
                                                alt={report.child_name}
                                                className="h-14 w-14 shrink-0 rounded-xl border border-slate-200 object-cover"
                                            />
                                        ) : (
                                            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-xs font-semibold text-slate-400">
                                                No Photo
                                            </div>
                                        )}

                                        <div>
                                            <div className="flex flex-wrap items-center gap-2">
                                                <h3 className="text-sm font-bold text-slate-900">
                                                    {report.child_name}
                                                </h3>
                                                <StatusBadge status={report.status} />
                                                <StatusBadge
                                                    status={report.verification_status}
                                                />
                                            </div>
                                            <p className="mt-1 text-xs text-slate-600">
                                                Age {report.age} • Last seen:{" "}
                                                {report.last_seen_location} on{" "}
                                                {formatDate(report.last_seen_date)}
                                            </p>
                                            <p className="mt-0.5 text-xs text-slate-400">
                                                Sightings reported:{" "}
                                                {report.sightings_count ?? 0}
                                            </p>
                                        </div>
                                    </div>

                                    <Link
                                        to={`/parent/reports/${report.id}`}
                                        className="shrink-0 rounded-lg border border-slate-300 px-3.5 py-2 text-center text-xs font-semibold text-slate-700 hover:bg-slate-50"
                                    >
                                        Open Case Details
                                    </Link>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </DashboardLayout>
    );
}

export default ParentDashboard;
