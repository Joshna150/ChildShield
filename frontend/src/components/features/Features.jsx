import {
    Bell,
    Clock,
    FileCheck2,
    MapPin,
    ShieldAlert,
    Users,
} from "lucide-react";

function Features() {
    const features = [
        {
            title: "Structured Incident Reporting",
            description:
                "Capture child details, verified photographs, descriptions, and last-seen timestamps in a standardized format.",
            icon: FileCheck2,
        },
        {
            title: "Location & Coordinate Context",
            description:
                "Attach last-seen addresses and optional GPS coordinates so responding teams have clear geographic context.",
            icon: MapPin,
        },
        {
            title: "Law Enforcement Verification",
            description:
                "Authorized police officers review incoming reports, mark cases as verified, and manage investigation status.",
            icon: ShieldAlert,
        },
        {
            title: "Sighting Intake & Review",
            description:
                "Sighting submissions are linked directly to cases and queued for police verification before action.",
            icon: Users,
        },
        {
            title: "Chronological Status History",
            description:
                "Every status change is recorded in an immutable PostgreSQL audit trail with timestamps and officer attribution.",
            icon: Clock,
        },
        {
            title: "Real-Time Alert Delivery",
            description:
                "Socket.IO and persistent notifications keep parents and police informed immediately on updates.",
            icon: Bell,
        },
    ];

    return (
        <section
            id="features"
            className="scroll-mt-20 bg-white px-4 py-16 sm:px-6 lg:px-8"
        >
            <div className="mx-auto max-w-7xl">
                <div className="max-w-2xl">
                    <p className="text-xs font-semibold uppercase tracking-wider text-teal-700">
                        Platform Capabilities
                    </p>
                    <h2 className="mt-2 text-2xl font-bold text-slate-900 sm:text-3xl">
                        Built for Reliable Case Coordination
                    </h2>
                    <p className="mt-3 text-sm leading-6 text-slate-600">
                        Every workflow is backed by role-based access control, PostgreSQL
                        transactional integrity, and auditable status updates.
                    </p>
                </div>

                <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                    {features.map((feature) => {
                        const Icon = feature.icon;
                        return (
                            <div
                                key={feature.title}
                                className="rounded-xl border border-slate-200 bg-slate-50/50 p-6"
                            >
                                <div className="inline-flex h-10 w-10 items-center justify-center rounded-lg bg-slate-900 text-teal-400">
                                    <Icon className="h-5 w-5" />
                                </div>
                                <h3 className="mt-4 text-base font-semibold text-slate-900">
                                    {feature.title}
                                </h3>
                                <p className="mt-2 text-sm leading-6 text-slate-600">
                                    {feature.description}
                                </p>
                            </div>
                        );
                    })}
                </div>
            </div>
        </section>
    );
}

export default Features;