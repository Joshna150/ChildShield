const pool = require("../config/db");

const buildChildFilterConditions = (filters = {}) => {
    const {
        name,
        location,
        gender,
        status,
        verification_status,
        age,
        min_age,
        max_age,
        date,
        from_date,
        to_date
    } = filters;

    const values = [];
    const conditions = [];

    if (name) {
        values.push(`%${String(name).trim()}%`);
        conditions.push(`mc.child_name ILIKE $${values.length}`);
    }

    if (location) {
        values.push(`%${String(location).trim()}%`);
        conditions.push(`mc.last_seen_location ILIKE $${values.length}`);
    }

    if (gender) {
        values.push(gender);
        conditions.push(`mc.gender = $${values.length}`);
    }

    if (status) {
        values.push(status);
        conditions.push(`mc.status = $${values.length}`);
    }

    if (verification_status) {
        values.push(verification_status);
        conditions.push(`mc.verification_status = $${values.length}`);
    }

    if (age !== undefined && age !== null && age !== "") {
        values.push(Number(age));
        conditions.push(`mc.age = $${values.length}`);
    }

    if (min_age !== undefined && min_age !== null && min_age !== "") {
        values.push(Number(min_age));
        conditions.push(`mc.age >= $${values.length}`);
    }

    if (max_age !== undefined && max_age !== null && max_age !== "") {
        values.push(Number(max_age));
        conditions.push(`mc.age <= $${values.length}`);
    }

    if (date) {
        values.push(date);
        conditions.push(`mc.last_seen_date::date = $${values.length}::date`);
    }

    if (from_date) {
        values.push(from_date);
        conditions.push(`mc.last_seen_date::date >= $${values.length}::date`);
    }

    if (to_date) {
        values.push(to_date);
        conditions.push(`mc.last_seen_date::date <= $${values.length}::date`);
    }

    const whereClause =
        conditions.length > 0 ? `WHERE ${conditions.join(" AND ")}` : "";

    return { whereClause, values };
};

const createChildReport = async (
    child_name,
    age,
    gender,
    last_seen_location,
    last_seen_date,
    description,
    photo_url,
    latitude,
    longitude,
    reported_by
) => {
    const client = await pool.connect();

    try {
        await client.query("BEGIN");

        const insertQuery = `
            INSERT INTO missing_children (
                child_name,
                age,
                gender,
                last_seen_location,
                last_seen_date,
                description,
                photo_url,
                latitude,
                longitude,
                reported_by
            )
            VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
            RETURNING *;
        `;

        const result = await client.query(insertQuery, [
            child_name,
            age,
            gender,
            last_seen_location,
            last_seen_date,
            description || null,
            photo_url || null,
            latitude ?? null,
            longitude ?? null,
            reported_by
        ]);

        const report = result.rows[0];

        await client.query(
            `
            INSERT INTO child_status_history (
                child_report_id,
                changed_by,
                old_status,
                new_status,
                notes
            )
            VALUES ($1, $2, $3, $4, $5);
            `,
            [
                report.id,
                reported_by,
                null,
                report.status || "missing",
                "Initial missing child report submitted"
            ]
        );

        await client.query("COMMIT");
        return report;
    } catch (error) {
        await client.query("ROLLBACK");
        throw error;
    } finally {
        client.release();
    }
};

const getAllChildReports = async (filters = {}) => {
    const { whereClause, values } = buildChildFilterConditions(filters);

    const query = `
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
        ORDER BY mc.created_at DESC;
    `;

    const result = await pool.query(query, values);
    return result.rows;
};

const getReportsByUserId = async (userId) => {
    const query = `
        SELECT
            mc.id,
            mc.child_name,
            mc.age,
            mc.gender,
            mc.last_seen_location,
            mc.last_seen_date,
            mc.description,
            mc.photo_url,
            mc.latitude,
            mc.longitude,
            mc.reported_by,
            mc.status,
            mc.verification_status,
            mc.verified_at,
            mc.verification_notes,
            mc.created_at,
            mc.updated_at,
            v.full_name AS verified_by_name,
            (
                SELECT COUNT(*)::int
                FROM sightings s
                WHERE s.child_report_id = mc.id
            ) AS sightings_count
        FROM missing_children mc
        LEFT JOIN users v ON mc.verified_by = v.id
        WHERE mc.reported_by = $1
        ORDER BY mc.created_at DESC;
    `;

    const result = await pool.query(query, [userId]);
    return result.rows;
};

const getChildReportById = async (id) => {
    const query = `
        SELECT
            mc.*,
            u.full_name AS reporter_name,
            u.email AS reporter_email,
            u.phone AS reporter_phone,
            v.full_name AS verified_by_name
        FROM missing_children mc
        LEFT JOIN users u ON mc.reported_by = u.id
        LEFT JOIN users v ON mc.verified_by = v.id
        WHERE mc.id = $1;
    `;
    const result = await pool.query(query, [id]);
    return result.rows[0];
};

const updateChildStatus = async (id, status, changedBy, notes = null) => {
    const client = await pool.connect();

    try {
        await client.query("BEGIN");

        const existingResult = await client.query(
            `SELECT * FROM missing_children WHERE id = $1 FOR UPDATE;`,
            [id]
        );

        if (existingResult.rows.length === 0) {
            await client.query("ROLLBACK");
            return null;
        }

        const existing = existingResult.rows[0];
        const oldStatus = existing.status;

        if (oldStatus === status && !notes) {
            await client.query("COMMIT");
            return existing;
        }

        const updateResult = await client.query(
            `
            UPDATE missing_children
            SET
                status = $1,
                updated_at = CURRENT_TIMESTAMP
            WHERE id = $2
            RETURNING *;
            `,
            [status, id]
        );

        const updatedReport = updateResult.rows[0];

        await client.query(
            `
            INSERT INTO child_status_history (
                child_report_id,
                changed_by,
                old_status,
                new_status,
                notes
            )
            VALUES ($1, $2, $3, $4, $5);
            `,
            [id, changedBy, oldStatus, status, notes || null]
        );

        await client.query("COMMIT");
        return updatedReport;
    } catch (error) {
        await client.query("ROLLBACK");
        throw error;
    } finally {
        client.release();
    }
};

const verifyChildReport = async (
    id,
    verificationStatus,
    verifiedBy,
    verificationNotes = null
) => {
    const query = `
        UPDATE missing_children
        SET
            verification_status = $1,
            verified_by = $2,
            verified_at = CURRENT_TIMESTAMP,
            verification_notes = $3,
            updated_at = CURRENT_TIMESTAMP
        WHERE id = $4
        RETURNING *;
    `;

    const result = await pool.query(query, [
        verificationStatus,
        verifiedBy,
        verificationNotes || null,
        id
    ]);

    return result.rows[0];
};

const getChildStatusHistory = async (childReportId) => {
    const query = `
        SELECT
            h.id,
            h.child_report_id,
            h.changed_by,
            u.full_name AS changed_by_name,
            u.email AS changed_by_email,
            u.role AS changed_by_role,
            h.old_status,
            h.new_status,
            h.notes,
            h.changed_at
        FROM child_status_history h
        LEFT JOIN users u ON h.changed_by = u.id
        WHERE h.child_report_id = $1
        ORDER BY h.changed_at DESC, h.id DESC;
    `;
    const result = await pool.query(query, [childReportId]);
    return result.rows;
};

const getPublicActiveSummary = async () => {
    const query = `
        SELECT
            COUNT(*)::int AS total_reports,
            COUNT(*) FILTER (WHERE status IN ('missing', 'under_investigation'))::int AS active_cases,
            COUNT(*) FILTER (WHERE status = 'found')::int AS found_cases,
            COUNT(*) FILTER (WHERE verification_status = 'verified')::int AS verified_cases
        FROM missing_children;
    `;
    const result = await pool.query(query);
    return result.rows[0];
};


// Parent can update only their own missing child report
const updateParentChildReport = async (id, parentId, fields) => {
    const allowedFields = [
        "child_name",
        "age",
        "gender",
        "last_seen_location",
        "last_seen_date",
        "description",
        "latitude",
        "longitude"
    ];

    const entries = Object.entries(fields).filter(
        ([key]) => allowedFields.includes(key)
    );

    if (entries.length === 0) {
        return null;
    }

    const values = entries.map(([, value]) => value);

    const setClause = entries
        .map(([key], index) => `${key} = $${index + 1}`)
        .join(", ");

    values.push(id);
    values.push(parentId);

    const query = `
        UPDATE missing_children
        SET ${setClause},
            updated_at = CURRENT_TIMESTAMP
        WHERE id = $${values.length - 1}
          AND reported_by = $${values.length}
        RETURNING *;
    `;

    const result = await pool.query(query, values);

    return result.rows[0] || null;
};


const createReportRemovalRequest = async (reportId, parentId, reason) => {
    const client = await pool.connect();

    try {
        await client.query("BEGIN");

        // 1. Verify ownership and lock the report
        const reportResult = await client.query(
            `SELECT id, status
             FROM missing_children
             WHERE id = $1 AND reported_by = $2
             FOR UPDATE`,
            [reportId, parentId]
        );

        if (reportResult.rows.length === 0) {
            await client.query("ROLLBACK");
            return { notFound: true };
        }

        const report = reportResult.rows[0];

        // 2. Prevent requests for completed cases
        if (["found", "closed"].includes(report.status)) {
            await client.query("ROLLBACK");

            return {
                notEligible: true,
                reportStatus: report.status
            };
        }

        // 3. Insert the removal request
        const requestResult = await client.query(
            `INSERT INTO report_removal_requests
                (report_id, requested_by, reason)
             VALUES ($1, $2, $3)
             RETURNING *`,
            [reportId, parentId, reason]
        );

        await client.query("COMMIT");

        return {
            request: requestResult.rows[0]
        };

    } catch (error) {
        await client.query("ROLLBACK");

        if (error.code === "23505") {
            return { alreadyPending: true };
        }

        throw error;

    } finally {
        client.release();
    }
};


const getPendingRemovalRequests = async () => {
    const query = `
        SELECT
            rr.*,
            mc.child_name,
            mc.age,
            mc.last_seen_location
        FROM report_removal_requests rr
        JOIN missing_children mc
            ON rr.report_id = mc.id
        WHERE rr.status = 'pending'
        ORDER BY rr.created_at DESC;
    `;

    const result = await pool.query(query);
    return result.rows;
};


const reviewReportRemovalRequest = async (
    requestId,
    reviewerId,
    status,
    reviewNotes
) => {
    const client = await pool.connect();

    try {
        await client.query("BEGIN");

        // 1. Lock and retrieve the pending request and its report
        const requestResult = await client.query(
            `
            SELECT
                rr.*,
                mc.child_name,
                mc.status AS report_status,
                mc.reported_by
            FROM report_removal_requests rr
            JOIN missing_children mc
                ON rr.report_id = mc.id
            WHERE rr.id = $1
              AND rr.status = 'pending'
            FOR UPDATE OF rr, mc;
            `,
            [requestId]
        );

        if (requestResult.rows.length === 0) {
            await client.query("ROLLBACK");
            return null;
        }

        const existingRequest = requestResult.rows[0];

        // 2. Approve: update the original report to found
        let updatedReport = null;

        if (status === "approved") {
            const oldStatus = existingRequest.report_status;

            if (oldStatus !== "found") {
                const reportResult = await client.query(
                    `
                    UPDATE missing_children
                    SET
                        status = 'found',
                        updated_at = CURRENT_TIMESTAMP
                    WHERE id = $1
                    RETURNING *;
                    `,
                    [existingRequest.report_id]
                );

                updatedReport = reportResult.rows[0];

                // 3. Preserve the status change in history
                await client.query(
                    `
                    INSERT INTO child_status_history (
                        child_report_id,
                        changed_by,
                        old_status,
                        new_status,
                        notes
                    )
                    VALUES ($1, $2, $3, $4, $5);
                    `,
                    [
                        existingRequest.report_id,
                        reviewerId,
                        oldStatus,
                        "found",
                        `Report marked as found after approving removal request #${requestId}`
                    ]
                );
            } else {
                const reportResult = await client.query(
                    `SELECT * FROM missing_children WHERE id = $1`,
                    [existingRequest.report_id]
                );

                updatedReport = reportResult.rows[0];
            }
        }

        // 4. Update the removal request
        const updateRequestResult = await client.query(
            `
            UPDATE report_removal_requests
            SET
                status = $1,
                reviewed_by = $2,
                review_notes = $3,
                reviewed_at = CURRENT_TIMESTAMP
            WHERE id = $4
            RETURNING *;
            `,
            [status, reviewerId, reviewNotes, requestId]
        );

        await client.query("COMMIT");

        return {
            request: updateRequestResult.rows[0],
            report: updatedReport,
            parentId: existingRequest.requested_by,
            childName: existingRequest.child_name
        };

    } catch (error) {
        await client.query("ROLLBACK");
        throw error;
    } finally {
        client.release();
    }
};


module.exports = {
    buildChildFilterConditions,
    createChildReport,
    getAllChildReports,
    getReportsByUserId,
    getChildReportById,
    updateChildStatus,
    verifyChildReport,
    getChildStatusHistory,
    getPublicActiveSummary,
    updateParentChildReport,
    createReportRemovalRequest,
    getPendingRemovalRequests,
    reviewReportRemovalRequest
};