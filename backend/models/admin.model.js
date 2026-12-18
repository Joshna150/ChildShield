const pool = require("../config/db");

const getAdminDashboardStats = async () => {
    const userStatsQuery = `
        SELECT
            COUNT(*)::int AS total_users,
            COUNT(*) FILTER (WHERE role = 'parent')::int AS total_parents,
            COUNT(*) FILTER (WHERE role = 'police')::int AS total_police,
            COUNT(*) FILTER (WHERE role = 'admin')::int AS total_admins,
            COUNT(*) FILTER (WHERE is_active = TRUE)::int AS active_users,
            COUNT(*) FILTER (WHERE is_active = FALSE)::int AS inactive_users
        FROM users;
    `;

    const reportStatsQuery = `
        SELECT
            COUNT(*)::int AS total_reports,
            COUNT(*) FILTER (WHERE status = 'missing')::int AS missing_cases,
            COUNT(*) FILTER (WHERE status = 'under_investigation')::int AS under_investigation_cases,
            COUNT(*) FILTER (WHERE status = 'found')::int AS found_cases,
            COUNT(*) FILTER (WHERE status = 'closed')::int AS closed_cases,
            COUNT(*) FILTER (WHERE verification_status = 'pending')::int AS pending_verification,
            COUNT(*) FILTER (WHERE verification_status = 'verified')::int AS verified_reports,
            COUNT(*) FILTER (WHERE created_at >= NOW() - INTERVAL '7 days')::int AS recent_reports
        FROM missing_children;
    `;

    const sightingStatsQuery = `
        SELECT
            COUNT(*)::int AS total_sightings,
            COUNT(*) FILTER (WHERE status = 'pending')::int AS pending_sightings,
            COUNT(*) FILTER (WHERE status = 'verified')::int AS verified_sightings
        FROM sightings;
    `;

    const [usersRes, reportsRes, sightingsRes] = await Promise.all([
        pool.query(userStatsQuery),
        pool.query(reportStatsQuery),
        pool.query(sightingStatsQuery)
    ]);

    return {
        users: usersRes.rows[0],
        reports: reportsRes.rows[0],
        sightings: sightingsRes.rows[0]
    };
};

const getAdminActivity = async (limit = 25) => {
    const safeLimit = Math.min(Math.max(parseInt(limit, 10) || 25, 1), 100);

    const statusEventsQuery = `
        SELECT
            'status_change' AS event_type,
            h.id AS event_id,
            h.child_report_id,
            mc.child_name,
            h.old_status,
            h.new_status,
            h.notes,
            u.full_name AS actor_name,
            u.role AS actor_role,
            h.changed_at AS occurred_at
        FROM child_status_history h
        JOIN missing_children mc ON h.child_report_id = mc.id
        LEFT JOIN users u ON h.changed_by = u.id
        ORDER BY h.changed_at DESC
        LIMIT $1;
    `;

    const recentUsersQuery = `
        SELECT
            'user_registered' AS event_type,
            id AS event_id,
            full_name AS actor_name,
            email,
            role AS actor_role,
            is_active,
            created_at AS occurred_at
        FROM users
        ORDER BY created_at DESC
        LIMIT $1;
    `;

    const [statusRes, usersRes] = await Promise.all([
        pool.query(statusEventsQuery, [safeLimit]),
        pool.query(recentUsersQuery, [safeLimit])
    ]);

    const combined = [...statusRes.rows, ...usersRes.rows].sort(
        (a, b) => new Date(b.occurred_at) - new Date(a.occurred_at)
    );

    return combined.slice(0, safeLimit);
};

module.exports = {
    getAdminDashboardStats,
    getAdminActivity
};
