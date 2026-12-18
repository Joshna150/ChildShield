import { Link } from "react-router-dom";
import { ArrowRight, BellRing, CheckCircle2, Clock, ShieldCheck } from "lucide-react";
import useAuth from "../../hooks/useAuth";
import { getDashboardPath } from "../../utils/formatters";

function Hero() {
    const { user } = useAuth();
    const reportTarget = user
        ? user.role === "parent"
            ? "/report-child"
            : getDashboardPath(user.role)
        : "/report-child";

    return (
        <section className="border-b border-slate-200 bg-slate-900 text-white">
            <div className="mx-auto grid max-w-7xl items-center gap-12 px-4 py-16 sm:px-6 lg:grid-cols-12 lg:px-8 lg:py-20">
                <div className="lg:col-span-7">
                    <div className="inline-flex items-center gap-2 rounded-full border border-teal-500/30 bg-teal-500/10 px-3.5 py-1.5 text-xs font-semibold text-teal-300">
                        <span className="h-2 w-2 rounded-full bg-teal-400" />
                        Verified Public-Safety &amp; Alert Coordination Network
                    </div>

                    <h1 className="mt-5 text-3xl font-bold tracking-tight text-white sm:text-4xl lg:text-5xl">
                        Report Faster. Search Smarter.{" "}
                        <span className="text-teal-400">Reunite Sooner.</span>
                    </h1>

                    <p className="mt-5 max-w-2xl text-base leading-7 text-slate-300">
                        ChildShield connects parents, authorized law enforcement, and
                        administrators in a structured missing-child reporting workflow —
                        ensuring verified case tracking, sighting coordination, and instant
                        status alerts when every minute counts.
                    </p>

                    <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                        <Link
                            to={reportTarget}
                            className="inline-flex items-center justify-center gap-2 rounded-xl bg-red-600 px-6 py-3.5 text-sm font-semibold text-white transition hover:bg-red-700"
                        >
                            {user && user.role !== "parent"
                                ? "Open Operations Portal"
                                : "Report Missing Child"}
                            <ArrowRight className="h-4 w-4" />
                        </Link>

                        <Link
                            to={user ? getDashboardPath(user.role) : "/login"}
                            className="inline-flex items-center justify-center rounded-xl border border-slate-700 bg-slate-800 px-6 py-3.5 text-sm font-semibold text-slate-100 transition hover:bg-slate-700"
                        >
                            {user ? "Go to Dashboard" : "Authorized Portal Login"}
                        </Link>
                    </div>

                    <div className="mt-9 flex flex-wrap gap-x-6 gap-y-3 text-xs font-medium text-slate-300">
                        <span className="inline-flex items-center gap-2">
                            <ShieldCheck className="h-4 w-4 text-teal-400" />
                            Police-Verified Case Records
                        </span>
                        <span className="inline-flex items-center gap-2">
                            <BellRing className="h-4 w-4 text-teal-400" />
                            Real-Time Status Notifications
                        </span>
                        <span className="inline-flex items-center gap-2">
                            <Clock className="h-4 w-4 text-teal-400" />
                            Full Audit &amp; Timeline History
                        </span>
                    </div>
                </div>

                <div className="lg:col-span-5">
                    <div className="rounded-2xl border border-slate-700/80 bg-slate-800/80 p-6 shadow-xl">
                        <div className="flex items-center justify-between border-b border-slate-700 pb-4">
                            <div>
                                <p className="text-xs font-semibold uppercase tracking-wider text-teal-400">
                                    Coordination Workflow
                                </p>
                                <h2 className="mt-1 text-lg font-bold text-white">
                                    Structured Case Response
                                </h2>
                            </div>
                            <span className="rounded-full bg-teal-500/15 px-3 py-1 text-xs font-semibold text-teal-300">
                                Active System
                            </span>
                        </div>

                        <ul className="mt-5 space-y-4">
                            {[
                                {
                                    title: "1. Verified Incident Intake",
                                    desc: "Parents upload structured child details, photo evidence, and last-seen coordinates.",
                                },
                                {
                                    title: "2. Law Enforcement Review",
                                    desc: "Authorized police officers verify report authenticity and initiate investigation.",
                                },
                                {
                                    title: "3. Sighting & Timeline Tracking",
                                    desc: "Sightings and status updates are logged chronologically and pushed live.",
                                },
                            ].map((item) => (
                                <li
                                    key={item.title}
                                    className="flex items-start gap-3 rounded-xl border border-slate-700/70 bg-slate-900/60 p-3.5"
                                >
                                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-teal-400" />
                                    <div>
                                        <p className="text-sm font-semibold text-white">
                                            {item.title}
                                        </p>
                                        <p className="mt-0.5 text-xs leading-5 text-slate-400">
                                            {item.desc}
                                        </p>
                                    </div>
                                </li>
                            ))}
                        </ul>
                    </div>
                </div>
            </div>
        </section>
    );
}

export default Hero;