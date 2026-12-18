const pool = require("../config/db");

const SAFE_USER_COLUMNS = `
    id,
    full_name,
    email,
    phone,
    role,
    is_active,
    created_at,
    updated_at
`;

const findUserByEmail = async (email) => {
    const query = `
        SELECT * FROM users
        WHERE LOWER(email) = LOWER($1)
        LIMIT 1;
    `;
    const result = await pool.query(query, [email]);
    return result.rows[0];
};

const findUserById = async (id) => {
    const query = `
        SELECT ${SAFE_USER_COLUMNS}
        FROM users
        WHERE id = $1;
    `;
    const result = await pool.query(query, [id]);
    return result.rows[0];
};

const findUserWithPasswordById = async (id) => {
    const query = `
        SELECT * FROM users
        WHERE id = $1;
    `;
    const result = await pool.query(query, [id]);
    return result.rows[0];
};

const createUser = async (full_name, email, password, phone, role = "parent") => {
    const query = `
        INSERT INTO users (full_name, email, password, phone, role)
        VALUES ($1, $2, $3, $4, $5)
        RETURNING ${SAFE_USER_COLUMNS};
    `;
    const result = await pool.query(query, [
        full_name,
        email,
        password,
        phone || null,
        role
    ]);
    return result.rows[0];
};

const updateUserProfile = async (id, { full_name, phone }) => {
    const query = `
        UPDATE users
        SET
            full_name = $1,
            phone = $2,
            updated_at = CURRENT_TIMESTAMP
        WHERE id = $3
        RETURNING ${SAFE_USER_COLUMNS};
    `;
    const result = await pool.query(query, [full_name, phone || null, id]);
    return result.rows[0];
};

const updateUserPassword = async (id, hashedPassword) => {
    const query = `
        UPDATE users
        SET
            password = $1,
            updated_at = CURRENT_TIMESTAMP
        WHERE id = $2
        RETURNING id;
    `;
    const result = await pool.query(query, [hashedPassword, id]);
    return result.rows[0];
};

const getAllUsers = async ({ role, is_active, search, page = 1, limit = 20 } = {}) => {
    const pageNumber = Math.max(parseInt(page, 10) || 1, 1);
    const limitNumber = Math.min(Math.max(parseInt(limit, 10) || 20, 1), 100);
    const offset = (pageNumber - 1) * limitNumber;

    const conditions = [];
    const values = [];

    if (role) {
        values.push(role);
        conditions.push(`role = $${values.length}`);
    }

    if (is_active !== undefined && is_active !== "") {
        const activeBool = is_active === true || is_active === "true";
        values.push(activeBool);
        conditions.push(`is_active = $${values.length}`);
    }

    if (search) {
        values.push(`%${search.trim()}%`);
        conditions.push(
            `(full_name ILIKE $${values.length} OR email ILIKE $${values.length})`
        );
    }

    const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(" AND ")}` : "";

    const countResult = await pool.query(
        `SELECT COUNT(*) AS total FROM users ${whereClause};`,
        values
    );
    const total = Number(countResult.rows[0].total);

    const dataValues = [...values, limitNumber, offset];
    const dataQuery = `
        SELECT ${SAFE_USER_COLUMNS}
        FROM users
        ${whereClause}
        ORDER BY created_at DESC
        LIMIT $${dataValues.length - 1}
        OFFSET $${dataValues.length};
    `;

    const result = await pool.query(dataQuery, dataValues);

    return {
        users: result.rows,
        pagination: {
            page: pageNumber,
            limit: limitNumber,
            total,
            total_pages: Math.ceil(total / limitNumber)
        }
    };
};

const updateUserStatus = async (id, is_active) => {
    const query = `
        UPDATE users
        SET
            is_active = $1,
            updated_at = CURRENT_TIMESTAMP
        WHERE id = $2
        RETURNING ${SAFE_USER_COLUMNS};
    `;
    const result = await pool.query(query, [is_active, id]);
    return result.rows[0];
};

const updateUserRole = async (id, role) => {
    const query = `
        UPDATE users
        SET
            role = $1,
            updated_at = CURRENT_TIMESTAMP
        WHERE id = $2
        RETURNING ${SAFE_USER_COLUMNS};
    `;
    const result = await pool.query(query, [role, id]);
    return result.rows[0];
};

module.exports = {
    findUserByEmail,
    findUserById,
    findUserWithPasswordById,
    createUser,
    updateUserProfile,
    updateUserPassword,
    getAllUsers,
    updateUserStatus,
    updateUserRole
};