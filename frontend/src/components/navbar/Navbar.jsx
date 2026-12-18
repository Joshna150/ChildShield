import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Menu, ShieldCheck, X } from "lucide-react";
import useAuth from "../../hooks/useAuth";
import { getDashboardPath } from "../../utils/formatters";

function Navbar() {
    const [menuOpen, setMenuOpen] = useState(false);
    const { user, logout } = useAuth();
    const navigate = useNavigate();

    const closeMenu = () => setMenuOpen(false);

    const handleLogout = () => {
        logout();
        closeMenu();
        navigate("/", { replace: true });
    };

    const dashboardPath = getDashboardPath(user?.role);

    return (
        <header className="sticky top-0 z-50 border-b border-slate-200 bg-white/95 backdrop-blur">
            <nav
                className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8"
                aria-label="Primary navigation"
            >
                <Link
                    to="/"
                    onClick={closeMenu}
                    className="flex items-center gap-3"
                >
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-900 text-teal-400">
                        <ShieldCheck className="h-5 w-5" />
                    </div>
                    <div>
                        <span className="block text-base font-bold leading-tight text-slate-900">
                            ChildShield AI
                        </span>
                        <span className="block text-[11px] font-medium text-teal-700">
                            Missing Child Alert Network
                        </span>
                    </div>
                </Link>

                <div className="hidden items-center gap-7 md:flex">
                    <a
                        href="/#how-it-works"
                        className="text-sm font-medium text-slate-600 transition hover:text-slate-900"
                    >
                        How It Works
                    </a>
                    <a
                        href="/#features"
                        className="text-sm font-medium text-slate-600 transition hover:text-slate-900"
                    >
                        Features
                    </a>
                    <a
                        href="/#safety"
                        className="text-sm font-medium text-slate-600 transition hover:text-slate-900"
                    >
                        Trust &amp; Safety
                    </a>
                    <a
                        href="/#contact"
                        className="text-sm font-medium text-slate-600 transition hover:text-slate-900"
                    >
                        Contact
                    </a>
                </div>

                <div className="hidden items-center gap-3 md:flex">
                    {user ? (
                        <>
                            <Link
                                to={dashboardPath}
                                className="rounded-lg px-3.5 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-100"
                            >
                                Dashboard
                            </Link>
                            {user.role === "parent" && (
                                <Link
                                    to="/report-child"
                                    className="rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-red-700"
                                >
                                    Report Missing Child
                                </Link>
                            )}
                            <button
                                type="button"
                                onClick={handleLogout}
                                className="rounded-lg border border-slate-300 px-3.5 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-100"
                            >
                                Logout
                            </button>
                        </>
                    ) : (
                        <>
                            <Link
                                to="/login"
                                className="rounded-lg px-3.5 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-100"
                            >
                                Login
                            </Link>
                            <Link
                                to="/register"
                                className="rounded-lg border border-slate-300 px-3.5 py-2 text-sm font-semibold text-slate-800 hover:bg-slate-100"
                            >
                                Register
                            </Link>
                            <Link
                                to="/report-child"
                                className="rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-red-700"
                            >
                                Report Missing Child
                            </Link>
                        </>
                    )}
                </div>

                <button
                    type="button"
                    onClick={() => setMenuOpen((prev) => !prev)}
                    className="rounded-lg border border-slate-200 p-2 text-slate-700 hover:bg-slate-100 md:hidden"
                    aria-label="Toggle navigation menu"
                    aria-expanded={menuOpen}
                >
                    {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
                </button>
            </nav>

            {menuOpen && (
                <div className="border-t border-slate-200 bg-white px-4 py-4 md:hidden">
                    <div className="flex flex-col space-y-2">
                        <a
                            href="/#how-it-works"
                            onClick={closeMenu}
                            className="rounded-lg px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
                        >
                            How It Works
                        </a>
                        <a
                            href="/#features"
                            onClick={closeMenu}
                            className="rounded-lg px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
                        >
                            Features
                        </a>
                        <a
                            href="/#safety"
                            onClick={closeMenu}
                            className="rounded-lg px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
                        >
                            Trust &amp; Safety
                        </a>
                        <a
                            href="/#contact"
                            onClick={closeMenu}
                            className="rounded-lg px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
                        >
                            Contact
                        </a>
                        <div className="border-t border-slate-200 pt-3">
                            {user ? (
                                <div className="flex flex-col space-y-2">
                                    <Link
                                        to={dashboardPath}
                                        onClick={closeMenu}
                                        className="rounded-lg bg-slate-900 px-4 py-2.5 text-center text-sm font-semibold text-white"
                                    >
                                        Go to Dashboard
                                    </Link>
                                    {user.role === "parent" && (
                                        <Link
                                            to="/report-child"
                                            onClick={closeMenu}
                                            className="rounded-lg bg-red-600 px-4 py-2.5 text-center text-sm font-semibold text-white"
                                        >
                                            Report Missing Child
                                        </Link>
                                    )}
                                    <button
                                        type="button"
                                        onClick={handleLogout}
                                        className="rounded-lg border border-slate-300 px-4 py-2.5 text-sm font-semibold text-slate-700"
                                    >
                                        Logout
                                    </button>
                                </div>
                            ) : (
                                <div className="flex flex-col space-y-2">
                                    <Link
                                        to="/login"
                                        onClick={closeMenu}
                                        className="rounded-lg border border-slate-300 px-4 py-2.5 text-center text-sm font-semibold text-slate-800"
                                    >
                                        Login
                                    </Link>
                                    <Link
                                        to="/register"
                                        onClick={closeMenu}
                                        className="rounded-lg bg-slate-900 px-4 py-2.5 text-center text-sm font-semibold text-white"
                                    >
                                        Register Parent Account
                                    </Link>
                                    <Link
                                        to="/report-child"
                                        onClick={closeMenu}
                                        className="rounded-lg bg-red-600 px-4 py-2.5 text-center text-sm font-semibold text-white"
                                    >
                                        Report Missing Child
                                    </Link>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            )}
        </header>
    );
}

export default Navbar;
