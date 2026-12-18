const pool = require("../config/db");

const createSighting = async ({
    child_report_id,
    reported_by,
    sighting_location,
    sighting_date,
    description,
    contact_info,
    latitude,
    longitude
}) => {
    const query = `
        INSERT INTO sightings (
            child_report_id,
            reported_by,
            sighting_location,
            sighting_date,
            description,
            contact_info,
            latitude,
            longitude
        )
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
        RETURNING *;
    `;

    const result = await pool.query(query, [
        child_report_id,
        reported_by,
        sighting_location,
        sighting_date,
        description || null,
        contact_info || null,
        latitude ?? null,
        longitude ?? null
    ]);

    return result.rows[0];
};

const getSightingsByReportId = async (childReportId) => {
    const query = `
        SELECT
            s.*,
            u.full_name AS reporter_name,
            u.role AS reporter_role,
            r.full_name AS reviewed_by_name
        FROM sightings s
        LEFT JOIN users u ON s.reported_by = u.id
        LEFT JOIN users r ON s.reviewed_by = r.id
        WHERE s.child_report_id = $1
        ORDER BY s.created_at DESC;
    `;

    const result = await pool.query(query, [childReportId]);
    return result.rows;
};

const getSightingById = async (id) => {
    const query = `
        SELECT
            s.*,
            mc.child_name,
            mc.reported_by AS report_owner_id,
            u.full_name AS reporter_name,
            r.full_name AS reviewed_by_name
        FROM sightings s
        JOIN missing_children mc ON s.child_report_id = mc.id
        LEFT JOIN users u ON s.reported_by = u.id
        LEFT JOIN users r ON s.reviewed_by = r.id
        WHERE s.id = $1;
    `;
    const result = await pool.query(query, [id]);
    return result.rows[0];
};

const getAllSightings = async ({ status, child_report_id, page = 1, limit = 20 } = {}) => {
    const pageNumber = Math.max(parseInt(page, 10) || 1, 1);
    const limitNumber = Math.min(Math.max(parseInt(limit, 10) || 20, 1), 100);
    const offset = (pageNumber - 1) * limitNumber;

    const conditions = [];
    const values = [];

    if (status) {
        values.push(status);
        conditions.push(`s.status = $${values.length}`);
    }

    if (child_report_id) {
        values.push(Number(child_report_id));
        conditions.push(`s.child_report_id = $${values.length}`);
    }

    const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(" AND ")}` : "";

    const countResult = await pool.query(
        `SELECT COUNT(*)::int AS total FROM sightings s ${whereClause};`,
        values
    );
    const total = Number(countResult.rows[0].total);

    const dataValues = [...values, limitNumber, offset];
    const dataQuery = `
        SELECT
            s.*,
            mc.child_name,
            mc.status AS report_status,
            u.full_name AS reporter_name,
            r.full_name AS reviewed_by_name
        FROM sightings s
        JOIN missing_children mc ON s.child_report_id = mc.id
        LEFT JOIN users u ON s.reported_by = u.id
        LEFT JOIN users r ON s.reviewed_by = r.id
        ${whereClause}
        ORDER BY s.created_at DESC
        LIMIT $${dataValues.length - 1}
        OFFSET $${dataValues.length};
    `;

    const result = await pool.query(dataQuery, dataValues);

    return {
        sightings: result.rows,
        pagination: {
            page: pageNumber,
            limit: limitNumber,
            total,
            total_pages: Math.ceil(total / limitNumber)
        }
    };
};

const reviewSighting = async (id, { status, reviewed_by, review_notes }) => {
    const query = `
        UPDATE sightings
        SET
            status = $1,
            reviewed_by = $2,
            reviewed_at = CURRENT_TIMESTAMP,
            review_notes = $3
        WHERE id = $4
        RETURNING *;
    `;

    const result = await pool.query(query, [
        status,
        reviewed_by,
        review_notes || null,
        id
    ]);

    return result.rows[0];
};

module.exports = {
    createSighting,
    getSightingsByReportId,
    getSightingById,
    getAllSightings,
    reviewSighting
};
