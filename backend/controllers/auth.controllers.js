const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const AppError = require("../utils/AppError");
const {
    normalizeEmail,
    isValidEmail,
    validatePhone
} = require("../utils/validators");
const {
    findUserByEmail,
    findUserById,
    findUserWithPasswordById,
    createUser,
    updateUserProfile,
    updateUserPassword
} = require("../models/user.model");

const registerUser = async (req, res, next) => {
    try {
        const { full_name, email, password, phone } = req.body || {};

        const cleanName = typeof full_name === "string" ? full_name.trim() : "";
        const cleanEmail = normalizeEmail(email);

        if (!cleanName || !cleanEmail || !password) {
            throw new AppError("Please fill all required fields", 400);
        }

        if (cleanName.length < 2 || cleanName.length > 100) {
            throw new AppError("Full name must be between 2 and 100 characters", 400);
        }

        if (!isValidEmail(cleanEmail)) {
            throw new AppError("Please enter a valid email address", 400);
        }

        if (typeof password !== "string" || password.length < 8) {
            throw new AppError("Password must be at least 8 characters long", 400);
        }

        const cleanPhone = validatePhone(phone);

        const existingUser = await findUserByEmail(cleanEmail);
        if (existingUser) {
            throw new AppError("An account with this email already exists", 409);
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        // Public registration is strictly restricted to the 'parent' role
        const user = await createUser(
            cleanName,
            cleanEmail,
            hashedPassword,
            cleanPhone,
            "parent"
        );

        res.status(201).json({
            success: true,
            message: "Registration successful",
            user
        });
    } catch (error) {
        next(error);
    }
};

const loginUser = async (req, res, next) => {
    try {
        const { email, password } = req.body || {};
        const cleanEmail = normalizeEmail(email);

        if (!cleanEmail || !password) {
            throw new AppError("Email and password are required", 400);
        }

        const user = await findUserByEmail(cleanEmail);
        if (!user) {
            throw new AppError("Invalid email or password", 401);
        }

        const isPasswordCorrect = await bcrypt.compare(password, user.password);
        if (!isPasswordCorrect) {
            throw new AppError("Invalid email or password", 401);
        }

        if (!user.is_active) {
            throw new AppError(
                "Your account has been deactivated. Please contact an administrator.",
                403
            );
        }

        const token = jwt.sign(
            {
                id: user.id,
                role: user.role,
                email: user.email
            },
            process.env.JWT_SECRET,
            {
                expiresIn: process.env.JWT_EXPIRES_IN || "7d"
            }
        );

        res.status(200).json({
            success: true,
            message: "Login successful",
            token,
            user: {
                id: user.id,
                full_name: user.full_name,
                email: user.email,
                phone: user.phone,
                role: user.role,
                is_active: user.is_active
            }
        });
    } catch (error) {
        next(error);
    }
};

const verifyUser = async (req, res, next) => {
    try {
        const user = await findUserById(req.user.id);
        if (!user) {
            throw new AppError("User not found", 404);
        }

        res.status(200).json({
            success: true,
            message: "User verified successfully",
            user
        });
    } catch (error) {
        next(error);
    }
};

const getProfile = async (req, res, next) => {
    try {
        const user = await findUserById(req.user.id);
        if (!user) {
            throw new AppError("User not found", 404);
        }

        res.status(200).json({
            success: true,
            user
        });
    } catch (error) {
        next(error);
    }
};

const updateProfile = async (req, res, next) => {
    try {
        const { full_name, phone } = req.body || {};
        const cleanName = typeof full_name === "string" ? full_name.trim() : "";

        if (!cleanName || cleanName.length < 2 || cleanName.length > 100) {
            throw new AppError("Full name must be between 2 and 100 characters", 400);
        }

        const cleanPhone = validatePhone(phone);
        const updatedUser = await updateUserProfile(req.user.id, {
            full_name: cleanName,
            phone: cleanPhone
        });

        res.status(200).json({
            success: true,
            message: "Profile updated successfully",
            user: updatedUser
        });
    } catch (error) {
        next(error);
    }
};

const changePassword = async (req, res, next) => {
    try {
        const { current_password, new_password } = req.body || {};

        if (!current_password || !new_password) {
            throw new AppError(
                "Current password and new password are required",
                400
            );
        }

        if (typeof new_password !== "string" || new_password.length < 8) {
            throw new AppError(
                "New password must be at least 8 characters long",
                400
            );
        }

        const user = await findUserWithPasswordById(req.user.id);
        if (!user) {
            throw new AppError("User not found", 404);
        }

        const matches = await bcrypt.compare(current_password, user.password);
        if (!matches) {
            throw new AppError("Current password is incorrect", 401);
        }

        const hashed = await bcrypt.hash(new_password, 10);
        await updateUserPassword(req.user.id, hashed);

        res.status(200).json({
            success: true,
            message: "Password updated successfully"
        });
    } catch (error) {
        next(error);
    }
};

module.exports = {
    registerUser,
    loginUser,
    verifyUser,
    getProfile,
    updateProfile,
    changePassword
};