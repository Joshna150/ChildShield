
import { useCallback, useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
    ArrowLeft,
    Calendar,
    Clock,
    Eye,
    MapPin,
    ShieldCheck,
    Pencil,
    Trash2,
    AlertCircle,
} from "lucide-react";

import DashboardLayout from "../../layouts/DashboardLayout";

import {
    getChildReportById,
    getChildStatusHistory,
    requestReportRemoval,
} from "../../services/childService";

import {
    getReportSightings,
    submitSighting,
} from "../../services/sightingService";

import StatusBadge from "../../components/common/StatusBadge";

import {
    EmptyState,
    ErrorAlert,
    LoadingState,
    SuccessAlert,
} from "../../components/common/StateFeedback";

import {
    formatDate,
    formatDateTime,
} from "../../utils/formatters";


function ParentReportDetails() {
    const { id } = useParams();

   
    const [report, setReport] = useState(null);


     const isCompleted =
    report?.status === "found" || report?.status === "closed";

    const [history, setHistory] = useState([]);
    const [sightings, setSightings] = useState([]);

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    // Sighting form states
    const [sightingForm, setSightingForm] = useState({
        sighting_location: "",
        sighting_date: "",
        description: "",
        contact_info: "",
    });

    const [submittingSighting, setSubmittingSighting] = useState(false);
    const [sightingError, setSightingError] = useState("");
    const [sightingSuccess, setSightingSuccess] = useState("");

    // Removal request states
    const [removalReason, setRemovalReason] = useState("");
    const [removalSubmitting, setRemovalSubmitting] = useState(false);
    const [removalError, setRemovalError] = useState("");
    const [removalSuccess, setRemovalSuccess] = useState("");
    const [removalRequest, setRemovalRequest] = useState(null);
    const [showRemovalForm, setShowRemovalForm] = useState(false);


    // Load report, history and sightings
    const loadAll = useCallback(async () => {
        try {
            setError("");

            const [repRes, histRes, sightRes] = await Promise.all([
                getChildReportById(id),
                getChildStatusHistory(id),
                getReportSightings(id),
            ]);

            setReport(repRes.report);
            setHistory(histRes.history || []);
            setSightings(sightRes.sightings || []);

        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Failed to load report details."
            );
        } finally {
            setLoading(false);
        }
    }, [id]);


    useEffect(() => {
        loadAll();
    }, [loadAll]);


    // Submit sighting
    const handleSightingSubmit = async (e) => {
        e.preventDefault();

        setSightingError("");
        setSightingSuccess("");

        if (
            !sightingForm.sighting_location.trim() ||
            !sightingForm.sighting_date
        ) {
            setSightingError(
                "Sighting location and date/time are required."
            );
            return;
        }

        try {
            setSubmittingSighting(true);

            const data = await submitSighting(id, {
                sighting_location: sightingForm.sighting_location.trim(),
                sighting_date: sightingForm.sighting_date,
                description: sightingForm.description.trim(),
                contact_info: sightingForm.contact_info.trim(),
            });

            setSightings((prev) => [data.sighting, ...prev]);

            setSightingForm({
                sighting_location: "",
                sighting_date: "",
                description: "",
                contact_info: "",
            });

            setSightingSuccess(
                "Sighting information submitted for police review."
            );

        } catch (err) {
            setSightingError(
                err.response?.data?.message ||
                "Failed to submit sighting."
            );
        } finally {
            setSubmittingSighting(false);
        }
    };


    // Submit removal request
    const handleRemovalRequest = async (e) => {
        e.preventDefault();

        setRemovalError("");
        setRemovalSuccess("");

        const reason = removalReason.trim();

        if (reason.length < 10 || reason.length > 1000) {
            setRemovalError(
                "Reason must be between 10 and 1000 characters."
            );
            return;
        }

        try {
            setRemovalSubmitting(true);

            const response = await requestReportRemoval(id, reason);

            setRemovalRequest(response.data);

            setRemovalSuccess(
                "Your removal request has been submitted successfully."
            );

            setRemovalReason("");
            setShowRemovalForm(false);

        } catch (err) {
            setRemovalError(
                err.response?.data?.message ||
                "Failed to submit removal request."
            );
        } finally {
            setRemovalSubmitting(false);
        }
    };


    return (
        <DashboardLayout
            title={
                report
                    ? `Case #${report.id}: ${report.child_name}`
                    : "Report Details"
            }
            subtitle="Complete case overview, status timeline, and sighting updates"
        >
            <div className="space-y-6">

                {/* Back button */}
                <Link
                    to="/parent/reports"
                    className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-slate-900"
                >
                    <ArrowLeft className="h-4 w-4" />
                    Back to My Reports
                </Link>

                <ErrorAlert message={error} onRetry={loadAll} />

                {loading && (
                    <LoadingState message="Loading report details..." />
                )}

                {!loading && !error && report && (
                    <div className="grid gap-6 lg:grid-cols-3">

                        <div className="space-y-6 lg:col-span-2">

                            {/* Report Details */}
                            <div className="rounded-xl border border-slate-200 bg-white p-6">

                                <div className="flex flex-col gap-6 sm:flex-row">

                                    {report.photo_url ? (
                                        <img
                                            src={report.photo_url}
                                            alt={report.child_name}
                                            className="h-52 w-full shrink-0 rounded-xl border border-slate-200 object-cover sm:w-48"
                                        />
                                    ) : (
                                        <div className="flex h-52 w-full shrink-0 items-center justify-center rounded-xl bg-slate-100 text-sm text-slate-400 sm:w-48">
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

                                        {/* Edit and Request Removal buttons */}
                                        <div className="mt-5 flex flex-wrap gap-3">

                                            <Link
                                                to={`/parent/reports/${report.id}/edit`}
                                                className="inline-flex items-center gap-2 rounded-xl bg-teal-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-teal-800"
                                            >
                                                <Pencil className="h-4 w-4" />
                                                Edit Case
                                            </Link>

                                            {!removalRequest &&  !isCompleted &&(
                                                <button
                                                    type="button"
                                                    onClick={() => {
                                                        setShowRemovalForm((prev) => !prev);
                                                        setRemovalError("");
                                                        setRemovalSuccess("");
                                                    }}
                                                    className="inline-flex items-center gap-2 rounded-xl border border-red-300 bg-white px-4 py-2.5 text-sm font-semibold text-red-600 hover:bg-red-50"
                                                >
                                                    <Trash2 className="h-4 w-4" />
                                                    Request Removal
                                                </button>
                                            )}

                                        </div>

                                        {/* Removal Request Form */}
                                        {showRemovalForm && !removalRequest && !isCompleted && (
                                            <div className="mt-5 rounded-xl border border-red-200 bg-red-50 p-4">

                                                <div className="flex items-center gap-2 text-red-700">
                                                    <AlertCircle className="h-5 w-5" />
                                                    <h3 className="font-semibold">
                                                        Request Case Removal
                                                    </h3>
                                                </div>

                                                <p className="mt-2 text-xs leading-5 text-slate-600">
                                                    Submit a reason for requesting removal
                                                    of this missing child report. The request
                                                    will be reviewed by the police. The report
                                                    will not be deleted immediately.
                                                </p>

                                                <ErrorAlert message={removalError} />

                                                <form
                                                    onSubmit={handleRemovalRequest}
                                                    className="mt-4 space-y-3"
                                                >
                                                    <label className="block text-xs font-semibold text-slate-700">
                                                        Reason for removal
                                                    </label>

                                                    <textarea
                                                        rows="4"
                                                        value={removalReason}
                                                        onChange={(e) =>
                                                            setRemovalReason(e.target.value)
                                                        }
                                                        placeholder="Explain why you want to remove this report..."
                                                        required
                                                        minLength={10}
                                                        maxLength={1000}
                                                        className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-red-500 focus:outline-none"
                                                    />

                                                    <p className="text-right text-xs text-slate-500">
                                                        {removalReason.length}/1000 characters
                                                    </p>

                                                    <div className="flex flex-wrap gap-2">

                                                        <button
                                                            type="submit"
                                                            disabled={removalSubmitting}
                                                            className="rounded-lg bg-red-600 px-4 py-2 text-xs font-semibold text-white hover:bg-red-700 disabled:opacity-60"
                                                        >
                                                            {removalSubmitting
                                                                ? "Submitting..."
                                                                : "Submit Removal Request"}
                                                        </button>

                                                        <button
                                                            type="button"
                                                            onClick={() => {
                                                                setShowRemovalForm(false);
                                                                setRemovalError("");
                                                            }}
                                                            className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100"
                                                        >
                                                            Cancel
                                                        </button>

                                                    </div>
                                                </form>
                                            </div>
                                        )}

                                        {/* Removal request success */}
                                        <SuccessAlert message={removalSuccess} />

                                        {/* Removal request status */}
                                        {removalRequest && (
                                            <div className="mt-4 rounded-lg border border-amber-200 bg-amber-50 p-4">

                                                <div className="flex items-center gap-2">
                                                    <Clock className="h-5 w-5 text-amber-700" />

                                                    <p className="text-sm font-semibold text-amber-800">
                                                        Removal Request Submitted
                                                    </p>
                                                </div>

                                                <div className="mt-2">
                                                    <StatusBadge
                                                        status={removalRequest.status || "pending"}
                                                        label={`Request Status: ${removalRequest.status || "pending"}`}
                                                    />
                                                </div>

                                                <p className="mt-2 text-xs text-slate-600">
                                                    Your request is awaiting police review.
                                                </p>
                                            </div>
                                        )}

                                        {/* Child information */}
                                        <dl className="mt-4 grid gap-3 text-sm text-slate-700 sm:grid-cols-2">

                                            <div>
                                                <dt className="text-xs text-slate-500">
                                                    Age
                                                </dt>
                                                <dd className="font-semibold">
                                                    {report.age} years
                                                </dd>
                                            </div>

                                            <div>
                                                <dt className="text-xs text-slate-500">
                                                    Gender
                                                </dt>
                                                <dd className="font-semibold">
                                                    {report.gender || "Not specified"}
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

                                            <div>
                                                <dt className="flex items-center gap-1 text-xs text-slate-500">
                                                    <Calendar className="h-3.5 w-3.5" />
                                                    Last Seen Date
                                                </dt>

                                                <dd className="font-semibold">
                                                    {formatDate(report.last_seen_date)}
                                                </dd>
                                            </div>

                                            <div>
                                                <dt className="text-xs text-slate-500">
                                                    Submitted On
                                                </dt>

                                                <dd className="font-semibold">
                                                    {formatDateTime(report.created_at)}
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

                                        {report.verification_notes && (
                                            <div className="mt-4 rounded-lg border border-teal-200 bg-teal-50 p-3 text-xs text-teal-900">
                                                <span className="inline-flex items-center gap-1 font-semibold">
                                                    <ShieldCheck className="h-3.5 w-3.5" />
                                                    Authority Note:
                                                </span>{" "}
                                                {report.verification_notes}
                                            </div>
                                        )}

                                    </div>
                                </div>
                            </div>


                            {/* Sighting Submission Form */}
                            <div className="rounded-xl border border-slate-200 bg-white p-6">

                                <h3 className="flex items-center gap-2 text-base font-bold text-slate-900">
                                    <Eye className="h-4 w-4 text-teal-600" />
                                    Add Sighting Lead / Update
                                </h3>

                                <p className="mt-1 text-xs text-slate-500">
                                    If you receive any sighting lead, log it here so police can
                                    verify and investigate.
                                </p>

                                <div className="mt-3 space-y-2">
                                    <ErrorAlert message={sightingError} />
                                    <SuccessAlert message={sightingSuccess} />
                                </div>

                                <form
                                    onSubmit={handleSightingSubmit}
                                    className="mt-4 grid gap-4 sm:grid-cols-2"
                                >

                                    <div>
                                        <label className="mb-1 block text-xs font-semibold text-slate-700">
                                            Sighting Location{" "}
                                            <span className="text-red-600">*</span>
                                        </label>

                                        <input
                                            type="text"
                                            value={sightingForm.sighting_location}
                                            onChange={(e) =>
                                                setSightingForm((p) => ({
                                                    ...p,
                                                    sighting_location: e.target.value,
                                                }))
                                            }
                                            placeholder="Area, station, or street"
                                            required
                                            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-teal-600 focus:outline-none"
                                        />
                                    </div>

                                    <div>
                                        <label className="mb-1 block text-xs font-semibold text-slate-700">
                                            Sighting Date &amp; Time{" "}
                                            <span className="text-red-600">*</span>
                                        </label>

                                        <input
                                            type="datetime-local"
                                            value={sightingForm.sighting_date}
                                            onChange={(e) =>
                                                setSightingForm((p) => ({
                                                    ...p,
                                                    sighting_date: e.target.value,
                                                }))
                                            }
                                            required
                                            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-teal-600 focus:outline-none"
                                        />
                                    </div>

                                    <div>
                                        <label className="mb-1 block text-xs font-semibold text-slate-700">
                                            Contact Info (Optional)
                                        </label>

                                        <input
                                            type="text"
                                            value={sightingForm.contact_info}
                                            onChange={(e) =>
                                                setSightingForm((p) => ({
                                                    ...p,
                                                    contact_info: e.target.value,
                                                }))
                                            }
                                            placeholder="Phone or witness name"
                                            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-teal-600 focus:outline-none"
                                        />
                                    </div>

                                    <div className="sm:col-span-2">
                                        <label className="mb-1 block text-xs font-semibold text-slate-700">
                                            Sighting Details
                                        </label>

                                        <textarea
                                            rows="2"
                                            value={sightingForm.description}
                                            onChange={(e) =>
                                                setSightingForm((p) => ({
                                                    ...p,
                                                    description: e.target.value,
                                                }))
                                            }
                                            placeholder="Direction headed, companions, clothing observed..."
                                            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-teal-600 focus:outline-none"
                                        />
                                    </div>

                                    <div className="sm:col-span-2">
                                        <button
                                            type="submit"
                                            disabled={submittingSighting}
                                            className="rounded-lg bg-teal-600 px-4 py-2 text-xs font-semibold text-white hover:bg-teal-700 disabled:opacity-60"
                                        >
                                            {submittingSighting
                                                ? "Submitting Sighting..."
                                                : "Submit Sighting"}
                                        </button>
                                    </div>

                                </form>
                            </div>


                            {/* Sightings List */}
                            <div className="rounded-xl border border-slate-200 bg-white p-6">

                                <h3 className="text-base font-bold text-slate-900">
                                    Reported Sightings ({sightings.length})
                                </h3>

                                {sightings.length === 0 ? (
                                    <div className="mt-4">
                                        <EmptyState
                                            title="No sightings logged yet"
                                            description="Sighting leads submitted for this case will appear here with police review statuses."
                                        />
                                    </div>
                                ) : (
                                    <div className="mt-4 space-y-3">
                                        {sightings.map((s) => (
                                            <div
                                                key={s.id}
                                                className="rounded-lg border border-slate-200 bg-slate-50 p-4 text-sm"
                                            >

                                                <div className="flex flex-wrap items-center justify-between gap-2">
                                                    <span className="font-semibold text-slate-900">
                                                        {s.sighting_location}
                                                    </span>

                                                    <StatusBadge status={s.status} />
                                                </div>

                                                <p className="mt-1 text-xs text-slate-500">
                                                    Observed: {formatDateTime(s.sighting_date)}
                                                </p>

                                                {s.description && (
                                                    <p className="mt-2 text-xs text-slate-700">
                                                        {s.description}
                                                    </p>
                                                )}

                                                {s.review_notes && (
                                                    <p className="mt-2 text-xs font-medium text-teal-800">
                                                        Police Review: {s.review_notes}
                                                    </p>
                                                )}

                                            </div>
                                        ))}
                                    </div>
                                )}

                            </div>

                        </div>


                        {/* Status Timeline */}
                        <div className="rounded-xl border border-slate-200 bg-white p-6">

                            <h3 className="flex items-center gap-2 text-base font-bold text-slate-900">
                                <Clock className="h-4 w-4 text-teal-600" />
                                Status Timeline
                            </h3>

                            {history.length === 0 ? (
                                <p className="mt-4 text-xs text-slate-500">
                                    No status changes recorded yet.
                                </p>
                            ) : (
                                <ol className="mt-4 space-y-4 border-l-2 border-slate-200 pl-4">

                                    {history.map((item) => (
                                        <li
                                            key={item.id}
                                            className="relative"
                                        >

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
                                                {item.changed_by_name || "System"} •{" "}
                                                {formatDateTime(item.changed_at)}
                                            </p>

                                        </li>
                                    ))}

                                </ol>
                            )}

                        </div>

                    </div>
                )}

            </div>
        </DashboardLayout>
    );
}

export default ParentReportDetails;
