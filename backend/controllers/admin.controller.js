const bcrypt = require("bcrypt");
const AppError = require("../utils/AppError");
const {
    USER_ROLES,
    parsePositiveInt,
    normalizeEmail,
    isValidEmail,
    validatePhone
} = require("../utils/validators");
const {
    findUserByEmail,
    findUserById,
    createUser,
    getAllUsers,
    updateUserStatus,
    updateUserRole
} = require("../models/user.model");
const {
    getAdminDashboardStats,
    getAdminActivity
} = require("../models/admin.model");
const { getPoliceReports } = require("../models/police.model");

const getAdminDashboard = async (_req, res, next) => {
    try {
        const stats = await getAdminDashboardStats();

        res.status(200).json({
            success: true,
            stats
        });
    } catch (error) {
        next(error);
    }
};

const listUsers = async (req, res, next) => {
    try {
        const { role, is_active, search, page, limit } = req.query;

        if (role && !USER_ROLES.includes(role)) {
            throw new AppError("Invalid role filter", 400);
        }

        const result = await getAllUsers({ role, is_active, search, page, limit });

        res.status(200).json({
            success: true,
            count: result.users.length,
            users: result.users,
            pagination: result.pagination
        });
    } catch (error) {
        next(error);
    }
};

const createPrivilegedUser = async (req, res, next) => {
    try {
        const { full_name, email, password, phone, role } = req.body || {};

        const cleanName = typeof full_name === "string" ? full_name.trim() : "";
        const cleanEmail = normalizeEmail(email);

        if (!cleanName || !cleanEmail || !password || !role) {
            throw new AppError(
                "Full name, email, password, and role are required",
                400
            );
        }

        if (!USER_ROLES.includes(role)) {
            throw new AppError(
                `Invalid role. Allowed values: ${USER_ROLES.join(", ")}`,
                400
            );
        }

        if (!isValidEmail(cleanEmail)) {
            throw new AppError("Please enter a valid email address", 400);
        }

        if (typeof password !== "string" || password.length < 8) {
            throw new AppError("Password must be at least 8 characters long", 400);
        }

        const cleanPhone = validatePhone(phone);

        const existing = await findUserByEmail(cleanEmail);
        if (existing) {
            throw new AppError("An account with this email already exists", 409);
        }

        const hashedPassword = await bcrypt.hash(password, 10);
        const user = await createUser(
            cleanName,
            cleanEmail,
            hashedPassword,
            cleanPhone,
            role
        );

        res.status(201).json({
            success: true,
            message: `${role} account created successfully`,
            user
        });
    } catch (error) {
        next(error);
    }
};

const updateUserActiveStatus = async (req, res, next) => {
    try {
        const id = parsePositiveInt(req.params.id, "user ID");
        const { is_active } = req.body || {};

        if (typeof is_active !== "boolean") {
            throw new AppError("is_active must be a boolean", 400);
        }

        if (id === req.user.id && !is_active) {
            throw new AppError("You cannot deactivate your own admin account", 400);
        }

        const target = await findUserById(id);
        if (!target) {
            throw new AppError("User not found", 404);
        }

        const updated = await updateUserStatus(id, is_active);

        res.status(200).json({
            success: true,
            message: `User account ${is_active ? "activated" : "deactivated"}`,
            user: updated
        });
    } catch (error) {
        next(error);
    }
};

const changeUserRole = async (req, res, next) => {
    try {
        const id = parsePositiveInt(req.params.id, "user ID");
        const { role } = req.body || {};

        if (!role || !USER_ROLES.includes(role)) {
            throw new AppError(
                `Invalid role. Allowed values: ${USER_ROLES.join(", ")}`,
                400
            );
        }

        if (id === req.user.id && role !== "admin") {
            throw new AppError("You cannot remove your own admin role", 400);
        }

        const target = await findUserById(id);
        if (!target) {
            throw new AppError("User not found", 404);
        }

        const updated = await updateUserRole(id, role);

        res.status(200).json({
            success: true,
            message: "User role updated successfully",
            user: updated
        });
    } catch (error) {
        next(error);
    }
};

const getAdminReports = async (req, res, next) => {
    try {
        const result = await getPoliceReports(req.query);

        res.status(200).json({
            success: true,
            count: result.reports.length,
            reports: result.reports,
            pagination: result.pagination
        });
    } catch (error) {
        next(error);
    }
};

const getActivity = async (req, res, next) => {
    try {
        const activity = await getAdminActivity(req.query.limit);

        res.status(200).json({
            success: true,
            count: activity.length,
            activity
        });
    } catch (error) {
        next(error);
    }
};

module.exports = {
    getAdminDashboard,
    listUsers,
    createPrivilegedUser,
    updateUserActiveStatus,
    changeUserRole,
    getAdminReports,
    getActivity
};
