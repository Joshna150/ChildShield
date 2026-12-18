import { useCallback, useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
    ArrowLeft,
    Calendar,
    CheckCircle2,
    Clock,
    Eye,
    MapPin,
    ShieldCheck,
    User,
    XCircle,
} from "lucide-react";
import DashboardLayout from "../../layouts/DashboardLayout";
import { getChildStatusHistory } from "../../services/childService";
import {
    getPoliceReport,
    updatePoliceStatus,
    verifyPoliceReport,
} from "../../services/PoliceService";
import {
    getReportSightings,
    reviewSighting,
} from "../../services/sightingService";
import StatusBadge from "../../components/common/StatusBadge";
import {
    EmptyState,
    ErrorAlert,
    LoadingState,
    SuccessAlert,
} from "../../components/common/StateFeedback";
import { formatDate, formatDateTime } from "../../utils/formatters";

function ReportDetails() {
    const { id } = useParams();
    const [report, setReport] = useState(null);
    const [history, setHistory] = useState([]);
    const [sightings, setSightings] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [actionMessage, setActionMessage] = useState("");
    const [actionError, setActionError] = useState("");

    const [statusValue, setStatusValue] = useState("missing");
    const [statusNotes, setStatusNotes] = useState("");
    const [updatingStatus, setUpdatingStatus] = useState(false);

    const [verifyNotes, setVerifyNotes] = useState("");
    const [verifying, setVerifying] = useState(false);

    const [reviewNotesMap, setReviewNotesMap] = useState({});
    const [reviewingId, setReviewingId] = useState(null);

    const loadCase = useCallback(async () => {
        try {
            setError("");
            const [repRes, histRes, sightRes] = await Promise.all([
                getPoliceReport(id),
                getChildStatusHistory(id),
                getReportSightings(id),
            ]);
            setReport(repRes.report);
            setStatusValue(repRes.report?.status || "missing");
            setVerifyNotes(repRes.report?.verification_notes || "");
            setHistory(histRes.history || []);
            setSightings(sightRes.sightings || []);
        } catch (err) {
            setError(
                err.response?.data?.message || "Failed to load report details."
            );
        } finally {
            setLoading(false);
        }
    }, [id]);

    useEffect(() => {
        loadCase();
    }, [loadCase]);

    const handleStatusUpdate = async (e) => {
        e.preventDefault();
        setActionError("");
        setActionMessage("");

        try {
            setUpdatingStatus(true);
            const res = await updatePoliceStatus(id, statusValue, statusNotes);
            setReport((prev) => ({ ...(prev || {}), ...res.report }));
            setStatusNotes("");
            setActionMessage("Case status updated and logged to history.");
            const histRes = await getChildStatusHistory(id);
            setHistory(histRes.history || []);
        } catch (err) {
            setActionError(
                err.response?.data?.message || "Failed to update case status."
            );
        } finally {
            setUpdatingStatus(false);
        }
    };

    const handleVerification = async (decision) => {
        setActionError("");
        setActionMessage("");

        try {
            setVerifying(true);
            const res = await verifyPoliceReport(id, decision, verifyNotes);
            setReport((prev) => ({ ...(prev || {}), ...res.report }));
            setActionMessage(`Report marked as ${decision}.`);
        } catch (err) {
            setActionError(
                err.response?.data?.message || "Failed to update verification status."
            );
        } finally {
            setVerifying(false);
        }
    };

    const handleReviewSighting = async (sightingId, decision) => {
        setActionError("");
        setActionMessage("");

        try {
            setReviewingId(sightingId);
            const note = reviewNotesMap[sightingId] || "";
            const res = await reviewSighting(sightingId, decision, note);
            setSightings((prev) =>
                prev.map((s) =>
                    s.id === sightingId ? { ...s, ...res.sighting } : s
                )
            );
            setActionMessage(`Sighting #${sightingId} marked as ${decision}.`);
        } catch (err) {
            setActionError(
                err.response?.data?.message || "Failed to review sighting."
            );
        } finally {
            setReviewingId(null);
        }
    };

    return (
        <DashboardLayout
            title={report ? `Case #${report.id}: ${report.child_name}` : "Case Details"}
            subtitle="Report verification, status management, sightings review, and audit history"
        >
            <div className="space-y-6">
                <Link
                    to="/police/reports"
                    className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-slate-900"
                >
                    <ArrowLeft className="h-4 w-4" />
                    Back to All Reports
                </Link>

                <ErrorAlert message={error} onRetry={loadCase} />
                <ErrorAlert message={actionError} />
                <SuccessAlert message={actionMessage} />

                {loading && <LoadingState message="Loading case record..." />}

                {!loading && !error && report && (
                    <div className="grid gap-6 lg:grid-cols-3">
                        <div className="space-y-6 lg:col-span-2">
                            {/* Child Information Card */}
                            <div className="rounded-xl border border-slate-200 bg-white p-6">
                                <div className="flex flex-col gap-6 sm:flex-row">
                                    {report.photo_url ? (
                                        <img
                                            src={report.photo_url}
                                            alt={report.child_name}
                                            className="h-56 w-full shrink-0 rounded-xl border border-slate-200 object-cover sm:w-48"
                                        />
                                    ) : (
                                        <div className="flex h-56 w-full shrink-0 items-center justify-center rounded-xl bg-slate-100 text-sm text-slate-400 sm:w-48">
                                            No Photograph
                                        </div>
                                    )}

                                    <div className="flex-1">
                                        <div className="flex flex-wrap items-center gap-2">
                                            <h2 className="text-xl font-bold text-slate-900">
                                                {report.child_name}
                                            </h2>
                                            <StatusBadge status={report.status} />
                                            <StatusBadge
                                                status={report.verification_status}
                                                label={`Verification: ${report.verification_status}`}
                                            />
                                        </div>

                                        <dl className="mt-4 grid gap-3 text-sm text-slate-700 sm:grid-cols-2">
                                            <div>
                                                <dt className="text-xs text-slate-500">Age / Gender</dt>
                                                <dd className="font-semibold">
                                                    {report.age} yrs • {report.gender || "N/A"}
                                                </dd>
                                            </div>
                                            <div>
                                                <dt className="flex items-center gap-1 text-xs text-slate-500">
                                                    <Calendar className="h-3.5 w-3.5" />
                                                    Last Seen Date
                                                </dt>
                                                <dd className="font-semibold">
                                                    {formatDate(report.last_seen_date)}
                                                </dd>
                                            </div>
                                            <div className="sm:col-span-2">
                                                <dt className="flex items-center gap-1 text-xs text-slate-500">
                                                    <MapPin className="h-3.5 w-3.5" />
                                                    Last Seen Location
                                                </dt>
                                                <dd className="font-semibold">
                                                    {report.last_seen_location}
                                                    {report.latitude && report.longitude
                                                        ? ` (${report.latitude}, ${report.longitude})`
                                                        : ""}
                                                </dd>
                                            </div>
                                            <div className="sm:col-span-2">
                                                <dt className="flex items-center gap-1 text-xs text-slate-500">
                                                    <User className="h-3.5 w-3.5" />
                                                    Reported By
                                                </dt>
                                                <dd className="text-xs font-medium text-slate-800">
                                                    {report.reporter_name || "Parent"}{" "}
                                                    {report.reporter_email
                                                        ? `• ${report.reporter_email}`
                                                        : ""}{" "}
                                                    {report.reporter_phone
                                                        ? `• ${report.reporter_phone}`
                                                        : ""}
                                                </dd>
                                            </div>
                                        </dl>

                                        {report.description && (
                                            <div className="mt-4 border-t border-slate-100 pt-3">
                                                <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                                                    Description
                                                </p>
                                                <p className="mt-1 text-sm leading-6 text-slate-700">
                                                    {report.description}
                                                </p>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </div>

                            {/* Sighting Review Section */}
                            <div className="rounded-xl border border-slate-200 bg-white p-6">
                                <h3 className="flex items-center gap-2 text-base font-bold text-slate-900">
                                    <Eye className="h-4 w-4 text-teal-600" />
                                    Sightings Review ({sightings.length})
                                </h3>

                                {sightings.length === 0 ? (
                                    <div className="mt-4">
                                        <EmptyState
                                            title="No sightings reported for this case"
                                            description="When sightings are submitted, they can be verified or dismissed here."
                                        />
                                    </div>
                                ) : (
                                    <div className="mt-4 space-y-4">
                                        {sightings.map((s) => (
                                            <div
                                                key={s.id}
                                                className="rounded-xl border border-slate-200 bg-slate-50 p-4"
                                            >
                                                <div className="flex flex-wrap items-center justify-between gap-2">
                                                    <div>
                                                        <p className="text-sm font-bold text-slate-900">
                                                            {s.sighting_location}
                                                        </p>
                                                        <p className="text-xs text-slate-500">
                                                            Observed: {formatDateTime(s.sighting_date)}{" "}
                                                            • Submitted by{" "}
                                                            {s.reporter_name || "User"}
                                                        </p>
                                                    </div>
                                                    <StatusBadge status={s.status} />
                                                </div>

                                                {s.description && (
                                                    <p className="mt-2 text-xs leading-5 text-slate-700">
                                                        {s.description}
                                                    </p>
                                                )}

                                                {s.contact_info && (
                                                    <p className="mt-1 text-xs text-slate-600">
                                                        Contact: {s.contact_info}
                                                    </p>
                                                )}

                                                <div className="mt-3 flex flex-col gap-2 border-t border-slate-200 pt-3 sm:flex-row sm:items-center">
                                                    <input
                                                        type="text"
                                                        value={
                                                            reviewNotesMap[s.id] ??
                                                            s.review_notes ??
                                                            ""
                                                        }
                                                        onChange={(e) =>
                                                            setReviewNotesMap((prev) => ({
                                                                ...prev,
                                                                [s.id]: e.target.value,
                                                            }))
                                                        }
                                                        placeholder="Officer review notes..."
                                                        className="flex-1 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs focus:border-teal-600 focus:outline-none"
                                                    />
                                                    <div className="flex gap-2">
                                                        <button
                                                            type="button"
                                                            disabled={reviewingId === s.id}
                                                            onClick={() =>
                                                                handleReviewSighting(
                                                                    s.id,
                                                                    "verified"
                                                                )
                                                            }
                                                            className="inline-flex items-center gap-1 rounded-lg bg-teal-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-teal-700 disabled:opacity-60"
                                                        >
                                                            <CheckCircle2 className="h-3.5 w-3.5" />
                                                            Verify
                                                        </button>
                                                        <button
                                                            type="button"
                                                            disabled={reviewingId === s.id}
                                                            onClick={() =>
                                                                handleReviewSighting(
                                                                    s.id,
                                                                    "dismissed"
                                                                )
                                                            }
                                                            className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100 disabled:opacity-60"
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
                        </div>

                        {/* Right Column: Verification, Status Update, History */}
                        <div className="space-y-6">
                            {/* Report Verification Panel */}
                            <div className="rounded-xl border border-slate-200 bg-white p-5">
                                <h3 className="flex items-center gap-2 text-sm font-bold text-slate-900">
                                    <ShieldCheck className="h-4 w-4 text-teal-600" />
                                    Report Verification
                                </h3>
                                <p className="mt-1 text-xs text-slate-500">
                                    Current:{" "}
                                    <strong className="uppercase">
                                        {report.verification_status}
                                    </strong>
                                    {report.verified_by_name
                                        ? ` by ${report.verified_by_name}`
                                        : ""}
                                </p>

                                <textarea
                                    rows="2"
                                    value={verifyNotes}
                                    onChange={(e) => setVerifyNotes(e.target.value)}
                                    placeholder="Verification remarks (optional)"
                                    className="mt-3 w-full rounded-lg border border-slate-300 px-3 py-2 text-xs focus:border-teal-600 focus:outline-none"
                                />

                                <div className="mt-3 grid grid-cols-2 gap-2">
                                    <button
                                        type="button"
                                        disabled={verifying}
                                        onClick={() => handleVerification("verified")}
                                        className="rounded-lg bg-teal-600 px-3 py-2 text-xs font-semibold text-white hover:bg-teal-700 disabled:opacity-60"
                                    >
                                        Verify Report
                                    </button>
                                    <button
                                        type="button"
                                        disabled={verifying}
                                        onClick={() => handleVerification("rejected")}
                                        className="rounded-lg border border-red-300 bg-red-50 px-3 py-2 text-xs font-semibold text-red-700 hover:bg-red-100 disabled:opacity-60"
                                    >
                                        Reject Report
                                    </button>
                                </div>
                            </div>

                            {/* Status Update Panel */}
                            <form
                                onSubmit={handleStatusUpdate}
                                className="rounded-xl border border-slate-200 bg-white p-5"
                            >
                                <h3 className="text-sm font-bold text-slate-900">
                                    Update Investigation Status
                                </h3>
                                <p className="mt-1 text-xs text-slate-500">
                                    Every change is recorded in history and notifies the parent.
                                </p>

                                <div className="mt-3 space-y-3">
                                    <select
                                        value={statusValue}
                                        onChange={(e) => setStatusValue(e.target.value)}
                                        className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-teal-600 focus:outline-none"
                                    >
                                        <option value="missing">Missing</option>
                                        <option value="under_investigation">
                                            Under Investigation
                                        </option>
                                        <option value="found">Found</option>
                                        <option value="closed">Closed</option>
                                    </select>

                                    <textarea
                                        rows="2"
                                        value={statusNotes}
                                        onChange={(e) => setStatusNotes(e.target.value)}
                                        placeholder="Add investigation or resolution notes..."
                                        className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs focus:border-teal-600 focus:outline-none"
                                    />

                                    <button
                                        type="submit"
                                        disabled={updatingStatus}
                                        className="w-full rounded-lg bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800 disabled:opacity-60"
                                    >
                                        {updatingStatus ? "Updating..." : "Save Status Update"}
                                    </button>
                                </div>
                            </form>

                            {/* Status History Timeline */}
                            <div className="rounded-xl border border-slate-200 bg-white p-5">
                                <h3 className="flex items-center gap-2 text-sm font-bold text-slate-900">
                                    <Clock className="h-4 w-4 text-teal-600" />
                                    Status History Timeline
                                </h3>

                                {history.length === 0 ? (
                                    <p className="mt-3 text-xs text-slate-500">
                                        No status changes recorded yet.
                                    </p>
                                ) : (
                                    <ol className="mt-4 space-y-4 border-l-2 border-slate-200 pl-4">
                                        {history.map((item) => (
                                            <li key={item.id} className="relative">
                                                <span className="absolute -left-[21px] top-1.5 h-2.5 w-2.5 rounded-full bg-teal-600" />
                                                <div className="flex flex-wrap items-center gap-1.5">
                                                    <StatusBadge status={item.new_status} />
                                                    {item.old_status && (
                                                        <span className="text-[11px] text-slate-400">
                                                            from {item.old_status}
                                                        </span>
                                                    )}
                                                </div>
                                                {item.notes && (
                                                    <p className="mt-1 text-xs text-slate-700">
                                                        {item.notes}
                                                    </p>
                                                )}
                                                <p className="mt-1 text-[11px] text-slate-400">
                                                    {item.changed_by_name || "Officer"} •{" "}
                                                    {formatDateTime(item.changed_at)}
                                                </p>
                                            </li>
                                        ))}
                                    </ol>
                                )}
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </DashboardLayout>
    );
}

export default ReportDetails;
