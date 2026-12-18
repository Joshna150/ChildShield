import { useCallback, useEffect, useState } from "react";
import { ChevronLeft, ChevronRight, Search, UserPlus } from "lucide-react";
import DashboardLayout from "../../layouts/DashboardLayout";
import useAuth from "../../hooks/useAuth";
import {
    createAdminUser,
    getAdminUsers,
    updateUserRole,
    updateUserStatus,
} from "../../services/adminService";
import StatusBadge from "../../components/common/StatusBadge";
import {
    EmptyState,
    ErrorAlert,
    LoadingState,
    SuccessAlert,
} from "../../components/common/StateFeedback";
import { formatDate } from "../../utils/formatters";

function AdminUsers() {
    const { user: currentUser } = useAuth();
    const [filters, setFilters] = useState({
        search: "",
        role: "",
        is_active: "",
        page: 1,
        limit: 10,
    });

    const [users, setUsers] = useState([]);
    const [pagination, setPagination] = useState({
        page: 1,
        total: 0,
        total_pages: 1,
    });
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [message, setMessage] = useState("");

    const [showCreate, setShowCreate] = useState(false);
    const [createForm, setCreateForm] = useState({
        full_name: "",
        email: "",
        phone: "",
        password: "",
        role: "police",
    });
    const [creating, setCreating] = useState(false);
    const [busyUserId, setBusyUserId] = useState(null);

    const loadUsers = useCallback(async () => {
        try {
            setLoading(true);
            setError("");
            const data = await getAdminUsers(filters);
            setUsers(data.users || []);
            setPagination(
                data.pagination || { page: 1, total: 0, total_pages: 1 }
            );
        } catch (err) {
            setError(err.response?.data?.message || "Failed to load users.");
        } finally {
            setLoading(false);
        }
    }, [filters]);

    useEffect(() => {
        loadUsers();
    }, [loadUsers]);

    const handleCreateUser = async (e) => {
        e.preventDefault();
        setError("");
        setMessage("");

        if (createForm.password.length < 8) {
            setError("Password must be at least 8 characters long.");
            return;
        }

        try {
            setCreating(true);
            const res = await createAdminUser({
                ...createForm,
                full_name: createForm.full_name.trim(),
                email: createForm.email.trim(),
                phone: createForm.phone.trim() || undefined,
            });
            setMessage(res.message || "Account created successfully.");
            setCreateForm({
                full_name: "",
                email: "",
                phone: "",
                password: "",
                role: "police",
            });
            setShowCreate(false);
            loadUsers();
        } catch (err) {
            setError(
                err.response?.data?.message || "Failed to create account."
            );
        } finally {
            setCreating(false);
        }
    };

    const handleToggleStatus = async (targetUser) => {
        setError("");
        setMessage("");
        try {
            setBusyUserId(targetUser.id);
            const res = await updateUserStatus(
                targetUser.id,
                !targetUser.is_active
            );
            setUsers((prev) =>
                prev.map((u) => (u.id === targetUser.id ? res.user : u))
            );
            setMessage(res.message);
        } catch (err) {
            setError(
                err.response?.data?.message || "Failed to update account status."
            );
        } finally {
            setBusyUserId(null);
        }
    };

    const handleRoleChange = async (targetUser, newRole) => {
        if (newRole === targetUser.role) return;
        setError("");
        setMessage("");
        try {
            setBusyUserId(targetUser.id);
            const res = await updateUserRole(targetUser.id, newRole);
            setUsers((prev) =>
                prev.map((u) => (u.id === targetUser.id ? res.user : u))
            );
            setMessage(res.message);
        } catch (err) {
            setError(
                err.response?.data?.message || "Failed to update user role."
            );
        } finally {
            setBusyUserId(null);
        }
    };

    return (
        <DashboardLayout
            title="User & Police Account Management"
            subtitle="Provision police accounts, manage roles, and control account status"
            actions={
                <button
                    type="button"
                    onClick={() => setShowCreate((prev) => !prev)}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-teal-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-teal-700"
                >
                    <UserPlus className="h-4 w-4" />
                    {showCreate ? "Close Form" : "Provision Account"}
                </button>
            }
        >
            <div className="space-y-5">
                <ErrorAlert message={error} onRetry={loadUsers} />
                <SuccessAlert message={message} />

                {showCreate && (
                    <form
                        onSubmit={handleCreateUser}
                        className="rounded-xl border border-slate-200 bg-white p-6"
                    >
                        <h2 className="text-base font-bold text-slate-900">
                            Create Privileged or Standard Account
                        </h2>
                        <p className="mt-1 text-xs text-slate-500">
                            Only administrators can provision Police and Admin accounts.
                        </p>

                        <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                            <div>
                                <label className="mb-1 block text-xs font-semibold text-slate-700">
                                    Full Name <span className="text-red-600">*</span>
                                </label>
                                <input
                                    type="text"
                                    value={createForm.full_name}
                                    onChange={(e) =>
                                        setCreateForm((p) => ({
                                            ...p,
                                            full_name: e.target.value,
                                        }))
                                    }
                                    required
                                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-teal-600 focus:outline-none"
                                />
                            </div>

                            <div>
                                <label className="mb-1 block text-xs font-semibold text-slate-700">
                                    Email <span className="text-red-600">*</span>
                                </label>
                                <input
                                    type="email"
                                    value={createForm.email}
                                    onChange={(e) =>
                                        setCreateForm((p) => ({ ...p, email: e.target.value }))
                                    }
                                    required
                                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-teal-600 focus:outline-none"
                                />
                            </div>

                            <div>
                                <label className="mb-1 block text-xs font-semibold text-slate-700">
                                    Phone
                                </label>
                                <input
                                    type="tel"
                                    value={createForm.phone}
                                    onChange={(e) =>
                                        setCreateForm((p) => ({ ...p, phone: e.target.value }))
                                    }
                                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-teal-600 focus:outline-none"
                                />
                            </div>

                            <div>
                                <label className="mb-1 block text-xs font-semibold text-slate-700">
                                    Initial Password <span className="text-red-600">*</span>
                                </label>
                                <input
                                    type="password"
                                    value={createForm.password}
                                    onChange={(e) =>
                                        setCreateForm((p) => ({
                                            ...p,
                                            password: e.target.value,
                                        }))
                                    }
                                    placeholder="Minimum 8 characters"
                                    required
                                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-teal-600 focus:outline-none"
                                />
                            </div>

                            <div>
                                <label className="mb-1 block text-xs font-semibold text-slate-700">
                                    Role <span className="text-red-600">*</span>
                                </label>
                                <select
                                    value={createForm.role}
                                    onChange={(e) =>
                                        setCreateForm((p) => ({ ...p, role: e.target.value }))
                                    }
                                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-teal-600 focus:outline-none"
                                >
                                    <option value="police">Police Officer</option>
                                    <option value="admin">Administrator</option>
                                    <option value="parent">Parent</option>
                                </select>
                            </div>

                            <div className="flex items-end">
                                <button
                                    type="submit"
                                    disabled={creating}
                                    className="w-full rounded-lg bg-slate-900 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-800 disabled:opacity-60"
                                >
                                    {creating ? "Creating..." : "Create Account"}
                                </button>
                            </div>
                        </div>
                    </form>
                )}

                {/* Search & Filters */}
                <div className="grid gap-3 rounded-xl border border-slate-200 bg-white p-4 sm:grid-cols-4">
                    <div className="relative sm:col-span-2">
                        <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                        <input
                            type="text"
                            value={filters.search}
                            onChange={(e) =>
                                setFilters((p) => ({
                                    ...p,
                                    search: e.target.value,
                                    page: 1,
                                }))
                            }
                            placeholder="Search name or email..."
                            className="w-full rounded-lg border border-slate-300 py-2 pl-9 pr-3 text-sm focus:border-teal-600 focus:outline-none"
                        />
                    </div>

                    <select
                        value={filters.role}
                        onChange={(e) =>
                            setFilters((p) => ({ ...p, role: e.target.value, page: 1 }))
                        }
                        className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-teal-600 focus:outline-none"
                        aria-label="Filter by role"
                    >
                        <option value="">All Roles</option>
                        <option value="parent">Parent</option>
                        <option value="police">Police</option>
                        <option value="admin">Admin</option>
                    </select>

                    <select
                        value={filters.is_active}
                        onChange={(e) =>
                            setFilters((p) => ({
                                ...p,
                                is_active: e.target.value,
                                page: 1,
                            }))
                        }
                        className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-teal-600 focus:outline-none"
                        aria-label="Filter by account status"
                    >
                        <option value="">All Account States</option>
                        <option value="true">Active Only</option>
                        <option value="false">Inactive Only</option>
                    </select>
                </div>

                {loading ? (
                    <LoadingState message="Loading user accounts..." />
                ) : users.length === 0 ? (
                    <EmptyState
                        title="No users match the filter"
                        description="Try clearing search or role filters."
                    />
                ) : (
                    <>
                        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
                            <div className="overflow-x-auto">
                                <table className="w-full text-left text-sm">
                                    <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase tracking-wider text-slate-500">
                                        <tr>
                                            <th className="px-4 py-3">User</th>
                                            <th className="px-4 py-3">Phone</th>
                                            <th className="px-4 py-3">Role</th>
                                            <th className="px-4 py-3">Status</th>
                                            <th className="px-4 py-3">Joined</th>
                                            <th className="px-4 py-3 text-right">Controls</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-slate-100">
                                        {users.map((u) => {
                                            const isSelf = u.id === currentUser?.id;
                                            return (
                                                <tr key={u.id}>
                                                    <td className="px-4 py-3.5">
                                                        <p className="font-semibold text-slate-900">
                                                            {u.full_name}
                                                            {isSelf && (
                                                                <span className="ml-2 text-xs text-teal-700">
                                                                    (You)
                                                                </span>
                                                            )}
                                                        </p>
                                                        <p className="text-xs text-slate-500">
                                                            {u.email}
                                                        </p>
                                                    </td>
                                                    <td className="px-4 py-3.5 text-xs text-slate-600">
                                                        {u.phone || "—"}
                                                    </td>
                                                    <td className="px-4 py-3.5">
                                                        <select
                                                            value={u.role}
                                                            disabled={isSelf || busyUserId === u.id}
                                                            onChange={(e) =>
                                                                handleRoleChange(u, e.target.value)
                                                            }
                                                            className="rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-xs font-semibold text-slate-800 disabled:opacity-60"
                                                            aria-label={`Change role for ${u.full_name}`}
                                                        >
                                                            <option value="parent">Parent</option>
                                                            <option value="police">Police</option>
                                                            <option value="admin">Admin</option>
                                                        </select>
                                                    </td>
                                                    <td className="px-4 py-3.5">
                                                        <StatusBadge
                                                            status={
                                                                u.is_active ? "active" : "inactive"
                                                            }
                                                        />
                                                    </td>
                                                    <td className="px-4 py-3.5 text-xs text-slate-500">
                                                        {formatDate(u.created_at)}
                                                    </td>
                                                    <td className="px-4 py-3.5 text-right">
                                                        <button
                                                            type="button"
                                                            disabled={isSelf || busyUserId === u.id}
                                                            onClick={() => handleToggleStatus(u)}
                                                            className={`rounded-lg px-3 py-1.5 text-xs font-semibold disabled:cursor-not-allowed disabled:opacity-50 ${
                                                                u.is_active
                                                                    ? "border border-red-300 bg-red-50 text-red-700 hover:bg-red-100"
                                                                    : "bg-teal-600 text-white hover:bg-teal-700"
                                                            }`}
                                                        >
                                                            {u.is_active ? "Deactivate" : "Activate"}
                                                        </button>
                                                    </td>
                                                </tr>
                                            );
                                        })}
                                    </tbody>
                                </table>
                            </div>
                        </div>

                        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3 text-xs text-slate-600">
                            <span>
                                Page <strong>{pagination.page}</strong> of{" "}
                                <strong>{Math.max(pagination.total_pages, 1)}</strong> (
                                {pagination.total} users)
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

export default AdminUsers;
