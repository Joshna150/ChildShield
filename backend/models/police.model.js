const pool = require("../config/db");
const {
    buildChildFilterConditions,
    getChildReportById,
    updateChildStatus
} = require("./child.model");

const getPoliceDashboardStats = async () => {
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
            COUNT(*) FILTER (WHERE status = 'pending')::int AS pending_sightings
        FROM sightings;
    `;

    const [reportRes, sightingRes] = await Promise.all([
        pool.query(reportStatsQuery),
        pool.query(sightingStatsQuery)
    ]);

    return {
        ...reportRes.rows[0],
        ...sightingRes.rows[0]
    };
};

const getPoliceReports = async (filters = {}) => {
    const { page = 1, limit = 10 } = filters;

    const pageNumber = Math.max(parseInt(page, 10) || 1, 1);
    const limitNumber = Math.min(Math.max(parseInt(limit, 10) || 10, 1), 100);
    const offset = (pageNumber - 1) * limitNumber;

    const { whereClause, values } = buildChildFilterConditions(filters);

    const countQuery = `
        SELECT COUNT(*)::int AS total
        FROM missing_children mc
        ${whereClause};
    `;

    const dataValues = [...values, limitNumber, offset];
    const dataQuery = `
        SELECT
            mc.*,
            u.full_name AS reporter_name,
            v.full_name AS verified_by_name,
            (
                SELECT COUNT(*)::int
                FROM sightings s
                WHERE s.child_report_id = mc.id
            ) AS sightings_count
        FROM missing_children mc
        LEFT JOIN users u ON mc.reported_by = u.id
        LEFT JOIN users v ON mc.verified_by = v.id
        ${whereClause}
        ORDER BY mc.created_at DESC
        LIMIT $${dataValues.length - 1}
        OFFSET $${dataValues.length};
    `;

    const [countResult, dataResult] = await Promise.all([
        pool.query(countQuery, values),
        pool.query(dataQuery, dataValues)
    ]);

    const total = Number(countResult.rows[0].total);
    const totalPages = Math.ceil(total / limitNumber);

    return {
        reports: dataResult.rows,
        pagination: {
            page: pageNumber,
            limit: limitNumber,
            total,
            total_pages: totalPages
        }
    };
};

const getPoliceReportById = async (id) => {
    return getChildReportById(id);
};

const updatePoliceReportStatus = async (id, status, changedBy, notes = null) => {
    return updateChildStatus(id, status, changedBy, notes);
};

module.exports = {
    getPoliceDashboardStats,
    getPoliceReports,
    getPoliceReportById,
    updatePoliceReportStatus
};