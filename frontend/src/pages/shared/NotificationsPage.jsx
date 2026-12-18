import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Bell, Check, CheckCheck } from "lucide-react";
import DashboardLayout from "../../layouts/DashboardLayout";
import useAuth from "../../hooks/useAuth";
import useSocket from "../../hooks/useSocket";
import {
    getNotifications,
    markAllNotificationsRead,
    markNotificationRead,
} from "../../services/notificationService";
import {
    EmptyState,
    ErrorAlert,
    LoadingState,
    SuccessAlert,
} from "../../components/common/StateFeedback";
import { formatDateTime } from "../../utils/formatters";

function NotificationsPage() {
    const { user } = useAuth();
    const [notifications, setNotifications] = useState([]);
    const [filter, setFilter] = useState("all");
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [message, setMessage] = useState("");

    const loadNotifications = useCallback(async () => {
        try {
            setError("");
            const data = await getNotifications();
            setNotifications(data.notifications || []);
        } catch (err) {
            setError(
                err.response?.data?.message || "Failed to load notifications."
            );
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        let active = true;
        getNotifications()
            .then((data) => {
                if (active) setNotifications(data.notifications || []);
            })
            .catch((err) => {
                if (active) {
                    setError(
                        err.response?.data?.message || "Failed to load notifications."
                    );
                }
            })
            .finally(() => {
                if (active) setLoading(false);
            });
        return () => {
            active = false;
        };
    }, []);

    useSocket({
        onNotification: (newNotif) => {
            setNotifications((prev) => [newNotif, ...prev]);
        },
    });

    const handleMarkRead = async (id) => {
        try {
            await markNotificationRead(id);
            setNotifications((prev) =>
                prev.map((n) => (n.id === id ? { ...n, is_read: true } : n))
            );
            window.dispatchEvent(new CustomEvent("childshield:notifications-updated"));
        } catch (err) {
            setError(
                err.response?.data?.message || "Could not mark notification as read."
            );
        }
    };

    const handleMarkAllRead = async () => {
        try {
            await markAllNotificationsRead();
            setNotifications((prev) => prev.map((n) => ({ ...n, is_read: true })));
            setMessage("All notifications marked as read.");
            window.dispatchEvent(new CustomEvent("childshield:notifications-updated"));
        } catch (err) {
            setError(
                err.response?.data?.message ||
                    "Could not mark all notifications as read."
            );
        }
    };

    const filtered =
        filter === "unread"
            ? notifications.filter((n) => !n.is_read)
            : notifications;

    const unreadCount = notifications.filter((n) => !n.is_read).length;

    const getReportLink = (reportId) => {
        if (!reportId) return null;
        if (user?.role === "police" || user?.role === "admin") {
            return `/police/reports/${reportId}`;
        }
        return `/parent/reports/${reportId}`;
    };

    return (
        <DashboardLayout
            title="Notifications"
            subtitle="Real-time alerts, verification updates, and case status notices"
            actions={
                unreadCount > 0 ? (
                    <button
                        type="button"
                        onClick={handleMarkAllRead}
                        className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-3 py-2 text-xs font-semibold text-white hover:bg-slate-800"
                    >
                        <CheckCheck className="h-4 w-4" />
                        Mark all read
                    </button>
                ) : null
            }
        >
            <div className="space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="inline-flex rounded-xl border border-slate-200 bg-white p-1">
                        <button
                            type="button"
                            onClick={() => setFilter("all")}
                            className={`rounded-lg px-3.5 py-1.5 text-xs font-semibold ${
                                filter === "all"
                                    ? "bg-slate-900 text-white"
                                    : "text-slate-600 hover:text-slate-900"
                            }`}
                        >
                            All ({notifications.length})
                        </button>
                        <button
                            type="button"
                            onClick={() => setFilter("unread")}
                            className={`rounded-lg px-3.5 py-1.5 text-xs font-semibold ${
                                filter === "unread"
                                    ? "bg-slate-900 text-white"
                                    : "text-slate-600 hover:text-slate-900"
                            }`}
                        >
                            Unread ({unreadCount})
                        </button>
                    </div>
                </div>

                <ErrorAlert message={error} onRetry={loadNotifications} />
                <SuccessAlert message={message} />

                {loading && <LoadingState message="Loading notifications..." />}

                {!loading && filtered.length === 0 && (
                    <EmptyState
                        title={
                            filter === "unread"
                                ? "No unread notifications"
                                : "No notifications yet"
                        }
                        description="Alerts for submitted reports, police verifications, sightings, and status updates appear here."
                    />
                )}

                {!loading && filtered.length > 0 && (
                    <div className="space-y-3">
                        {filtered.map((notif) => {
                            const reportLink = getReportLink(notif.child_report_id);
                            return (
                                <div
                                    key={notif.id}
                                    className={`flex flex-col justify-between gap-4 rounded-xl border p-4 sm:flex-row sm:items-center ${
                                        notif.is_read
                                            ? "border-slate-200 bg-white"
                                            : "border-teal-300 bg-teal-50/40"
                                    }`}
                                >
                                    <div className="flex items-start gap-3">
                                        <div
                                            className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${
                                                notif.is_read
                                                    ? "bg-slate-100 text-slate-500"
                                                    : "bg-teal-600 text-white"
                                            }`}
                                        >
                                            <Bell className="h-4 w-4" />
                                        </div>
                                        <div>
                                            <div className="flex flex-wrap items-center gap-2">
                                                <h3 className="text-sm font-semibold text-slate-900">
                                                    {notif.title}
                                                </h3>
                                                {!notif.is_read && (
                                                    <span className="rounded-full bg-teal-600 px-2 py-0.5 text-[10px] font-bold uppercase text-white">
                                                        New
                                                    </span>
                                                )}
                                            </div>
                                            <p className="mt-1 text-sm text-slate-600">
                                                {notif.message}
                                            </p>
                                            <p className="mt-1.5 text-xs text-slate-400">
                                                {formatDateTime(notif.created_at)}
                                            </p>
                                        </div>
                                    </div>

                                    <div className="flex shrink-0 items-center gap-2">
                                        {reportLink && (
                                            <Link
                                                to={reportLink}
                                                className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                                            >
                                                View Report
                                            </Link>
                                        )}
                                        {!notif.is_read && (
                                            <button
                                                type="button"
                                                onClick={() => handleMarkRead(notif.id)}
                                                className="inline-flex items-center gap-1 rounded-lg bg-teal-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-teal-700"
                                            >
                                                <Check className="h-3.5 w-3.5" />
                                                Mark Read
                                            </button>
                                        )}
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>
        </DashboardLayout>
    );
}

export default NotificationsPage;
