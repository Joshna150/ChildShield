import { useCallback, useEffect, useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import {
    Activity,
    Bell,
    Eye,
    FilePlus2,
    FileText,
    History,
    Home,
    LayoutDashboard,
    LogOut,
    Menu,
    ShieldCheck,
    User,
    Users,
    X,
} from "lucide-react";
import useAuth from "../hooks/useAuth";
import useSocket from "../hooks/useSocket";
import { getUnreadCount } from "../services/notificationService";
import StatusBadge from "../components/common/StatusBadge";

const ROLE_NAV = {
    parent: [
        { to: "/parent/dashboard", label: "Dashboard", icon: LayoutDashboard },
        { to: "/report-child", label: "Report Missing Child", icon: FilePlus2 },
        { to: "/parent/reports", label: "My Reports", icon: FileText },
        { to: "/notifications", label: "Notifications", icon: Bell },
        { to: "/profile", label: "Profile", icon: User },
    ],
    police: [
        { to: "/police/dashboard", label: "Dashboard", icon: LayoutDashboard },
        { to: "/police/reports", label: "All Reports", icon: FileText },
        { to: "/police/sightings", label: "Sighting Review", icon: Eye },
        { to: "/police/history", label: "Status History", icon: History },
        { to: "/notifications", label: "Notifications", icon: Bell },
        { to: "/profile", label: "Profile", icon: User },
    ],
    admin: [
        { to: "/admin/dashboard", label: "Admin Overview", icon: LayoutDashboard },
        { to: "/admin/users", label: "User Management", icon: Users },
        { to: "/admin/reports", label: "Report Monitoring", icon: FileText },
        { to: "/admin/activity", label: "Activity Log", icon: Activity },
        { to: "/notifications", label: "Notifications", icon: Bell },
        { to: "/profile", label: "Profile", icon: User },
    ],
};

function DashboardLayout({ title, subtitle, actions, children }) {
    const { user, logout } = useAuth();
    const navigate = useNavigate();
    const [sidebarOpen, setSidebarOpen] = useState(false);
    const [unreadCount, setUnreadCount] = useState(0);
    const [toastNotification, setToastNotification] = useState(null);

    const fetchUnread = useCallback(async () => {
        try {
            const data = await getUnreadCount();
            setUnreadCount(data.unread_count ?? 0);
        } catch {
            // Silent fallback when badge polling fails
        }
    }, []);

    useEffect(() => {
        let active = true;
        getUnreadCount()
            .then((data) => {
                if (active) setUnreadCount(data.unread_count ?? 0);
            })
            .catch(() => {});
        return () => {
            active = false;
        };
    }, []);

    useEffect(() => {
        const handleRefresh = () => fetchUnread();
        window.addEventListener("childshield:notifications-updated", handleRefresh);
        return () => {
            window.removeEventListener("childshield:notifications-updated", handleRefresh);
        };
    }, [fetchUnread]);

    useSocket({
        onNotification: (notif) => {
            setUnreadCount((c) => c + 1);
            setToastNotification(notif);
            setTimeout(() => {
                setToastNotification((curr) =>
                    curr?.id === notif?.id ? null : curr
                );
            }, 6000);
        },
    });

    const handleLogout = () => {
        logout();
        navigate("/login", { replace: true });
    };

    const navItems = ROLE_NAV[user?.role] || ROLE_NAV.parent;

    const renderNavLinks = (onNavigate) => (
        <nav className="flex-1 space-y-1 px-3 py-4" aria-label="Dashboard navigation">
            {navItems.map((item) => {
                const Icon = item.icon;
                return (
                    <NavLink
                        key={item.to}
                        to={item.to}
                        onClick={onNavigate}
                        className={({ isActive }) =>
                            `flex items-center justify-between rounded-lg px-3 py-2.5 text-sm font-medium transition ${
                                isActive
                                    ? "bg-teal-600 text-white"
                                    : "text-slate-300 hover:bg-slate-800 hover:text-white"
                            }`
                        }
                    >
                        <span className="flex items-center gap-3">
                            <Icon className="h-4 w-4 shrink-0" />
                            <span>{item.label}</span>
                        </span>
                        {item.to === "/notifications" && unreadCount > 0 && (
                            <span className="rounded-full bg-red-600 px-2 py-0.5 text-xs font-semibold text-white">
                                {unreadCount > 99 ? "99+" : unreadCount}
                            </span>
                        )}
                    </NavLink>
                );
            })}
        </nav>
    );

    return (
        <div className="min-h-screen bg-slate-50 lg:flex">
            {/* Desktop Sidebar */}
            <aside className="hidden w-64 shrink-0 flex-col bg-slate-900 text-white lg:flex">
                <div className="flex h-16 items-center gap-3 border-b border-slate-800 px-5">
                    <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-teal-600 text-white">
                        <ShieldCheck className="h-5 w-5" />
                    </div>
                    <div>
                        <Link to="/" className="text-sm font-bold tracking-tight text-white">
                            ChildShield AI
                        </Link>
                        <p className="text-[11px] text-slate-400">Safety Portal</p>
                    </div>
                </div>

                {renderNavLinks(undefined)}

                <div className="border-t border-slate-800 p-4">
                    <Link
                        to="/"
                        className="mb-2 flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium text-slate-300 hover:bg-slate-800 hover:text-white"
                    >
                        <Home className="h-4 w-4" />
                        Public Homepage
                    </Link>
                    <button
                        type="button"
                        onClick={handleLogout}
                        className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-xs font-semibold text-red-300 hover:bg-red-950/60 hover:text-red-200"
                    >
                        <LogOut className="h-4 w-4" />
                        Sign Out
                    </button>
                </div>
            </aside>

            {/* Mobile Drawer */}
            {sidebarOpen && (
                <div className="fixed inset-0 z-50 flex lg:hidden">
                    <div
                        className="fixed inset-0 bg-slate-900/60"
                        onClick={() => setSidebarOpen(false)}
                    />
                    <aside className="relative z-10 flex w-72 flex-col bg-slate-900 text-white">
                        <div className="flex h-16 items-center justify-between border-b border-slate-800 px-5">
                            <span className="font-bold">ChildShield AI</span>
                            <button
                                type="button"
                                onClick={() => setSidebarOpen(false)}
                                className="rounded-lg p-1.5 text-slate-300 hover:bg-slate-800"
                                aria-label="Close navigation"
                            >
                                <X className="h-5 w-5" />
                            </button>
                        </div>
                        {renderNavLinks(() => setSidebarOpen(false))}
                        <div className="border-t border-slate-800 p-4">
                            <button
                                type="button"
                                onClick={handleLogout}
                                className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm font-semibold text-red-300 hover:bg-red-950/60"
                            >
                                <LogOut className="h-4 w-4" />
                                Sign Out
                            </button>
                        </div>
                    </aside>
                </div>
            )}

            {/* Main Content Area */}
            <div className="flex min-w-0 flex-1 flex-col">
                <header className="sticky top-0 z-30 border-b border-slate-200 bg-white">
                    <div className="flex h-16 items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
                        <div className="flex items-center gap-3">
                            <button
                                type="button"
                                onClick={() => setSidebarOpen(true)}
                                className="rounded-lg border border-slate-200 p-2 text-slate-700 hover:bg-slate-100 lg:hidden"
                                aria-label="Open navigation"
                            >
                                <Menu className="h-5 w-5" />
                            </button>
                            <div className="min-w-0">
                                <h1 className="truncate text-lg font-bold text-slate-900">
                                    {title}
                                </h1>
                                {subtitle && (
                                    <p className="hidden truncate text-xs text-slate-500 sm:block">
                                        {subtitle}
                                    </p>
                                )}
                            </div>
                        </div>

                        <div className="flex items-center gap-3">
                            {actions}

                            <Link
                                to="/notifications"
                                className="relative rounded-lg border border-slate-200 p-2 text-slate-700 hover:bg-slate-100"
                                aria-label="Notifications"
                            >
                                <Bell className="h-5 w-5" />
                                {unreadCount > 0 && (
                                    <span className="absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-red-600 px-1 text-[10px] font-bold text-white">
                                        {unreadCount > 9 ? "9+" : unreadCount}
                                    </span>
                                )}
                            </Link>

                            <Link
                                to="/profile"
                                className="hidden items-center gap-2.5 rounded-lg border border-slate-200 px-3 py-1.5 hover:bg-slate-50 sm:flex"
                            >
                                <span className="text-xs font-semibold text-slate-800">
                                    {user?.full_name}
                                </span>
                                <StatusBadge status={user?.role} />
                            </Link>
                        </div>
                    </div>
                </header>

                {toastNotification && (
                    <div className="border-b border-teal-200 bg-teal-50 px-4 py-2.5 text-sm text-teal-900 sm:px-6 lg:px-8">
                        <div className="flex items-center justify-between gap-4">
                            <div className="flex items-center gap-2">
                                <Bell className="h-4 w-4 text-teal-700" />
                                <span className="font-semibold">
                                    {toastNotification.title}:
                                </span>
                                <span>{toastNotification.message}</span>
                            </div>
                            <button
                                type="button"
                                onClick={() => setToastNotification(null)}
                                className="text-xs font-semibold text-teal-800 hover:underline"
                            >
                                Dismiss
                            </button>
                        </div>
                    </div>
                )}

                <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 lg:px-8">
                    {children}
                </main>
            </div>
        </div>
    );
}

export default DashboardLayout;
