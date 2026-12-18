import { useEffect, useState } from "react";
import DashboardLayout from "../../layouts/DashboardLayout";
import useAuth from "../../hooks/useAuth";
import {
    changePassword,
    getProfile,
    updateProfile,
} from "../../services/authService";
import {
    ErrorAlert,
    LoadingState,
    SuccessAlert,
} from "../../components/common/StateFeedback";
import StatusBadge from "../../components/common/StatusBadge";
import { formatDate } from "../../utils/formatters";

function ProfilePage() {
    const { updateAuthUser } = useAuth();
    const [profile, setProfile] = useState(null);
    const [loading, setLoading] = useState(true);

    const [form, setForm] = useState({ full_name: "", phone: "" });
    const [profileSaving, setProfileSaving] = useState(false);
    const [profileError, setProfileError] = useState("");
    const [profileSuccess, setProfileSuccess] = useState("");

    const [pwForm, setPwForm] = useState({
        current_password: "",
        new_password: "",
        confirm_password: "",
    });
    const [pwSaving, setPwSaving] = useState(false);
    const [pwError, setPwError] = useState("");
    const [pwSuccess, setPwSuccess] = useState("");

    useEffect(() => {
        let mounted = true;
        getProfile()
            .then((data) => {
                if (!mounted) return;
                setProfile(data.user);
                setForm({
                    full_name: data.user?.full_name || "",
                    phone: data.user?.phone || "",
                });
            })
            .catch((err) => {
                if (mounted) {
                    setProfileError(
                        err.response?.data?.message || "Unable to load profile."
                    );
                }
            })
            .finally(() => {
                if (mounted) setLoading(false);
            });
        return () => {
            mounted = false;
        };
    }, []);

    const handleProfileSubmit = async (e) => {
        e.preventDefault();
        setProfileError("");
        setProfileSuccess("");

        if (form.full_name.trim().length < 2) {
            setProfileError("Full name must be at least 2 characters.");
            return;
        }

        try {
            setProfileSaving(true);
            const data = await updateProfile({
                full_name: form.full_name.trim(),
                phone: form.phone.trim(),
            });
            setProfile(data.user);
            updateAuthUser(data.user);
            setProfileSuccess("Profile updated successfully.");
        } catch (err) {
            setProfileError(
                err.response?.data?.message || "Failed to update profile."
            );
        } finally {
            setProfileSaving(false);
        }
    };

    const handlePasswordSubmit = async (e) => {
        e.preventDefault();
        setPwError("");
        setPwSuccess("");

        if (pwForm.new_password.length < 8) {
            setPwError("New password must be at least 8 characters long.");
            return;
        }
        if (pwForm.new_password !== pwForm.confirm_password) {
            setPwError("New passwords do not match.");
            return;
        }

        try {
            setPwSaving(true);
            await changePassword({
                current_password: pwForm.current_password,
                new_password: pwForm.new_password,
            });
            setPwForm({
                current_password: "",
                new_password: "",
                confirm_password: "",
            });
            setPwSuccess("Password updated successfully.");
        } catch (err) {
            setPwError(
                err.response?.data?.message || "Failed to update password."
            );
        } finally {
            setPwSaving(false);
        }
    };

    return (
        <DashboardLayout
            title="Account Profile"
            subtitle="Manage your personal contact information and account security"
        >
            {loading ? (
                <LoadingState message="Loading profile..." />
            ) : (
                <div className="grid gap-6 lg:grid-cols-2">
                    <div className="rounded-xl border border-slate-200 bg-white p-6">
                        <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                            <div>
                                <h2 className="text-base font-bold text-slate-900">
                                    Profile Details
                                </h2>
                                <p className="text-xs text-slate-500">
                                    Member since {formatDate(profile?.created_at)}
                                </p>
                            </div>
                            <StatusBadge status={profile?.role} />
                        </div>

                        <div className="mt-4 space-y-3">
                            <ErrorAlert message={profileError} />
                            <SuccessAlert message={profileSuccess} />
                        </div>

                        <form onSubmit={handleProfileSubmit} className="mt-4 space-y-4">
                            <div>
                                <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-500">
                                    Email Address
                                </label>
                                <input
                                    type="email"
                                    value={profile?.email || ""}
                                    disabled
                                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-500"
                                />
                            </div>

                            <div>
                                <label
                                    htmlFor="full_name"
                                    className="mb-1.5 block text-sm font-medium text-slate-700"
                                >
                                    Full Name <span className="text-red-600">*</span>
                                </label>
                                <input
                                    id="full_name"
                                    type="text"
                                    value={form.full_name}
                                    onChange={(e) =>
                                        setForm((prev) => ({
                                            ...prev,
                                            full_name: e.target.value,
                                        }))
                                    }
                                    required
                                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-teal-600 focus:outline-none"
                                />
                            </div>

                            <div>
                                <label
                                    htmlFor="phone"
                                    className="mb-1.5 block text-sm font-medium text-slate-700"
                                >
                                    Phone Number
                                </label>
                                <input
                                    id="phone"
                                    type="tel"
                                    value={form.phone}
                                    onChange={(e) =>
                                        setForm((prev) => ({
                                            ...prev,
                                            phone: e.target.value,
                                        }))
                                    }
                                    placeholder="Contact phone number"
                                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-teal-600 focus:outline-none"
                                />
                            </div>

                            <button
                                type="submit"
                                disabled={profileSaving}
                                className="rounded-xl bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white hover:bg-slate-800 disabled:opacity-60"
                            >
                                {profileSaving ? "Saving..." : "Save Profile"}
                            </button>
                        </form>
                    </div>

                    <div className="rounded-xl border border-slate-200 bg-white p-6">
                        <div className="border-b border-slate-100 pb-4">
                            <h2 className="text-base font-bold text-slate-900">
                                Change Password
                            </h2>
                            <p className="text-xs text-slate-500">
                                Use a strong password of at least 8 characters
                            </p>
                        </div>

                        <div className="mt-4 space-y-3">
                            <ErrorAlert message={pwError} />
                            <SuccessAlert message={pwSuccess} />
                        </div>

                        <form onSubmit={handlePasswordSubmit} className="mt-4 space-y-4">
                            <div>
                                <label
                                    htmlFor="current_password"
                                    className="mb-1.5 block text-sm font-medium text-slate-700"
                                >
                                    Current Password
                                </label>
                                <input
                                    id="current_password"
                                    type="password"
                                    value={pwForm.current_password}
                                    onChange={(e) =>
                                        setPwForm((prev) => ({
                                            ...prev,
                                            current_password: e.target.value,
                                        }))
                                    }
                                    required
                                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-teal-600 focus:outline-none"
                                />
                            </div>

                            <div>
                                <label
                                    htmlFor="new_password"
                                    className="mb-1.5 block text-sm font-medium text-slate-700"
                                >
                                    New Password
                                </label>
                                <input
                                    id="new_password"
                                    type="password"
                                    value={pwForm.new_password}
                                    onChange={(e) =>
                                        setPwForm((prev) => ({
                                            ...prev,
                                            new_password: e.target.value,
                                        }))
                                    }
                                    required
                                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-teal-600 focus:outline-none"
                                />
                            </div>

                            <div>
                                <label
                                    htmlFor="confirm_password"
                                    className="mb-1.5 block text-sm font-medium text-slate-700"
                                >
                                    Confirm New Password
                                </label>
                                <input
                                    id="confirm_password"
                                    type="password"
                                    value={pwForm.confirm_password}
                                    onChange={(e) =>
                                        setPwForm((prev) => ({
                                            ...prev,
                                            confirm_password: e.target.value,
                                        }))
                                    }
                                    required
                                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-teal-600 focus:outline-none"
                                />
                            </div>

                            <button
                                type="submit"
                                disabled={pwSaving}
                                className="rounded-xl bg-teal-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-teal-700 disabled:opacity-60"
                            >
                                {pwSaving ? "Updating..." : "Update Password"}
                            </button>
                        </form>
                    </div>
                </div>
            )}
        </DashboardLayout>
    );
}

export default ProfilePage;
