import { useEffect, useState } from "react";
import { getPublicSummary } from "../../services/childService";

function Stats() {
    const [summary, setSummary] = useState(null);

    useEffect(() => {
        let mounted = true;
        getPublicSummary()
            .then((data) => {
                if (mounted && data?.summary) {
                    setSummary(data.summary);
                }
            })
            .catch(() => {
                // Keep graceful fallback labels if API is offline
            });
        return () => {
            mounted = false;
        };
    }, []);

    const stats = [
        {
            value: summary ? String(summary.total_reports) : "—",
            label: "Total Reports Filed",
        },
        {
            value: summary ? String(summary.active_cases) : "—",
            label: "Active Missing Cases",
        },
        {
            value: summary ? String(summary.verified_cases) : "—",
            label: "Police-Verified Reports",
        },
        {
            value: summary ? String(summary.found_cases) : "—",
            label: "Children Reunited",
        },
    ];

    return (
        <section className="border-y border-slate-200 bg-white">
            <div className="mx-auto grid max-w-7xl grid-cols-2 divide-y divide-slate-200 md:grid-cols-4 md:divide-x md:divide-y-0">
                {stats.map((stat) => (
                    <div key={stat.label} className="px-6 py-8 text-center">
                        <p className="text-2xl font-bold text-slate-900 sm:text-3xl">
                            {stat.value}
                        </p>
                        <p className="mt-1.5 text-xs font-medium uppercase tracking-wider text-slate-500">
                            {stat.label}
                        </p>
                    </div>
                ))}
            </div>
        </section>
    );
}

export default Stats;