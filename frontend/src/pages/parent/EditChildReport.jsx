
import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, Save } from "lucide-react";

import DashboardLayout from "../../layouts/DashboardLayout";
import {
    getChildReportById,
    updateChildReport,
} from "../../services/childService";

import {
    ErrorAlert,
    SuccessAlert,
    LoadingState,
} from "../../components/common/StateFeedback";

function EditChildReport() {
    const { id } = useParams();
    const navigate = useNavigate();

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    const [formData, setFormData] = useState({
        child_name: "",
        age: "",
        gender: "",
        last_seen_location: "",
        last_seen_date: "",
        description: "",
        latitude: "",
        longitude: "",
    });

    useEffect(() => {
        const fetchReport = async () => {
            try {
                const response = await getChildReportById(id);
                const report = response.report;

                setFormData({
                    child_name: report.child_name || "",
                    age: report.age ?? "",
                    gender: report.gender || "",
                    last_seen_location: report.last_seen_location || "",
                    last_seen_date: report.last_seen_date
                        ? report.last_seen_date.slice(0, 10)
                        : "",
                    description: report.description || "",
                    latitude: report.latitude ?? "",
                    longitude: report.longitude ?? "",
                });
            } catch (err) {
                setError(
                    err.response?.data?.message ||
                    "Unable to load report details."
                );
            } finally {
                setLoading(false);
            }
        };

        fetchReport();
    }, [id]);

    const handleChange = (e) => {
        const { name, value } = e.target;

        setFormData((prev) => ({
            ...prev,
            [name]: value,
        }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        setError("");
        setSuccess("");

        if (
            formData.child_name.trim().length < 2 ||
            !formData.age ||
            !formData.gender ||
            !formData.last_seen_location.trim() ||
            !formData.last_seen_date
        ) {
            setError("Please fill in all required fields.");
            return;
        }

        try {
            setSaving(true);

            const payload = {
                child_name: formData.child_name.trim(),
                age: Number(formData.age),
                gender: formData.gender,
                last_seen_location: formData.last_seen_location.trim(),
                last_seen_date: formData.last_seen_date,
                description: formData.description.trim(),
                latitude:
                    formData.latitude === ""
                        ? null
                        : Number(formData.latitude),
                longitude:
                    formData.longitude === ""
                        ? null
                        : Number(formData.longitude),
            };

            const response = await updateChildReport(id, payload);

            setSuccess(
                response.message || "Report updated successfully."
            );

            setTimeout(() => {
                navigate(`/parent/reports/${id}`, { replace: true });
            }, 1000);

        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Failed to update report."
            );
        } finally {
            setSaving(false);
        }
    };

    return (
        <DashboardLayout
            title="Edit Missing Child Case"
            subtitle="Update the information associated with your report"
        >
            <div className="mx-auto max-w-3xl space-y-5">

                <Link
                    to={`/parent/reports/${id}`}
                    className="inline-flex items-center gap-2 text-sm font-medium text-slate-600 hover:text-teal-700"
                >
                    <ArrowLeft size={17} />
                    Back to Case Details
                </Link>

                <div className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8">

                    <h2 className="mb-5 text-lg font-bold text-slate-900">
                        Update Child Information
                    </h2>

                    <ErrorAlert message={error} />
                    <SuccessAlert message={success} />

                    {loading ? (
                        <LoadingState message="Loading report..." />
                    ) : (
                        <form
                            onSubmit={handleSubmit}
                            className="mt-5 space-y-5"
                        >
                            <div className="grid gap-5 sm:grid-cols-2">

                                <div className="sm:col-span-2">
                                    <label className="mb-1 block text-sm font-medium text-slate-700">
                                        Child Name *
                                    </label>
                                    <input
                                        name="child_name"
                                        value={formData.child_name}
                                        onChange={handleChange}
                                        required
                                        minLength={2}
                                        className="w-full rounded-xl border border-slate-300 px-4 py-3 text-sm"
                                    />
                                </div>

                                <div>
                                    <label className="mb-1 block text-sm font-medium text-slate-700">
                                        Age *
                                    </label>
                                    <input
                                        type="number"
                                        name="age"
                                        min="0"
                                        max="18"
                                        value={formData.age}
                                        onChange={handleChange}
                                        required
                                        className="w-full rounded-xl border border-slate-300 px-4 py-3 text-sm"
                                    />
                                </div>

                                <div>
                                    <label className="mb-1 block text-sm font-medium text-slate-700">
                                        Gender *
                                    </label>
                                    <select
                                        name="gender"
                                        value={formData.gender}
                                        onChange={handleChange}
                                        required
                                        className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm"
                                    >
                                        <option value="">Select Gender</option>
                                        <option value="Male">Male</option>
                                        <option value="Female">Female</option>
                                        <option value="Other">Other</option>
                                    </select>
                                </div>

                                <div className="sm:col-span-2">
                                    <label className="mb-1 block text-sm font-medium text-slate-700">
                                        Last Seen Location *
                                    </label>
                                    <input
                                        name="last_seen_location"
                                        value={formData.last_seen_location}
                                        onChange={handleChange}
                                        required
                                        className="w-full rounded-xl border border-slate-300 px-4 py-3 text-sm"
                                    />
                                </div>

                                <div>
                                    <label className="mb-1 block text-sm font-medium text-slate-700">
                                        Last Seen Date *
                                    </label>
                                    <input
                                        type="date"
                                        name="last_seen_date"
                                        value={formData.last_seen_date}
                                        onChange={handleChange}
                                        required
                                        max={new Date().toISOString().slice(0, 10)}
                                        className="w-full rounded-xl border border-slate-300 px-4 py-3 text-sm"
                                    />
                                </div>

                                <div>
                                    <label className="mb-1 block text-sm font-medium text-slate-700">
                                        Latitude
                                    </label>
                                    <input
                                        type="number"
                                        step="any"
                                        name="latitude"
                                        value={formData.latitude}
                                        onChange={handleChange}
                                        className="w-full rounded-xl border border-slate-300 px-4 py-3 text-sm"
                                    />
                                </div>

                                <div>
                                    <label className="mb-1 block text-sm font-medium text-slate-700">
                                        Longitude
                                    </label>
                                    <input
                                        type="number"
                                        step="any"
                                        name="longitude"
                                        value={formData.longitude}
                                        onChange={handleChange}
                                        className="w-full rounded-xl border border-slate-300 px-4 py-3 text-sm"
                                    />
                                </div>

                                <div className="sm:col-span-2">
                                    <label className="mb-1 block text-sm font-medium text-slate-700">
                                        Description
                                    </label>
                                    <textarea
                                        name="description"
                                        rows={4}
                                        value={formData.description}
                                        onChange={handleChange}
                                        className="w-full rounded-xl border border-slate-300 px-4 py-3 text-sm"
                                    />
                                </div>

                            </div>

                            <div className="flex flex-wrap justify-end gap-3 border-t border-slate-100 pt-5">

                                <Link
                                    to={`/parent/reports/${id}`}
                                    className="rounded-xl border border-slate-300 px-5 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                                >
                                    Cancel
                                </Link>

                                <button
                                    type="submit"
                                    disabled={saving}
                                    className="inline-flex items-center gap-2 rounded-xl bg-teal-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-teal-800 disabled:opacity-50"
                                >
                                    <Save size={16} />
                                    {saving ? "Saving..." : "Save Changes"}
                                </button>

                            </div>
                        </form>
                    )}
                </div>
            </div>
        </DashboardLayout>
    );
}

export default EditChildReport;
