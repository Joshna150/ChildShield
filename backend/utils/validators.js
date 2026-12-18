const AppError = require("./AppError");

const REPORT_STATUSES = ["missing", "under_investigation", "found", "closed"];
const VERIFICATION_STATUSES = ["pending", "verified", "rejected"];
const SIGHTING_STATUSES = ["pending", "verified", "dismissed"];
const USER_ROLES = ["parent", "police", "admin"];
const ALLOWED_GENDERS = ["Male", "Female", "Other"];

const parsePositiveInt = (value, fieldName = "id") => {
    if (value === undefined || value === null || value === "") {
        throw new AppError(`Invalid ${fieldName}`, 400);
    }
    const str = String(value).trim();
    if (!/^\d+$/.test(str)) {
        throw new AppError(`Invalid ${fieldName}`, 400);
    }
    const num = Number(str);
    if (!Number.isSafeInteger(num) || num <= 0) {
        throw new AppError(`Invalid ${fieldName}`, 400);
    }
    return num;
};

const parseOptionalInt = (value, fieldName, { min = 0, max = Number.MAX_SAFE_INTEGER } = {}) => {
    if (value === undefined || value === null || value === "") {
        return null;
    }
    const str = String(value).trim();
    if (!/^-?\d+$/.test(str)) {
        throw new AppError(`Invalid ${fieldName}`, 400);
    }
    const num = Number(str);
    if (!Number.isSafeInteger(num) || num < min || num > max) {
        throw new AppError(`${fieldName} must be between ${min} and ${max}`, 400);
    }
    return num;
};

const normalizeEmail = (email) => {
    if (typeof email !== "string") return "";
    return email.trim().toLowerCase();
};

const isValidEmail = (email) => {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
};

const validatePhone = (phone) => {
    if (phone === undefined || phone === null || String(phone).trim() === "") {
        return null;
    }
    const cleaned = String(phone).trim();
    if (!/^[+\d\s()-]{7,20}$/.test(cleaned)) {
        throw new AppError("Please enter a valid phone number", 400);
    }
    return cleaned;
};

const parseCoordinate = (value, type) => {
    if (value === undefined || value === null || value === "") {
        return null;
    }
    const num = Number(value);
    const [min, max] = type === "latitude" ? [-90, 90] : [-180, 180];
    if (Number.isNaN(num) || num < min || num > max) {
        throw new AppError(`Invalid ${type}`, 400);
    }
    return num;
};

const parseValidDate = (value, fieldName = "date", { allowFuture = false } = {}) => {
    if (!value) {
        throw new AppError(`${fieldName} is required`, 400);
    }
    const parsed = new Date(value);
    if (Number.isNaN(parsed.getTime())) {
        throw new AppError(`Invalid ${fieldName}`, 400);
    }
    if (!allowFuture && parsed.getTime() > Date.now() + 24 * 60 * 60 * 1000) {
        throw new AppError(`${fieldName} cannot be in the future`, 400);
    }
    return value;
};

module.exports = {
    REPORT_STATUSES,
    VERIFICATION_STATUSES,
    SIGHTING_STATUSES,
    USER_ROLES,
    ALLOWED_GENDERS,
    parsePositiveInt,
    parseOptionalInt,
    normalizeEmail,
    isValidEmail,
    validatePhone,
    parseCoordinate,
    parseValidDate
};
