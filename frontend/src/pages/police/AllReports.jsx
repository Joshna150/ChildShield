import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ChevronLeft, ChevronRight, Search } from "lucide-react";
import DashboardLayout from "../../layouts/DashboardLayout";
import { getAllPoliceReports } from "../../services/PoliceService";
import StatusBadge from "../../components/common/StatusBadge";
import {
    EmptyState,
    ErrorAlert,
    LoadingState,
} from "../../components/common/StateFeedback";
import { formatDate } from "../../utils/formatters";

function AllReports() {
    const [filters, setFilters] = useState({
        name: "",
        location: "",
        status: "",
        verification_status: "",
        gender: "",
        page: 1,
        limit: 8,
    });

    const [reports, setReports] = useState([]);
    const [pagination, setPagination] = useState({
        page: 1,
        total: 0,
        total_pages: 1,
    });
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const fetchReports = useCallback(async () => {
        try {
            setLoading(true);
            setError("");
            const data = await getAllPoliceReports(filters);
            setReports(data.reports || []);
            setPagination(
                data.pagination || { page: 1, total: 0, total_pages: 1 }
            );
        } catch (err) {
            setError(
                err.response?.data?.message || "Failed to load missing-child reports."
            );
        } finally {
            setLoading(false);
        }
    }, [filters]);

    useEffect(() => {
        fetchReports();
    }, [fetchReports]);

    const handleFilterChange = (e) => {
        const { name, value } = e.target;
        setFilters((prev) => ({
            ...prev,
            [name]: value,
            page: 1,
        }));
    };

    const handleReset = () => {
        setFilters({
            name: "",
            location: "",
            status: "",
            verification_status: "",
            gender: "",
            page: 1,
            limit: 8,
        });
    };

    return (
        <DashboardLayout
            title="All Missing-Child Reports"
            subtitle="Search, filter, verify, and manage all active and resolved cases"
        >
            <div className="space-y-5">
                {/* Search & Filters */}
                <div className="rounded-xl border border-slate-200 bg-white p-4">
                    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-6">
                        <div className="relative lg:col-span-2">
                            <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                            <input
                                type="text"
                                name="name"
                                value={filters.name}
                                onChange={handleFilterChange}
                                placeholder="Search child name..."
                                className="w-full rounded-lg border border-slate-300 py-2 pl-9 pr-3 text-sm focus:border-teal-600 focus:outline-none"
                            />
                        </div>

                        <input
                            type="text"
                            name="location"
                            value={filters.location}
                            onChange={handleFilterChange}
                            placeholder="Filter location..."
                            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-teal-600 focus:outline-none"
                        />

                        <select
                            name="status"
                            value={filters.status}
                            onChange={handleFilterChange}
                            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-teal-600 focus:outline-none"
                            aria-label="Filter by case status"
                        >
                            <option value="">All Case Statuses</option>
                            <option value="missing">Missing</option>
                            <option value="under_investigation">Under Investigation</option>
                            <option value="found">Found</option>
                            <option value="closed">Closed</option>
                        </select>

                        <select
                            name="verification_status"
                            value={filters.verification_status}
                            onChange={handleFilterChange}
                            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-teal-600 focus:outline-none"
                            aria-label="Filter by verification status"
                        >
                            <option value="">All Verifications</option>
                            <option value="pending">Pending</option>
                            <option value="verified">Verified</option>
                            <option value="rejected">Rejected</option>
                        </select>

                        <div className="flex gap-2">
                            <select
                                name="gender"
                                value={filters.gender}
                                onChange={handleFilterChange}
                                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-teal-600 focus:outline-none"
                                aria-label="Filter by gender"
                            >
                                <option value="">Any Gender</option>
                                <option value="Male">Male</option>
                                <option value="Female">Female</option>
                                <option value="Other">Other</option>
                            </select>

                            <button
                                type="button"
                                onClick={handleReset}
                                className="shrink-0 rounded-lg border border-slate-300 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                            >
                                Reset
                            </button>
                        </div>
                    </div>
                </div>

                <ErrorAlert message={error} onRetry={fetchReports} />

                {loading ? (
                    <LoadingState message="Loading missing-child reports..." />
                ) : reports.length === 0 ? (
                    <EmptyState
                        title="No matching reports found"
                        description="Adjust your search keywords or clear filters to view all cases."
                    />
                ) : (
                    <>
                        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
                            <div className="overflow-x-auto">
                                <table className="w-full text-left text-sm">
                                    <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase tracking-wider text-slate-500">
                                        <tr>
                                            <th className="px-4 py-3">Case / Child</th>
                                            <th className="px-4 py-3">Reporter</th>
                                            <th className="px-4 py-3">Last Seen</th>
                                            <th className="px-4 py-3">Status</th>
                                            <th className="px-4 py-3">Verification</th>
                                            <th className="px-4 py-3">Sightings</th>
                                            <th className="px-4 py-3 text-right">Action</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-slate-100">
                                        {reports.map((report) => (
                                            <tr key={report.id} className="hover:bg-slate-50/70">
                                                <td className="px-4 py-3.5">
                                                    <div className="flex items-center gap-3">
                                                        {report.photo_url ? (
                                                            <img
                                                                src={report.photo_url}
                                                                alt={report.child_name}
                                                                className="h-11 w-11 shrink-0 rounded-lg border border-slate-200 object-cover"
                                                            />
                                                        ) : (
                                                            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-[10px] text-slate-400">
                                                                N/A
                                                            </div>
                                                        )}
                                                        <div>
                                                            <p className="font-bold text-slate-900">
                                                                {report.child_name}
                                                            </p>
                                                            <p className="text-xs text-slate-500">
                                                                #{report.id} • {report.age} yrs •{" "}
                                                                {report.gender || "N/A"}
                                                            </p>
                                                        </div>
                                                    </div>
                                                </td>
                                                <td className="px-4 py-3.5 text-xs text-slate-600">
                                                    {report.reporter_name || "Parent Account"}
                                                </td>
                                                <td className="px-4 py-3.5 text-xs text-slate-600">
                                                    <p className="font-medium text-slate-800">
                                                        {report.last_seen_location}
                                                    </p>
                                                    <p>{formatDate(report.last_seen_date)}</p>
                                                </td>
                                                <td className="px-4 py-3.5">
                                                    <StatusBadge status={report.status} />
                                                </td>
                                                <td className="px-4 py-3.5">
                                                    <StatusBadge
                                                        status={report.verification_status}
                                                    />
                                                </td>
                                                <td className="px-4 py-3.5 text-xs font-semibold text-slate-700">
                                                    {report.sightings_count ?? 0}
                                                </td>
                                                <td className="px-4 py-3.5 text-right">
                                                    <Link
                                                        to={`/police/reports/${report.id}`}
                                                        className="inline-block rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white hover:bg-slate-800"
                                                    >
                                                        Manage Case
                                                    </Link>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>

                        {/* Pagination */}
                        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3 text-xs text-slate-600">
                            <span>
                                Showing page <strong>{pagination.page}</strong> of{" "}
                                <strong>{Math.max(pagination.total_pages, 1)}</strong> (
                                {pagination.total} total reports)
                            </span>

                            <div className="flex items-center gap-2">
                                <button
                                    type="button"
                                    disabled={pagination.page <= 1}
                                    onClick={() =>
                                        setFilters((prev) => ({
                                            ...prev,
                                            page: prev.page - 1,
                                        }))
                                    }
                                    className="inline-flex items-center gap-1 rounded-lg border border-slate-300 px-3 py-1.5 font-semibold text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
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
                                        setFilters((prev) => ({
                                            ...prev,
                                            page: prev.page + 1,
                                        }))
                                    }
                                    className="inline-flex items-center gap-1 rounded-lg border border-slate-300 px-3 py-1.5 font-semibold text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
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

export default AllReports;
