import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ChevronLeft, ChevronRight, Search } from "lucide-react";
import DashboardLayout from "../../layouts/DashboardLayout";
import { getAdminReports } from "../../services/adminService";
import StatusBadge from "../../components/common/StatusBadge";
import {
    EmptyState,
    ErrorAlert,
    LoadingState,
} from "../../components/common/StateFeedback";
import { formatDate } from "../../utils/formatters";

function AdminReports() {
    const [filters, setFilters] = useState({
        name: "",
        status: "",
        verification_status: "",
        page: 1,
        limit: 10,
    });
    const [reports, setReports] = useState([]);
    const [pagination, setPagination] = useState({
        page: 1,
        total: 0,
        total_pages: 1,
    });
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const loadReports = useCallback(async () => {
        try {
            setLoading(true);
            setError("");
            const data = await getAdminReports(filters);
            setReports(data.reports || []);
            setPagination(
                data.pagination || { page: 1, total: 0, total_pages: 1 }
            );
        } catch (err) {
            setError(
                err.response?.data?.message || "Failed to load reports."
            );
        } finally {
            setLoading(false);
        }
    }, [filters]);

    useEffect(() => {
        loadReports();
    }, [loadReports]);

    return (
        <DashboardLayout
            title="Report Monitoring"
            subtitle="Oversee missing-child reports, verification status, and police response"
        >
            <div className="space-y-5">
                <div className="grid gap-3 rounded-xl border border-slate-200 bg-white p-4 sm:grid-cols-3">
                    <div className="relative">
                        <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                        <input
                            type="text"
                            value={filters.name}
                            onChange={(e) =>
                                setFilters((p) => ({ ...p, name: e.target.value, page: 1 }))
                            }
                            placeholder="Search child name..."
                            className="w-full rounded-lg border border-slate-300 py-2 pl-9 pr-3 text-sm focus:border-teal-600 focus:outline-none"
                        />
                    </div>

                    <select
                        value={filters.status}
                        onChange={(e) =>
                            setFilters((p) => ({ ...p, status: e.target.value, page: 1 }))
                        }
                        className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-teal-600 focus:outline-none"
                    >
                        <option value="">All Statuses</option>
                        <option value="missing">Missing</option>
                        <option value="under_investigation">Under Investigation</option>
                        <option value="found">Found</option>
                        <option value="closed">Closed</option>
                    </select>

                    <select
                        value={filters.verification_status}
                        onChange={(e) =>
                            setFilters((p) => ({
                                ...p,
                                verification_status: e.target.value,
                                page: 1,
                            }))
                        }
                        className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-teal-600 focus:outline-none"
                    >
                        <option value="">All Verification States</option>
                        <option value="pending">Pending</option>
                        <option value="verified">Verified</option>
                        <option value="rejected">Rejected</option>
                    </select>
                </div>

                <ErrorAlert message={error} onRetry={loadReports} />

                {loading ? (
                    <LoadingState message="Loading reports..." />
                ) : reports.length === 0 ? (
                    <EmptyState
                        title="No matching reports"
                        description="Adjust filters to view missing-child reports."
                    />
                ) : (
                    <>
                        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
                            <div className="overflow-x-auto">
                                <table className="w-full text-left text-sm">
                                    <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase tracking-wider text-slate-500">
                                        <tr>
                                            <th className="px-4 py-3">Case</th>
                                            <th className="px-4 py-3">Parent / Reporter</th>
                                            <th className="px-4 py-3">Last Seen</th>
                                            <th className="px-4 py-3">Case Status</th>
                                            <th className="px-4 py-3">Verification</th>
                                            <th className="px-4 py-3 text-right">Details</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-slate-100">
                                        {reports.map((r) => (
                                            <tr key={r.id}>
                                                <td className="px-4 py-3.5">
                                                    <p className="font-semibold text-slate-900">
                                                        #{r.id} — {r.child_name}
                                                    </p>
                                                    <p className="text-xs text-slate-500">
                                                        Age {r.age} • {r.gender || "N/A"}
                                                    </p>
                                                </td>
                                                <td className="px-4 py-3.5 text-xs text-slate-600">
                                                    {r.reporter_name || "Parent"}
                                                </td>
                                                <td className="px-4 py-3.5 text-xs text-slate-600">
                                                    <p className="font-medium text-slate-800">
                                                        {r.last_seen_location}
                                                    </p>
                                                    <p>{formatDate(r.last_seen_date)}</p>
                                                </td>
                                                <td className="px-4 py-3.5">
                                                    <StatusBadge status={r.status} />
                                                </td>
                                                <td className="px-4 py-3.5">
                                                    <StatusBadge status={r.verification_status} />
                                                </td>
                                                <td className="px-4 py-3.5 text-right">
                                                    <Link
                                                        to={`/police/reports/${r.id}`}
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
                        </div>

                        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3 text-xs text-slate-600">
                            <span>
                                Page <strong>{pagination.page}</strong> of{" "}
                                <strong>{Math.max(pagination.total_pages, 1)}</strong> (
                                {pagination.total} reports)
                            </span>
                            <div className="flex items-center gap-2">
                                <button
                                    type="button"
                                    disabled={pagination.page <= 1}
                                    onClick={() =>
                                        setFilters((p) => ({ ...p, page: p.page - 1 }))
                                    }
                                    className="inline-flex items-center gap-1 rounded-lg border border-slate-300 px-3 py-1.5 font-semibold disabled:opacity-50"
                                >
                                    <ChevronLeft className="h-3.5 w-3.5" />
                                    Previous
                                </button>
                                <button
                                    type="button"
                                    disabled={
                                        pagination.page >= Math.max(pagination.total_pages, 1)
                                    }
                                    onClick={() =>
                                        setFilters((p) => ({ ...p, page: p.page + 1 }))
                                    }
                                    className="inline-flex items-center gap-1 rounded-lg border border-slate-300 px-3 py-1.5 font-semibold disabled:opacity-50"
                                >
                                    Next
                                    <ChevronRight className="h-3.5 w-3.5" />
                                </button>
                            </div>
                        </div>
                    </>
                )}
            </div>
        </DashboardLayout>
    );
}

export default AdminReports;
