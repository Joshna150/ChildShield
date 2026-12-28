const pool = require("../config/db");
const AppError = require("../utils/AppError");
const {
    REPORT_STATUSES,
    VERIFICATION_STATUSES,
    ALLOWED_GENDERS,
    parsePositiveInt,
    parseOptionalInt,
    parseCoordinate,
    parseValidDate
} = require("../utils/validators");
const {
    createChildReport,
    getAllChildReports,
    getReportsByUserId,
    getChildReportById,
    updateChildStatus,
    verifyChildReport,
    getChildStatusHistory,
    getPublicActiveSummary,
    updateParentChildReport,
    createReportRemovalRequest,
    getPendingRemovalRequests,
    reviewReportRemovalRequest
} = require("../models/child.model");
const {
    createNotification,
    createNotificationsBulk
} = require("../models/notification.model");
const { emitToUser, emitToRole } = require("../utils/socket");

const reportMissingChild = async (req, res, next) => {
    try {
        const {
            child_name,
            age,
            gender,
            last_seen_location,
            last_seen_date,
            description,
            latitude,
            longitude
        } = req.body || {};

        const cleanName = typeof child_name === "string" ? child_name.trim() : "";
        const cleanLocation =
            typeof last_seen_location === "string" ? last_seen_location.trim() : "";
        const cleanDescription =
            typeof description === "string" ? description.trim() : null;

        if (!cleanName || age === undefined || age === "" || !cleanLocation || !last_seen_date) {
            throw new AppError("Please fill all required fields", 400);
        }

        if (cleanName.length < 2 || cleanName.length > 100) {
            throw new AppError("Child name must be between 2 and 100 characters", 400);
        }

        const parsedAge = parseOptionalInt(age, "age", { min: 0, max: 18 });
        if (parsedAge === null) {
            throw new AppError("Age is required", 400);
        }

        let cleanGender = null;
        if (gender !== undefined && gender !== null && String(gender).trim() !== "") {
            cleanGender = String(gender).trim();
            if (!ALLOWED_GENDERS.includes(cleanGender)) {
                throw new AppError(
                    `Invalid gender. Allowed values: ${ALLOWED_GENDERS.join(", ")}`,
                    400
                );
            }
        }

        parseValidDate(last_seen_date, "last seen date", { allowFuture: false });
        const latitudeValue = parseCoordinate(latitude, "latitude");
        const longitudeValue = parseCoordinate(longitude, "longitude");
        const photo_url = req.file ? req.file.path : null;

        const report = await createChildReport(
            cleanName,
            parsedAge,
            cleanGender,
            cleanLocation,
            last_seen_date,
            cleanDescription,
            photo_url,
            latitudeValue,
            longitudeValue,
            req.user.id
        );

        const policeUsers = await pool.query(
            `SELECT id FROM users WHERE role = 'police' AND is_active = TRUE;`
        );
        const policeIds = policeUsers.rows.map((p) => p.id);

        if (policeIds.length > 0) {
            const createdNotifications = await createNotificationsBulk(
                policeIds,
                report.id,
                "New Missing Child Report",
                `A new missing child report has been submitted for ${cleanName} (${cleanLocation}).`,
                "missing_child"
            );

            createdNotifications.forEach((notif) => {
                emitToUser(notif.user_id, "notification:new", notif);
            });
        }

        emitToRole("police", "report:created", report);
        emitToRole("admin", "report:created", report);

        res.status(201).json({
            success: true,
            message: "Missing child report created successfully",
            report
        });
    } catch (error) {
        next(error);
    }
};

const getChildReports = async (req, res, next) => {
    try {
        const filters = { ...req.query };

        if (filters.age !== undefined && filters.age !== "") {
            filters.age = parseOptionalInt(filters.age, "age", { min: 0, max: 18 });
        }
        if (filters.min_age !== undefined && filters.min_age !== "") {
            filters.min_age = parseOptionalInt(filters.min_age, "min_age", {
                min: 0,
                max: 18
            });
        }
        if (filters.max_age !== undefined && filters.max_age !== "") {
            filters.max_age = parseOptionalInt(filters.max_age, "max_age", {
                min: 0,
                max: 18
            });
        }

        const reports = await getAllChildReports(filters);

        res.status(200).json({
            success: true,
            count: reports.length,
            reports
        });
    } catch (error) {
        next(error);
    }
};

const getChildReport = async (req, res, next) => {
    try {
        const id = parsePositiveInt(req.params.id, "report ID");
        const report = await getChildReportById(id);

        if (!report) {
            throw new AppError("Missing child report not found", 404);
        }

        const isOwner = report.reported_by === req.user.id;
        const isPrivileged = req.user.role === "police" || req.user.role === "admin";

        if (!isPrivileged && !isOwner) {
            throw new AppError("Access denied", 403);
        }

        res.status(200).json({
            success: true,
            report
        });
    } catch (error) {
        next(error);
    }
};

const updateChild = async (req, res, next) => {
    try {
        const id = parsePositiveInt(req.params.id, "report ID");
        const { status, notes } = req.body || {};

        if (!status || !REPORT_STATUSES.includes(status)) {
            throw new AppError(
                `Invalid status. Allowed values: ${REPORT_STATUSES.join(", ")}`,
                400
            );
        }

        const cleanNotes = typeof notes === "string" ? notes.trim() : null;
        const report = await updateChildStatus(id, status, req.user.id, cleanNotes);

        if (!report) {
            throw new AppError("Missing child report not found", 404);
        }

        if (report.reported_by) {
            const notification = await createNotification(
                report.reported_by,
                report.id,
                "Child Status Updated",
                `The status of ${report.child_name} has been updated to "${status.replace(/_/g, " ")}".`,
                "status_update"
            );
            emitToUser(report.reported_by, "notification:new", notification);
            emitToUser(report.reported_by, "report:updated", report);
        }

        emitToRole("police", "report:updated", report);
        emitToRole("admin", "report:updated", report);

        res.status(200).json({
            success: true,
            message: "Child status updated successfully",
            report
        });
    } catch (error) {
        next(error);
    }
};

const verifyReportController = async (req, res, next) => {
    try {
        const id = parsePositiveInt(req.params.id, "report ID");
        const { verification_status, verification_notes } = req.body || {};

        if (
            !verification_status ||
            !VERIFICATION_STATUSES.filter((s) => s !== "pending").includes(
                verification_status
            )
        ) {
            throw new AppError(
                "Invalid verification status. Allowed values: verified, rejected",
                400
            );
        }

        const cleanNotes =
            typeof verification_notes === "string" ? verification_notes.trim() : null;

        const report = await verifyChildReport(
            id,
            verification_status,
            req.user.id,
            cleanNotes
        );

        if (!report) {
            throw new AppError("Missing child report not found", 404);
        }

        if (report.reported_by) {
            const notification = await createNotification(
                report.reported_by,
                report.id,
                `Report ${verification_status === "verified" ? "Verified" : "Rejected"}`,
                `Your missing child report for ${report.child_name} has been marked as ${verification_status} by authorities.`,
                "verification_update"
            );
            emitToUser(report.reported_by, "notification:new", notification);
            emitToUser(report.reported_by, "report:updated", report);
        }

        emitToRole("police", "report:updated", report);
        emitToRole("admin", "report:updated", report);

        res.status(200).json({
            success: true,
            message: `Report marked as ${verification_status}`,
            report
        });
    } catch (error) {
        next(error);
    }
};

const getMyReports = async (req, res, next) => {
    try {
        const reports = await getReportsByUserId(req.user.id);

        res.status(200).json({
            success: true,
            count: reports.length,
            reports
        });
    } catch (error) {
        next(error);
    }
};

const getStatusHistory = async (req, res, next) => {
    try {
        const id = parsePositiveInt(req.params.id, "report ID");
        const report = await getChildReportById(id);

        if (!report) {
            throw new AppError("Missing child report not found", 404);
        }

        const isOwner = report.reported_by === req.user.id;
        const isPrivileged = req.user.role === "police" || req.user.role === "admin";

        if (!isPrivileged && !isOwner) {
            throw new AppError("Access denied", 403);
        }

        const history = await getChildStatusHistory(id);

        res.status(200).json({
            success: true,
            count: history.length,
            history
        });
    } catch (error) {
        next(error);
    }
};

const getPublicSummary = async (_req, res, next) => {
    try {
        const summary = await getPublicActiveSummary();
        res.status(200).json({
            success: true,
            summary
        });
    } catch (error) {
        next(error);
    }
};


const editParentChildReport = async (req, res, next) => {
    try {
        const id = parsePositiveInt(req.params.id, "report ID");

        const {
            child_name,
            age,
            gender,
            last_seen_location,
            last_seen_date,
            description,
            latitude,
            longitude
        } = req.body || {};

        const fields = {};

        if (child_name !== undefined) {
            const name = String(child_name).trim();

            if (name.length < 2 || name.length > 100) {
                throw new AppError(
                    "Child name must be between 2 and 100 characters",
                    400
                );
            }

            fields.child_name = name;
        }

        if (age !== undefined) {
            fields.age = parseOptionalInt(age, "age", {
                min: 0,
                max: 18
            });

            if (fields.age === null) {
                throw new AppError("Age is required", 400);
            }
        }

        if (gender !== undefined) {
            const cleanGender = String(gender).trim();

            if (
                cleanGender !== "" &&
                !ALLOWED_GENDERS.includes(cleanGender)
            ) {
                throw new AppError("Invalid gender", 400);
            }

            fields.gender = cleanGender || null;
        }

        if (last_seen_location !== undefined) {
            const location = String(last_seen_location).trim();

            if (!location || location.length > 255) {
                throw new AppError("Invalid last seen location", 400);
            }

            fields.last_seen_location = location;
        }

        if (last_seen_date !== undefined) {
            parseValidDate(last_seen_date, "last seen date", {
                allowFuture: false
            });

            fields.last_seen_date = last_seen_date;
        }

        if (description !== undefined) {
            fields.description =
                typeof description === "string"
                    ? description.trim()
                    : null;
        }

        if (latitude !== undefined) {
            fields.latitude = parseCoordinate(latitude, "latitude");
        }

        if (longitude !== undefined) {
            fields.longitude = parseCoordinate(longitude, "longitude");
        }

        if (Object.keys(fields).length === 0) {
            throw new AppError("No valid fields provided for update", 400);
        }

        const updatedReport = await updateParentChildReport(
            id,
            req.user.id,
            fields
        );

        if (!updatedReport) {
            throw new AppError(
                "Report not found or you are not authorized to edit it",
                404
            );
        }

        emitToUser(req.user.id, "report:updated", updatedReport);
        emitToRole("police", "report:updated", updatedReport);
        emitToRole("admin", "report:updated", updatedReport);

        res.status(200).json({
            success: true,
            message: "Missing child report updated successfully",
            report: updatedReport
        });

    } catch (error) {
        next(error);
    }
};

const createParentRemovalRequest = async (req, res, next) => {
    try {
        const reportId = parsePositiveInt(req.params.id);
        const parentId = req.user.id;

        const reason =
            typeof req.body.reason === "string"
                ? req.body.reason.trim()
                : "";

        // Validate report ID
        if (!reportId) {
            throw new AppError("Invalid report ID", 400);
        }

        // Validate removal reason
        if (reason.length < 10 || reason.length > 1000) {
            throw new AppError(
                "Reason must be between 10 and 1000 characters",
                400
            );
        }

        // Create removal request
        const result = await createReportRemovalRequest(
            reportId,
            parentId,
            reason
        );

        // Check whether the report exists and belongs to this parent
        if (result.notFound) {
            throw new AppError(
                "Report not found or you are not authorized to request its removal",
                404
            );
        }

        // Prevent requests for reports already found or closed
        if (result.notEligible) {
            throw new AppError(
                `A removal request cannot be submitted because this report is already ${result.reportStatus}.`,
                409
            );
        }

        // Check for an existing pending request
        if (result.alreadyPending) {
            throw new AppError(
                "A removal request is already pending for this report",
                409
            );
        }

        // Send success response
        res.status(201).json({
            success: true,
            message: "Removal request submitted successfully",
            data: result.request
        });

    } catch (error) {
        next(error);
    }
};

const getRemovalRequests = async (req, res, next) => {
    try {
        const requests = await getPendingRemovalRequests();

        res.status(200).json({
            success: true,
            count: requests.length,
            data: requests
        });
    } catch (error) {
        next(error);
    }
};


const reviewRemovalRequest = async (req, res, next) => {
    try {
        const requestId = parsePositiveInt(req.params.requestId);

        if (!requestId) {
            throw new AppError("Invalid removal request ID", 400);
        }

        const { status, review_notes } = req.body || {};

        if (!["approved", "rejected"].includes(status)) {
            throw new AppError(
                "Status must be approved or rejected",
                400
            );
        }

        const reviewNotes =
            typeof review_notes === "string"
                ? review_notes.trim()
                : "";

        if (status === "rejected" && reviewNotes.length < 5) {
            throw new AppError(
                "Please provide a reason for rejecting the request",
                400
            );
        }

        if (reviewNotes.length > 1000) {
            throw new AppError(
                "Review notes cannot exceed 1000 characters",
                400
            );
        }

        const result = await reviewReportRemovalRequest(
            requestId,
            req.user.id,
            status,
            reviewNotes || null
        );

        if (!result) {
            throw new AppError(
                "Removal request not found or already reviewed",
                404
            );
        }

        // Notify the parent about the decision
        const notification = await createNotification(
            result.parentId,
            result.request.report_id,
            status === "approved"
                ? "Removal Request Approved"
                : "Removal Request Rejected",
            status === "approved"
                ? `Your request has been approved. The report for ${result.childName} has been marked as found.`
                : `Your removal request for ${result.childName} was rejected. Review notes: ${reviewNotes}`,
            "removal_request"
        );

        emitToUser(
            result.parentId,
            "notification:new",
            notification
        );

        // Notify connected dashboards about the report update
        if (result.report) {
            emitToUser(
                result.parentId,
                "report:updated",
                result.report
            );

            emitToRole("police", "report:updated", result.report);
            emitToRole("admin", "report:updated", result.report);
        }

        res.status(200).json({
            success: true,
            message: `Removal request ${status} successfully`,
            data: result
        });

    } catch (error) {
        next(error);
    }
};

module.exports = {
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
};