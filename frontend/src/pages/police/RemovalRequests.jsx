
import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
    ArrowLeft,
    CheckCircle,
    XCircle,
    Clock,
    FileText,
} from "lucide-react";

import DashboardLayout from "../../layouts/DashboardLayout";

import {
    getPendingRemovalRequests,
    reviewRemovalRequest,
} from "../../services/childService";

import StatusBadge from "../../components/common/StatusBadge";

import {
    EmptyState,
    ErrorAlert,
    LoadingState,
    SuccessAlert,
} from "../../components/common/StateFeedback";

import { formatDateTime } from "../../utils/formatters";


function RemovalRequests() {
    const [requests, setRequests] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    const [reviewingId, setReviewingId] = useState(null);
    const [reviewNotes, setReviewNotes] = useState({});
    const [actionError, setActionError] = useState("");

    const loadRequests = useCallback(async () => {
        try {
            setError("");

            const response = await getPendingRemovalRequests();

            setRequests(response.requests || []);
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Failed to load removal requests."
            );
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        loadRequests();
    }, [loadRequests]);

    const handleReview = async (requestId, status) => {
        setActionError("");
        setSuccess("");

        const notes = (reviewNotes[requestId] || "").trim();

        if (status === "rejected" && notes.length < 5) {
            setActionError(
                "Please provide at least 5 characters explaining the rejection."
            );
            return;
        }

        try {
            setReviewingId(requestId);

            await reviewRemovalRequest(
                requestId,
                status,
                notes
            );

            setRequests((previous) =>
                previous.filter((request) => request.id !== requestId)
            );

            setSuccess(
                `Removal request #${requestId} has been ${status}.`
            );

            setReviewNotes((previous) => ({
                ...previous,
                [requestId]: "",
            }));
        } catch (err) {
            setActionError(
                err.response?.data?.message ||
                "Failed to review removal request."
            );
        } finally {
            setReviewingId(null);
        }
    };

    return (
        <DashboardLayout
            title="Removal Requests"
            subtitle="Review parent requests to remove missing child reports"
        >
            <div className="space-y-6">

                <Link
                    to="/police/dashboard"
                    className="inline-flex items-center gap-2 text-sm font-medium text-slate-600 hover:text-slate-900"
                >
                    <ArrowLeft className="h-4 w-4" />
                    Back to Dashboard
                </Link>

                <div className="rounded-xl border border-slate-200 bg-white p-5">
                    <div className="flex items-center gap-3">
                        <div className="rounded-lg bg-amber-100 p-3">
                            <Clock className="h-6 w-6 text-amber-700" />
                        </div>

                        <div>
                            <p className="text-sm text-slate-500">
                                Pending Removal Requests
                            </p>

                            <p className="text-2xl font-bold text-slate-900">
                                {requests.length}
                            </p>
                        </div>
                    </div>
                </div>

                <ErrorAlert
                    message={error}
                    onRetry={loadRequests}
                />

                <ErrorAlert message={actionError} />
                <SuccessAlert message={success} />

                {loading && (
                    <LoadingState message="Loading removal requests..." />
                )}

                {!loading && !error && requests.length === 0 && (
                    <EmptyState
                        title="No pending removal requests"
                        description="New parent removal requests will appear here."
                    />
                )}

                {!loading && requests.length > 0 && (
                    <div className="space-y-5">
                        {requests.map((request) => (
                            <div
                                key={request.id}
                                className="rounded-xl border border-slate-200 bg-white p-6"
                            >
                                <div className="flex flex-wrap items-start justify-between gap-3">
                                    <div>
                                        <h3 className="text-lg font-bold text-slate-900">
                                            {request.child_name || "Unknown Child"}
                                        </h3>

                                        <p className="mt-1 text-xs text-slate-500">
                                            Request #{request.id} · Report #{request.report_id}
                                        </p>
                                    </div>

                                    <StatusBadge status={request.status} />
                                </div>

                                <div className="mt-5 grid gap-4 sm:grid-cols-2">
                                    <div>
                                        <p className="text-xs text-slate-500">
                                            Child Age
                                        </p>
                                        <p className="mt-1 text-sm font-semibold text-slate-800">
                                            {request.age ?? "Not available"}
                                        </p>
                                    </div>

                                    <div>
                                        <p className="text-xs text-slate-500">
                                            Requested On
                                        </p>
                                        <p className="mt-1 text-sm font-semibold text-slate-800">
                                            {formatDateTime(request.created_at)}
                                        </p>
                                    </div>

                                    <div className="sm:col-span-2">
                                        <p className="flex items-center gap-2 text-xs text-slate-500">
                                            <FileText className="h-4 w-4" />
                                            Last Seen Location
                                        </p>

                                        <p className="mt-1 text-sm font-semibold text-slate-800">
                                            {request.last_seen_location || "Not available"}
                                        </p>
                                    </div>
                                </div>

                                <div className="mt-5 rounded-lg bg-slate-50 p-4">
                                    <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                                        Parent's Reason
                                    </p>

                                    <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-slate-700">
                                        {request.reason}
                                    </p>
                                </div>

                                <div className="mt-5">
                                    <label
                                        htmlFor={`notes-${request.id}`}
                                        className="mb-2 block text-xs font-semibold text-slate-700"
                                    >
                                        Review Notes
                                        <span className="font-normal text-slate-500">
                                            {" "} (required for rejection)
                                        </span>
                                    </label>

                                    <textarea
                                        id={`notes-${request.id}`}
                                        rows="3"
                                        value={reviewNotes[request.id] || ""}
                                        onChange={(e) =>
                                            setReviewNotes((previous) => ({
                                                ...previous,
                                                [request.id]: e.target.value,
                                            }))
                                        }
                                        placeholder="Enter your review comments..."
                                        maxLength={1000}
                                        className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-teal-600 focus:outline-none"
                                    />
                                </div>

                                <div className="mt-5 flex flex-wrap gap-3">
                                    <button
                                        type="button"
                                        disabled={reviewingId === request.id}
                                        onClick={() =>
                                            handleReview(request.id, "approved")
                                        }
                                        className="inline-flex items-center gap-2 rounded-lg bg-green-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-green-700 disabled:opacity-60"
                                    >
                                        <CheckCircle className="h-4 w-4" />
                                        {reviewingId === request.id
                                            ? "Processing..."
                                            : "Approve Request"}
                                    </button>

                                    <button
                                        type="button"
                                        disabled={reviewingId === request.id}
                                        onClick={() =>
                                            handleReview(request.id, "rejected")
                                        }
                                        className="inline-flex items-center gap-2 rounded-lg bg-red-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-red-700 disabled:opacity-60"
                                    >
                                        <XCircle className="h-4 w-4" />
                                        Reject Request
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </DashboardLayout>
    );
}

export default RemovalRequests;
