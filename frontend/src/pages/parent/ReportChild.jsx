import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ImagePlus, LocateFixed, Upload } from "lucide-react";
import DashboardLayout from "../../layouts/DashboardLayout";
import { reportMissingChild } from "../../services/childService";
import {
    ErrorAlert,
    SuccessAlert,
} from "../../components/common/StateFeedback";

const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024;
const ALLOWED_TYPES = ["image/jpeg", "image/jpg", "image/png", "image/webp"];

function ReportChild() {
    const navigate = useNavigate();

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

    const [photo, setPhoto] = useState(null);
    const [previewUrl, setPreviewUrl] = useState("");
    const [fieldErrors, setFieldErrors] = useState({});
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");
    const [loading, setLoading] = useState(false);
    const [locating, setLocating] = useState(false);

    useEffect(() => {
        return () => {
            if (previewUrl) URL.revokeObjectURL(previewUrl);
        };
    }, [previewUrl]);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData((prev) => ({ ...prev, [name]: value }));
        if (fieldErrors[name]) {
            setFieldErrors((prev) => ({ ...prev, [name]: "" }));
        }
    };

    const handlePhotoChange = (e) => {
        const file = e.target.files?.[0];
        if (!file) return;

        if (!ALLOWED_TYPES.includes(file.type)) {
            setFieldErrors((prev) => ({
                ...prev,
                photo: "Only JPG, PNG, or WEBP images are accepted.",
            }));
            return;
        }

        if (file.size > MAX_FILE_SIZE_BYTES) {
            setFieldErrors((prev) => ({
                ...prev,
                photo: "Image file size must be 5 MB or less.",
            }));
            return;
        }

        if (previewUrl) URL.revokeObjectURL(previewUrl);
        setPhoto(file);
        setPreviewUrl(URL.createObjectURL(file));
        setFieldErrors((prev) => ({ ...prev, photo: "" }));
    };

    const handleUseCurrentLocation = () => {
        if (!navigator.geolocation) {
            setError("Geolocation is not supported by your browser.");
            return;
        }
        setLocating(true);
        setError("");
        navigator.geolocation.getCurrentPosition(
            (pos) => {
                setFormData((prev) => ({
                    ...prev,
                    latitude: pos.coords.latitude.toFixed(6),
                    longitude: pos.coords.longitude.toFixed(6),
                }));
                setLocating(false);
            },
            () => {
                setError(
                    "Unable to access your current location. You may enter coordinates manually or leave them blank."
                );
                setLocating(false);
            },
            { timeout: 8000 }
        );
    };

    const validateForm = () => {
        const errors = {};
        if (formData.child_name.trim().length < 2) {
            errors.child_name = "Child's name must be at least 2 characters.";
        }
        const ageNum = Number(formData.age);
        if (
            formData.age === "" ||
            Number.isNaN(ageNum) ||
            !Number.isInteger(ageNum) ||
            ageNum < 0 ||
            ageNum > 18
        ) {
            errors.age = "Age must be a whole number between 0 and 18.";
        }
        if (!formData.gender) {
            errors.gender = "Please select a gender.";
        }
        if (!formData.last_seen_location.trim()) {
            errors.last_seen_location = "Last seen location is required.";
        }
        if (!formData.last_seen_date) {
            errors.last_seen_date = "Last seen date is required.";
        } else if (
            new Date(formData.last_seen_date).getTime() >
            Date.now() + 24 * 60 * 60 * 1000
        ) {
            errors.last_seen_date = "Last seen date cannot be in the future.";
        }
        if (formData.latitude !== "") {
            const lat = Number(formData.latitude);
            if (Number.isNaN(lat) || lat < -90 || lat > 90) {
                errors.latitude = "Latitude must be between -90 and 90.";
            }
        }
        if (formData.longitude !== "") {
            const lng = Number(formData.longitude);
            if (Number.isNaN(lng) || lng < -180 || lng > 180) {
                errors.longitude = "Longitude must be between -180 and 180.";
            }
        }
        if (!photo) {
            errors.photo = "Please upload a recent photograph of the child.";
        }
        setFieldErrors(errors);
        return Object.keys(errors).length === 0;
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError("");
        setSuccess("");

        if (!validateForm()) {
            setError("Please review the highlighted fields before submitting.");
            return;
        }

        const payload = new FormData();
        payload.append("child_name", formData.child_name.trim());
        payload.append("age", formData.age);
        payload.append("gender", formData.gender);
        payload.append("last_seen_location", formData.last_seen_location.trim());
        payload.append("last_seen_date", formData.last_seen_date);
        if (formData.description.trim()) {
            payload.append("description", formData.description.trim());
        }
        if (formData.latitude !== "") {
            payload.append("latitude", formData.latitude);
        }
        if (formData.longitude !== "") {
            payload.append("longitude", formData.longitude);
        }
        if (photo) {
            payload.append("photo", photo);
        }

        try {
            setLoading(true);
            const response = await reportMissingChild(payload);
            setSuccess(
                response.message || "Missing child report submitted successfully."
            );
            const newId = response.report?.id;
            setTimeout(() => {
                navigate(
                    newId ? `/parent/reports/${newId}` : "/parent/reports",
                    { replace: true }
                );
            }, 900);
        } catch (err) {
            setError(
                err.response?.data?.message ||
                    "Unable to submit the report. Please try again."
            );
        } finally {
            setLoading(false);
        }
    };

    const todayISO = new Date().toISOString().split("T")[0];

    return (
        <DashboardLayout
            title="Report a Missing Child"
            subtitle="Provide accurate details and a clear photograph for immediate police review"
        >
            <div className="mx-auto max-w-3xl rounded-2xl border border-slate-200 bg-white p-6 sm:p-8">
                <div className="mb-6 border-b border-slate-100 pb-4">
                    <h2 className="text-lg font-bold text-slate-900">
                        Missing Child Incident Form
                    </h2>
                    <p className="mt-1 text-xs text-slate-500">
                        Fields marked with <span className="text-red-600">*</span> are
                        required. Police officers will be notified immediately upon
                        submission.
                    </p>
                </div>

                <div className="mb-5 space-y-3">
                    <ErrorAlert message={error} />
                    <SuccessAlert message={success} />
                </div>

                <form onSubmit={handleSubmit} noValidate className="space-y-5">
                    <div className="grid gap-5 sm:grid-cols-2">
                        <div className="sm:col-span-2">
                            <label
                                htmlFor="child_name"
                                className="mb-1.5 block text-sm font-medium text-slate-700"
                            >
                                Child&apos;s Full Name{" "}
                                <span className="text-red-600">*</span>
                            </label>
                            <input
                                id="child_name"
                                type="text"
                                name="child_name"
                                value={formData.child_name}
                                onChange={handleChange}
                                placeholder="Enter child's full name"
                                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-teal-600 focus:outline-none"
                            />
                            {fieldErrors.child_name && (
                                <p className="mt-1 text-xs text-red-600">
                                    {fieldErrors.child_name}
                                </p>
                            )}
                        </div>

                        <div>
                            <label
                                htmlFor="age"
                                className="mb-1.5 block text-sm font-medium text-slate-700"
                            >
                                Age (Years) <span className="text-red-600">*</span>
                            </label>
                            <input
                                id="age"
                                type="number"
                                name="age"
                                min="0"
                                max="18"
                                value={formData.age}
                                onChange={handleChange}
                                placeholder="0 – 18"
                                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-teal-600 focus:outline-none"
                            />
                            {fieldErrors.age && (
                                <p className="mt-1 text-xs text-red-600">
                                    {fieldErrors.age}
                                </p>
                            )}
                        </div>

                        <div>
                            <label
                                htmlFor="gender"
                                className="mb-1.5 block text-sm font-medium text-slate-700"
                            >
                                Gender <span className="text-red-600">*</span>
                            </label>
                            <select
                                id="gender"
                                name="gender"
                                value={formData.gender}
                                onChange={handleChange}
                                className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm focus:border-teal-600 focus:outline-none"
                            >
                                <option value="">Select gender</option>
                                <option value="Male">Male</option>
                                <option value="Female">Female</option>
                                <option value="Other">Other</option>
                            </select>
                            {fieldErrors.gender && (
                                <p className="mt-1 text-xs text-red-600">
                                    {fieldErrors.gender}
                                </p>
                            )}
                        </div>

                        <div>
                            <label
                                htmlFor="last_seen_location"
                                className="mb-1.5 block text-sm font-medium text-slate-700"
                            >
                                Last Seen Location{" "}
                                <span className="text-red-600">*</span>
                            </label>
                            <input
                                id="last_seen_location"
                                type="text"
                                name="last_seen_location"
                                value={formData.last_seen_location}
                                onChange={handleChange}
                                placeholder="Street, landmark, or area"
                                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-teal-600 focus:outline-none"
                            />
                            {fieldErrors.last_seen_location && (
                                <p className="mt-1 text-xs text-red-600">
                                    {fieldErrors.last_seen_location}
                                </p>
                            )}
                        </div>

                        <div>
                            <label
                                htmlFor="last_seen_date"
                                className="mb-1.5 block text-sm font-medium text-slate-700"
                            >
                                Last Seen Date <span className="text-red-600">*</span>
                            </label>
                            <input
                                id="last_seen_date"
                                type="date"
                                name="last_seen_date"
                                max={todayISO}
                                value={formData.last_seen_date}
                                onChange={handleChange}
                                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-teal-600 focus:outline-none"
                            />
                            {fieldErrors.last_seen_date && (
                                <p className="mt-1 text-xs text-red-600">
                                    {fieldErrors.last_seen_date}
                                </p>
                            )}
                        </div>
                    </div>

                    <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                            <div>
                                <p className="text-xs font-semibold text-slate-800">
                                    GPS Coordinates (Optional)
                                </p>
                                <p className="text-xs text-slate-500">
                                    Helps authorities pinpoint the last-known area
                                </p>
                            </div>
                            <button
                                type="button"
                                onClick={handleUseCurrentLocation}
                                disabled={locating}
                                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100 disabled:opacity-60"
                            >
                                <LocateFixed className="h-3.5 w-3.5 text-teal-600" />
                                {locating ? "Locating..." : "Use Current Location"}
                            </button>
                        </div>

                        <div className="mt-3 grid gap-3 sm:grid-cols-2">
                            <div>
                                <input
                                    type="number"
                                    step="any"
                                    name="latitude"
                                    value={formData.latitude}
                                    onChange={handleChange}
                                    placeholder="Latitude (e.g. 12.9716)"
                                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs focus:border-teal-600 focus:outline-none"
                                />
                                {fieldErrors.latitude && (
                                    <p className="mt-1 text-xs text-red-600">
                                        {fieldErrors.latitude}
                                    </p>
                                )}
                            </div>
                            <div>
                                <input
                                    type="number"
                                    step="any"
                                    name="longitude"
                                    value={formData.longitude}
                                    onChange={handleChange}
                                    placeholder="Longitude (e.g. 77.5946)"
                                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs focus:border-teal-600 focus:outline-none"
                                />
                                {fieldErrors.longitude && (
                                    <p className="mt-1 text-xs text-red-600">
                                        {fieldErrors.longitude}
                                    </p>
                                )}
                            </div>
                        </div>
                    </div>

                    <div>
                        <label
                            htmlFor="description"
                            className="mb-1.5 block text-sm font-medium text-slate-700"
                        >
                            Physical Appearance &amp; Clothing Description
                        </label>
                        <textarea
                            id="description"
                            name="description"
                            rows="4"
                            value={formData.description}
                            onChange={handleChange}
                            placeholder="Height, clothing worn, distinguishing marks, language spoken, or other helpful details..."
                            className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-teal-600 focus:outline-none"
                        />
                    </div>

                    <div>
                        <label className="mb-1.5 block text-sm font-medium text-slate-700">
                            Recent Child Photograph <span className="text-red-600">*</span>
                        </label>
                        <div className="flex flex-col gap-4 rounded-xl border border-dashed border-slate-300 bg-slate-50 p-4 sm:flex-row sm:items-center">
                            {previewUrl ? (
                                <img
                                    src={previewUrl}
                                    alt="Selected child preview"
                                    className="h-28 w-28 shrink-0 rounded-xl border border-slate-200 object-cover"
                                />
                            ) : (
                                <div className="flex h-28 w-28 shrink-0 flex-col items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-400">
                                    <ImagePlus className="h-6 w-6" />
                                    <span className="mt-1 text-[11px]">Preview</span>
                                </div>
                            )}

                            <div className="flex-1">
                                <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100">
                                    <Upload className="h-4 w-4 text-teal-600" />
                                    {photo ? "Change Photograph" : "Upload Photograph"}
                                    <input
                                        type="file"
                                        accept="image/jpeg,image/png,image/webp"
                                        onChange={handlePhotoChange}
                                        className="sr-only"
                                    />
                                </label>
                                <p className="mt-2 text-xs text-slate-500">
                                    Accepted formats: JPG, PNG, WEBP up to 5 MB.
                                </p>
                                {photo && (
                                    <p className="mt-1 text-xs font-medium text-teal-700">
                                        Selected: {photo.name} (
                                        {(photo.size / (1024 * 1024)).toFixed(2)} MB)
                                    </p>
                                )}
                                {fieldErrors.photo && (
                                    <p className="mt-1 text-xs text-red-600">
                                        {fieldErrors.photo}
                                    </p>
                                )}
                            </div>
                        </div>
                    </div>

                    <div className="flex flex-wrap items-center justify-end gap-3 border-t border-slate-100 pt-5">
                        <Link
                            to="/parent/dashboard"
                            className="rounded-xl border border-slate-300 px-5 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                        >
                            Cancel
                        </Link>
                        <button
                            type="submit"
                            disabled={loading}
                            className="rounded-xl bg-red-600 px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-60"
                        >
                            {loading ? "Submitting Report..." : "Submit Missing Child Report"}
                        </button>
                    </div>
                </form>
            </div>
        </DashboardLayout>
    );
}

export default ReportChild;
