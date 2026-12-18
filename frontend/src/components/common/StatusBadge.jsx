import { formatStatusLabel } from "../../utils/formatters";

const STATUS_STYLES = {
    // Case statuses
    missing: "bg-red-50 text-red-700 border-red-200",
    under_investigation: "bg-amber-50 text-amber-800 border-amber-200",
    found: "bg-emerald-50 text-emerald-700 border-emerald-200",
    closed: "bg-slate-100 text-slate-700 border-slate-200",
    // Verification / Sighting statuses
    pending: "bg-amber-50 text-amber-800 border-amber-200",
    verified: "bg-teal-50 text-teal-700 border-teal-200",
    rejected: "bg-red-50 text-red-700 border-red-200",
    dismissed: "bg-slate-100 text-slate-600 border-slate-200",
    // Account states & roles
    active: "bg-emerald-50 text-emerald-700 border-emerald-200",
    inactive: "bg-red-50 text-red-700 border-red-200",
    parent: "bg-slate-100 text-slate-700 border-slate-200",
    police: "bg-teal-50 text-teal-800 border-teal-200",
    admin: "bg-slate-900 text-white border-slate-900",
};

function StatusBadge({ status, label }) {
    const key = String(status || "").toLowerCase();
    const style =
        STATUS_STYLES[key] || "bg-slate-100 text-slate-700 border-slate-200";

    return (
        <span
            className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold ${style}`}
        >
            {label || formatStatusLabel(status)}
        </span>
    );
}

export default StatusBadge;
