import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { FilePlus2, Search } from "lucide-react";
import DashboardLayout from "../../layouts/DashboardLayout";
import { getMyReports } from "../../services/childService";
import StatusBadge from "../../components/common/StatusBadge";
import {
    EmptyState,
    ErrorAlert,
    LoadingState,
} from "../../components/common/StateFeedback";
import { formatDate } from "../../utils/formatters";

function MyReports() {
    const [reports, setReports] = useState([]);
    const [search, setSearch] = useState("");
    const [statusFilter, setStatusFilter] = useState("all");
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const loadReports = useCallback(async () => {
        try {
            setError("");
            const data = await getMyReports();
            setReports(data.reports || []);
        } catch (err) {
            setError(
                err.response?.data?.message || "Failed to load your reports."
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
                        err.response?.data?.message || "Failed to load your reports."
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

    const filteredReports = reports.filter((report) => {
        const matchesStatus =
            statusFilter === "all" || report.status === statusFilter;
        const term = search.trim().toLowerCase();
        const matchesSearch =
            !term ||
            report.child_name?.toLowerCase().includes(term) ||
            report.last_seen_location?.toLowerCase().includes(term);
        return matchesStatus && matchesSearch;
    });

    return (
        <DashboardLayout
            title="My Submitted Reports"
            subtitle="Monitor case progress, verification, and sightings for your reports"
            actions={
                <Link
                    to="/report-child"
                    className="inline-flex items-center gap-1.5 rounded-lg bg-red-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-red-700"
                >
                    <FilePlus2 className="h-4 w-4" />
                    New Report
                </Link>
            }
        >
            <div className="space-y-5">
                <div className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-4 sm:flex-row sm:items-center sm:justify-between">
                    <div className="relative flex-1">
                        <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                        <input
                            type="text"
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            placeholder="Search by child name or location..."
                            className="w-full rounded-lg border border-slate-300 py-2 pl-9 pr-3 text-sm focus:border-teal-600 focus:outline-none"
                        />
                    </div>

                    <select
                        value={statusFilter}
                        onChange={(e) => setStatusFilter(e.target.value)}
                        className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-teal-600 focus:outline-none"
                        aria-label="Filter by case status"
                    >
                        <option value="all">All Statuses</option>
                        <option value="missing">Missing</option>
                        <option value="under_investigation">Under Investigation</option>
                        <option value="found">Found</option>
                        <option value="closed">Closed</option>
                    </select>
                </div>

                <ErrorAlert message={error} onRetry={loadReports} />

                {loading && <LoadingState message="Loading your reports..." />}

                {!loading && !error && filteredReports.length === 0 && (
                    <EmptyState
                        title="No matching reports found"
                        description={
                            reports.length === 0
                                ? "You have not submitted any missing-child reports yet."
                                : "Try clearing your search or status filter."
                        }
                        action={
                            reports.length === 0 ? (
                                <Link
                                    to="/report-child"
                                    className="inline-flex items-center gap-2 rounded-xl bg-red-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-red-700"
                                >
                                    Submit Missing Child Report
                                </Link>
                            ) : null
                        }
                    />
                )}

                {!loading && !error && filteredReports.length > 0 && (
                    <div className="grid gap-5 md:grid-cols-2">
                        {filteredReports.map((report) => (
                            <article
                                key={report.id}
                                className="flex flex-col justify-between overflow-hidden rounded-xl border border-slate-200 bg-white"
                            >
                                <div className="flex gap-4 p-5">
                                    {report.photo_url ? (
                                        <img
                                            src={report.photo_url}
                                            alt={report.child_name}
                                            className="h-24 w-24 shrink-0 rounded-xl border border-slate-200 object-cover"
                                        />
                                    ) : (
                                        <div className="flex h-24 w-24 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-xs font-medium text-slate-400">
                                            No Photo
                                        </div>
                                    )}

                                    <div className="min-w-0 flex-1">
                                        <div className="flex flex-wrap items-center gap-2">
                                            <h2 className="truncate text-base font-bold text-slate-900">
                                                {report.child_name}
                                            </h2>
                                            <StatusBadge status={report.status} />
                                        </div>
                                        <div className="mt-1">
                                            <StatusBadge
                                                status={report.verification_status}
                                                label={`Verification: ${report.verification_status}`}
                                            />
                                        </div>
                                        <dl className="mt-3 space-y-1 text-xs text-slate-600">
                                            <div>
                                                <span className="font-semibold">Age / Gender:</span>{" "}
                                                {report.age} yrs • {report.gender || "N/A"}
                                            </div>
                                            <div>
                                                <span className="font-semibold">Last Seen:</span>{" "}
                                                {report.last_seen_location}
                                            </div>
                                            <div>
                                                <span className="font-semibold">Date:</span>{" "}
                                                {formatDate(report.last_seen_date)}
                                            </div>
                                        </dl>
                                    </div>
                                </div>

                                <div className="flex items-center justify-between border-t border-slate-100 bg-slate-50 px-5 py-3 text-xs">
                                    <span className="text-slate-500">
                                        Report #{report.id} • {report.sightings_count ?? 0}{" "}
                                        sighting(s)
                                    </span>
                                    <Link
                                        to={`/parent/reports/${report.id}`}
                                        className="font-semibold text-teal-700 hover:underline"
                                    >
                                        View Details &amp; Sightings →
                                    </Link>
                                </div>
                            </article>
                        ))}
                    </div>
                )}
            </div>
        </DashboardLayout>
    );
}

export default MyReports;
