
const express = require("express");

const router = express.Router();

const {
    reportMissingChild,
    getChildReports,
    getChildReport,
    getStatusHistory,
    updateChild,
    verifyReportController,
    getMyReports,
    getPublicSummary,
    editParentChildReport,
    createParentRemovalRequest,
    getRemovalRequests,
    reviewRemovalRequest
} = require("../controllers/child.controller");

const { authenticateUser } = require("../middleware/auth.middleware");
const authorizeRoles = require("../middleware/role.middleware");
const upload = require("../middleware/upload.middleware");

// Public summary statistics
router.get("/summary", getPublicSummary);

// Parent reports a missing child
router.post(
    "/report",
    authenticateUser,
    authorizeRoles("parent"),
    upload.single("photo"),
    reportMissingChild
);

// Parent views their own reports
router.get(
    "/my-reports",
    authenticateUser,
    authorizeRoles("parent"),
    getMyReports
);

// Parent submits a removal request
router.post(
    "/:id/removal-request",
    authenticateUser,
    authorizeRoles("parent"),
    createParentRemovalRequest
);

// Police/Admin: View pending removal requests
router.get(
    "/removal-requests",
    authenticateUser,
    authorizeRoles("police", "admin"),
    getRemovalRequests
);

// Police/Admin: Approve or reject a removal request
router.patch(
    "/removal-requests/:requestId",
    authenticateUser,
    authorizeRoles("police", "admin"),
    reviewRemovalRequest
);

// Police and admin update child status
router.patch(
    "/:id/status",
    authenticateUser,
    authorizeRoles("police", "admin"),
    updateChild
);

// Police and admin verify or reject a report
router.patch(
    "/:id/verify",
    authenticateUser,
    authorizeRoles("police", "admin"),
    verifyReportController
);

// Police and admin view all reports
router.get(
    "/",
    authenticateUser,
    authorizeRoles("police", "admin"),
    getChildReports
);

// Parent (owner) or Police/Admin view status history
router.get(
    "/:id/history",
    authenticateUser,
    authorizeRoles("parent", "police", "admin"),
    getStatusHistory
);

// Parent (owner) or Police/Admin view single report
router.get(
    "/:id",
    authenticateUser,
    authorizeRoles("parent", "police", "admin"),
    getChildReport
);

// Parent can edit only their own report
router.patch(
    "/:id",
    authenticateUser,
    authorizeRoles("parent"),
    editParentChildReport
);

module.exports = router;
