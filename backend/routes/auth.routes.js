const express = require("express");
const rateLimit = require("express-rate-limit");

const router = express.Router();

const {
    registerUser,
    loginUser,
    verifyUser,
    getProfile,
    updateProfile,
    changePassword
} = require("../controllers/auth.controllers");

const { authenticateUser } = require("../middleware/auth.middleware");
const authorizeRoles = require("../middleware/role.middleware");

const authLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 30,
    skip: () => process.env.NODE_ENV === "test",
    standardHeaders: true,
    legacyHeaders: false,
    message: {
        success: false,
        message: "Too many authentication attempts. Please try again later."
    }
});

router.post("/register", authLimiter, registerUser);
router.post("/login", authLimiter, loginUser);

router.post(
    "/verify",
    authenticateUser,
    authorizeRoles("parent", "police", "admin"),
    verifyUser
);

router.get("/profile", authenticateUser, getProfile);
router.patch("/profile", authenticateUser, updateProfile);
router.patch("/password", authenticateUser, changePassword);

module.exports = router;