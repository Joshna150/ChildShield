import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { CheckCircle2, XCircle } from "lucide-react";
import DashboardLayout from "../../layouts/DashboardLayout";
import {
    getAllSightings,
    reviewSighting,
} from "../../services/sightingService";
import StatusBadge from "../../components/common/StatusBadge";
import {
    EmptyState,
    ErrorAlert,
    LoadingState,
    SuccessAlert,
} from "../../components/common/StateFeedback";
import { formatDateTime } from "../../utils/formatters";

function SightingsReview() {
    const [statusFilter, setStatusFilter] = useState("pending");
    const [sightings, setSightings] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [message, setMessage] = useState("");
    const [reviewNotes, setReviewNotes] = useState({});
    const [busyId, setBusyId] = useState(null);

    const loadSightings = useCallback(async () => {
        try {
            setLoading(true);
            setError("");
            const data = await getAllSightings({
                status: statusFilter || undefined,
                limit: 30,
            });
            setSightings(data.sightings || []);
        } catch (err) {
            setError(
                err.response?.data?.message || "Failed to load sightings queue."
            );
        } finally {
            setLoading(false);
        }
    }, [statusFilter]);

    useEffect(() => {
        loadSightings();
    }, [loadSightings]);

    const handleReview = async (id, decision) => {
        try {
            setBusyId(id);
            setError("");
            setMessage("");
            await reviewSighting(id, decision, reviewNotes[id] || "");
            setMessage(`Sighting #${id} marked as ${decision}.`);
            loadSightings();
        } catch (err) {
            setError(
                err.response?.data?.message || "Failed to update sighting status."
            );
        } finally {
            setBusyId(null);
        }
    };

    return (
        <DashboardLayout
            title="Sightings Review Queue"
            subtitle="Evaluate incoming sighting leads across all missing-child cases"
        >
            <div className="space-y-5">
                <div className="inline-flex rounded-xl border border-slate-200 bg-white p-1">
                    {[
                        { value: "pending", label: "Pending Review" },
                        { value: "verified", label: "Verified" },
                        { value: "dismissed", label: "Dismissed" },
                        { value: "", label: "All Sightings" },
                    ].map((tab) => (
                        <button
                            key={tab.label}
                            type="button"
                            onClick={() => setStatusFilter(tab.value)}
                            className={`rounded-lg px-3.5 py-1.5 text-xs font-semibold ${
                                statusFilter === tab.value
                                    ? "bg-slate-900 text-white"
                                    : "text-slate-600 hover:text-slate-900"
                            }`}
                        >
                            {tab.label}
                        </button>
                    ))}
                </div>

                <ErrorAlert message={error} onRetry={loadSightings} />
                <SuccessAlert message={message} />

                {loading ? (
                    <LoadingState message="Loading sightings..." />
                ) : sightings.length === 0 ? (
                    <EmptyState
                        title="No sightings in this view"
                        description="Switch filter tabs above to inspect verified or dismissed sighting reports."
                    />
                ) : (
                    <div className="space-y-4">
                        {sightings.map((s) => (
                            <div
                                key={s.id}
                                className="rounded-xl border border-slate-200 bg-white p-5"
                            >
                                <div className="flex flex-wrap items-start justify-between gap-3">
                                    <div>
                                        <div className="flex flex-wrap items-center gap-2">
                                            <h2 className="text-base font-bold text-slate-900">
                                                Case #{s.child_report_id}: {s.child_name}
                                            </h2>
                                            <StatusBadge status={s.status} />
                                        </div>
                                        <p className="mt-1 text-sm font-medium text-slate-700">
                                            Location: {s.sighting_location}
                                        </p>
                                        <p className="mt-0.5 text-xs text-slate-500">
                                            Observed {formatDateTime(s.sighting_date)} • Submitted
                                            by {s.reporter_name || "User"}
                                            {s.contact_info ? ` • Contact: ${s.contact_info}` : ""}
                                        </p>
                                    </div>

                                    <Link
                                        to={`/police/reports/${s.child_report_id}`}
                                        className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                                    >
                                        Open Case
                                    </Link>
                                </div>

                                {s.description && (
                                    <p className="mt-3 text-sm text-slate-600">
                                        {s.description}
                                    </p>
                                )}

                                <div className="mt-4 flex flex-col gap-2 border-t border-slate-100 pt-3 sm:flex-row sm:items-center">
                                    <input
                                        type="text"
                                        value={reviewNotes[s.id] ?? s.review_notes ?? ""}
                                        onChange={(e) =>
                                            setReviewNotes((prev) => ({
                                                ...prev,
                                                [s.id]: e.target.value,
                                            }))
                                        }
                                        placeholder="Enter review notes..."
                                        className="flex-1 rounded-lg border border-slate-300 px-3 py-1.5 text-xs focus:border-teal-600 focus:outline-none"
                                    />
                                    <div className="flex gap-2">
                                        <button
                                            type="button"
                                            disabled={busyId === s.id}
                                            onClick={() => handleReview(s.id, "verified")}
                                            className="inline-flex items-center gap-1 rounded-lg bg-teal-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-teal-700 disabled:opacity-60"
                                        >
                                            <CheckCircle2 className="h-3.5 w-3.5" />
                                            Verify
                                        </button>
                                        <button
                                            type="button"
                                            disabled={busyId === s.id}
                                            onClick={() => handleReview(s.id, "dismissed")}
                                            className="inline-flex items-center gap-1 rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-60"
                                        >
                                            <XCircle className="h-3.5 w-3.5" />
                                            Dismiss
                                        </button>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </DashboardLayout>
    );
}

export default SightingsReview;
