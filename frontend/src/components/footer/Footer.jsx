import { Link } from "react-router-dom";
import { Mail, MapPin, Phone, ShieldCheck } from "lucide-react";

function Footer() {
    return (
        <footer
            id="contact"
            className="scroll-mt-20 border-t border-slate-200 bg-slate-950 text-slate-300"
        >
            <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
                <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-4">
                    <div className="lg:col-span-2">
                        <Link to="/" className="inline-flex items-center gap-3">
                            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-teal-600 text-white">
                                <ShieldCheck className="h-5 w-5" />
                            </div>
                            <div>
                                <span className="block text-base font-bold text-white">
                                    ChildShield AI
                                </span>
                                <span className="block text-xs text-teal-400">
                                    Missing Child Reporting &amp; Alert Network
                                </span>
                            </div>
                        </Link>

                        <p className="mt-4 max-w-md text-sm leading-6 text-slate-400">
                            A coordinated public-safety reporting platform connecting
                            parents, law enforcement, and administrators.
                        </p>

                        <p className="mt-3 text-sm font-semibold text-white">
                            Report Faster. Search Smarter. Reunite Sooner.
                        </p>
                    </div>

                    <div>
                        <h3 className="text-xs font-semibold uppercase tracking-wider text-white">
                            Navigation
                        </h3>
                        <ul className="mt-4 space-y-2.5 text-sm">
                            <li>
                                <Link to="/" className="hover:text-white">
                                    Home
                                </Link>
                            </li>
                            <li>
                                <a href="/#how-it-works" className="hover:text-white">
                                    How It Works
                                </a>
                            </li>
                            <li>
                                <a href="/#features" className="hover:text-white">
                                    Features
                                </a>
                            </li>
                            <li>
                                <a href="/#safety" className="hover:text-white">
                                    Trust &amp; Safety
                                </a>
                            </li>
                            <li>
                                <Link to="/login" className="hover:text-white">
                                    Portal Login
                                </Link>
                            </li>
                        </ul>
                    </div>

                    <div>
                        <h3 className="text-xs font-semibold uppercase tracking-wider text-white">
                            Support &amp; Contact
                        </h3>
                        <ul className="mt-4 space-y-3 text-sm text-slate-400">
                            <li className="flex items-center gap-2">
                                <Phone className="h-4 w-4 text-teal-400" />
                                <span>Emergency Helpline: 112 / 1098</span>
                            </li>
                            <li className="flex items-center gap-2">
                                <Mail className="h-4 w-4 text-teal-400" />
                                <span>support@childshield.local</span>
                            </li>
                            <li className="flex items-center gap-2">
                                <MapPin className="h-4 w-4 text-teal-400" />
                                <span>24/7 Incident Coordination Desk</span>
                            </li>
                        </ul>
                    </div>
                </div>

                <div className="mt-10 flex flex-col items-start justify-between gap-3 border-t border-slate-800 pt-6 text-xs text-slate-500 sm:flex-row sm:items-center">
                    <p>© 2026 ChildShield AI. Built for child safety &amp; rapid coordination.</p>
                    <div className="flex items-center gap-2">
                        <span className="h-2 w-2 rounded-full bg-teal-500" />
                        <span className="text-slate-400">Alert Network Operational</span>
                    </div>
                </div>
            </div>
        </footer>
    );
}

export default Footer;