const express = require("express");

const router = express.Router();

const {
    getAdminDashboard,
    listUsers,
    createPrivilegedUser,
    updateUserActiveStatus,
    changeUserRole,
    getAdminReports,
    getActivity
} = require("../controllers/admin.controller");

const { authenticateUser } = require("../middleware/auth.middleware");
const authorizeRoles = require("../middleware/role.middleware");

router.use(authenticateUser, authorizeRoles("admin"));

router.get("/dashboard", getAdminDashboard);
router.get("/users", listUsers);
router.post("/users", createPrivilegedUser);
router.patch("/users/:id/status", updateUserActiveStatus);
router.patch("/users/:id/role", changeUserRole);
router.get("/reports", getAdminReports);
router.get("/activity", getActivity);

module.exports = router;
