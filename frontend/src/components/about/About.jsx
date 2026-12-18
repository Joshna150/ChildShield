import { CheckCircle2, Lock, PhoneCall, ShieldCheck } from "lucide-react";

function About() {
    return (
        <section
            id="safety"
            className="scroll-mt-20 bg-white px-4 py-16 sm:px-6 lg:px-8"
        >
            <div className="mx-auto grid max-w-7xl gap-10 lg:grid-cols-2">
                <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-teal-700">
                        Trust, Verification &amp; Safety
                    </p>
                    <h2 className="mt-2 text-2xl font-bold text-slate-900 sm:text-3xl">
                        Designed for Accountability &amp; Child Protection
                    </h2>
                    <p className="mt-4 text-sm leading-6 text-slate-600">
                        ChildShield enforces strict separation between public parent
                        accounts, verified law-enforcement accounts, and system
                        administrators. Privileged police and admin accounts can only be
                        provisioned by authorized administrators.
                    </p>

                    <ul className="mt-6 space-y-3 text-sm text-slate-700">
                        <li className="flex items-start gap-2.5">
                            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-teal-600" />
                            <span>
                                Role-based access control protecting sensitive child and
                                family records.
                            </span>
                        </li>
                        <li className="flex items-start gap-2.5">
                            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-teal-600" />
                            <span>
                                Every status update and report verification requires an
                                authenticated officer action.
                            </span>
                        </li>
                        <li className="flex items-start gap-2.5">
                            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-teal-600" />
                            <span>
                                Encrypted passwords, signed JWT sessions, and validated file
                                uploads.
                            </span>
                        </li>
                    </ul>
                </div>

                <div className="space-y-4">
                    <div className="rounded-xl border border-red-200 bg-red-50 p-5">
                        <div className="flex items-start gap-3">
                            <PhoneCall className="mt-0.5 h-5 w-5 shrink-0 text-red-600" />
                            <div>
                                <h3 className="text-sm font-bold text-red-900">
                                    Immediate Emergency Guidance
                                </h3>
                                <p className="mt-1 text-sm leading-6 text-red-800">
                                    If a child is in immediate danger, contact your local
                                    emergency services (112 / 911 / 1098 Childline) right
                                    away alongside submitting a ChildShield report.
                                </p>
                            </div>
                        </div>
                    </div>

                    <div className="grid gap-4 sm:grid-cols-2">
                        <div className="rounded-xl border border-slate-200 bg-slate-50 p-5">
                            <ShieldCheck className="h-5 w-5 text-teal-700" />
                            <h3 className="mt-3 text-sm font-semibold text-slate-900">
                                Verified Authorities
                            </h3>
                            <p className="mt-1 text-xs leading-5 text-slate-600">
                                Police accounts are provisioned and monitored centrally by
                                system administrators.
                            </p>
                        </div>

                        <div className="rounded-xl border border-slate-200 bg-slate-50 p-5">
                            <Lock className="h-5 w-5 text-slate-800" />
                            <h3 className="mt-3 text-sm font-semibold text-slate-900">
                                Data Protection
                            </h3>
                            <p className="mt-1 text-xs leading-5 text-slate-600">
                                Parents can access only their own submitted reports and case
                                notifications.
                            </p>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
}

export default About;