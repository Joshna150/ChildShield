const express = require("express");

const router = express.Router();

const {
    getPoliceDashboard,
    getPoliceReportsController,
    getPoliceReport,
    updatePoliceStatus,
    verifyPoliceReport
} = require("../controllers/police.controller");

const { authenticateUser } = require("../middleware/auth.middleware");
const authorizeRoles = require("../middleware/role.middleware");

router.get(
    "/dashboard",
    authenticateUser,
    authorizeRoles("police", "admin"),
    getPoliceDashboard
);

router.get(
    "/reports",
    authenticateUser,
    authorizeRoles("police", "admin"),
    getPoliceReportsController
);

router.get(
    "/reports/:id",
    authenticateUser,
    authorizeRoles("police", "admin"),
    getPoliceReport
);

router.patch(
    "/reports/:id/status",
    authenticateUser,
    authorizeRoles("police", "admin"),
    updatePoliceStatus
);

router.patch(
    "/reports/:id/verify",
    authenticateUser,
    authorizeRoles("police", "admin"),
    verifyPoliceReport
);

module.exports = router;