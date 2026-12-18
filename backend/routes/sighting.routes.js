const express = require("express");

const router = express.Router();

const {
    submitSighting,
    getReportSightings,
    listAllSightings,
    reviewSightingController
} = require("../controllers/sighting.controller");

const { authenticateUser } = require("../middleware/auth.middleware");
const authorizeRoles = require("../middleware/role.middleware");

router.get(
    "/",
    authenticateUser,
    authorizeRoles("police", "admin"),
    listAllSightings
);

router.get(
    "/report/:reportId",
    authenticateUser,
    authorizeRoles("parent", "police", "admin"),
    getReportSightings
);

router.post(
    "/report/:reportId",
    authenticateUser,
    authorizeRoles("parent", "police", "admin"),
    submitSighting
);

router.patch(
    "/:id/review",
    authenticateUser,
    authorizeRoles("police", "admin"),
    reviewSightingController
);

module.exports = router;
