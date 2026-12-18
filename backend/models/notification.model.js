const pool = require("../config/db");

const createNotification = async (
    user_id,
    child_report_id,
    title,
    message,
    type = "missing_child"
) => {
    const query = `
        INSERT INTO notifications (
            user_id,
            child_report_id,
            title,
            message,
            type
        )
        VALUES ($1, $2, $3, $4, $5)
        RETURNING *;
    `;

    const result = await pool.query(query, [
        user_id,
        child_report_id || null,
        title,
        message,
        type
    ]);

    return result.rows[0];
};

const createNotificationsBulk = async (
    userIds,
    child_report_id,
    title,
    message,
    type = "missing_child"
) => {
    if (!Array.isArray(userIds) || userIds.length === 0) {
        return [];
    }

    const query = `
        INSERT INTO notifications (
            user_id,
            child_report_id,
            title,
            message,
            type
        )
        SELECT
            UNNEST($1::int[]),
            $2,
            $3,
            $4,
            $5
        RETURNING *;
    `;

    const result = await pool.query(query, [
        userIds,
        child_report_id || null,
        title,
        message,
        type
    ]);

    return result.rows;
};

const getUserNotifications = async (user_id) => {
    const query = `
        SELECT
            n.id,
            n.user_id,
            n.child_report_id,
            n.title,
            n.message,
            n.type,
            n.is_read,
            n.created_at,
            mc.child_name
        FROM notifications n
        LEFT JOIN missing_children mc ON n.child_report_id = mc.id
        WHERE n.user_id = $1
        ORDER BY n.created_at DESC;
    `;

    const result = await pool.query(query, [user_id]);
    return result.rows;
};

const markNotificationAsRead = async (notification_id, user_id) => {
    const query = `
        UPDATE notifications
        SET is_read = TRUE
        WHERE id = $1 AND user_id = $2
        RETURNING *;
    `;

    const result = await pool.query(query, [notification_id, user_id]);
    return result.rows[0];
};

const markAllNotificationsAsRead = async (user_id) => {
    const query = `
        UPDATE notifications
        SET is_read = TRUE
        WHERE user_id = $1 AND is_read = FALSE
        RETURNING *;
    `;

    const result = await pool.query(query, [user_id]);
    return result.rows;
};

const getUnreadNotificationCount = async (user_id) => {
    const query = `
        SELECT COUNT(*)::int AS unread_count
        FROM notifications
        WHERE user_id = $1 AND is_read = FALSE;
    `;

    const result = await pool.query(query, [user_id]);
    return Number(result.rows[0].unread_count);
};

module.exports = {
    createNotification,
    createNotificationsBulk,
    getUserNotifications,
    markNotificationAsRead,
    markAllNotificationsAsRead,
    getUnreadNotificationCount
};