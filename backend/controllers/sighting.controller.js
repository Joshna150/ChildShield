const pool = require("../config/db");
const AppError = require("../utils/AppError");
const {
    SIGHTING_STATUSES,
    parsePositiveInt,
    parseCoordinate,
    parseValidDate
} = require("../utils/validators");
const { getChildReportById } = require("../models/child.model");
const {
    createSighting,
    getSightingsByReportId,
    getSightingById,
    getAllSightings,
    reviewSighting
} = require("../models/sighting.model");
const {
    createNotification,
    createNotificationsBulk
} = require("../models/notification.model");
const { emitToUser, emitToRole } = require("../utils/socket");

const submitSighting = async (req, res, next) => {
    try {
        const reportId = parsePositiveInt(req.params.reportId, "report ID");
        const report = await getChildReportById(reportId);

        if (!report) {
            throw new AppError("Missing child report not found", 404);
        }

        const {
            sighting_location,
            sighting_date,
            description,
            contact_info,
            latitude,
            longitude
        } = req.body || {};

        const cleanLocation =
            typeof sighting_location === "string" ? sighting_location.trim() : "";

        if (!cleanLocation || !sighting_date) {
            throw new AppError(
                "Sighting location and date/time are required",
                400
            );
        }

        parseValidDate(sighting_date, "sighting date", { allowFuture: false });
        const lat = parseCoordinate(latitude, "latitude");
        const lng = parseCoordinate(longitude, "longitude");

        const sighting = await createSighting({
            child_report_id: reportId,
            reported_by: req.user.id,
            sighting_location: cleanLocation,
            sighting_date,
            description: typeof description === "string" ? description.trim() : null,
            contact_info: typeof contact_info === "string" ? contact_info.trim() : null,
            latitude: lat,
            longitude: lng
        });

        const policeUsers = await pool.query(
            `SELECT id FROM users WHERE role = 'police' AND is_active = TRUE;`
        );
        const policeIds = policeUsers.rows.map((p) => p.id);

        if (policeIds.length > 0) {
            const notifs = await createNotificationsBulk(
                policeIds,
                reportId,
                "New Sighting Reported",
                `A new sighting was reported for ${report.child_name} at ${cleanLocation}.`,
                "sighting_reported"
            );
            notifs.forEach((n) => emitToUser(n.user_id, "notification:new", n));
        }

        if (report.reported_by && report.reported_by !== req.user.id) {
            const parentNotif = await createNotification(
                report.reported_by,
                reportId,
                "New Sighting Information",
                `A sighting for ${report.child_name} was reported near ${cleanLocation} and is under police review.`,
                "sighting_reported"
            );
            emitToUser(report.reported_by, "notification:new", parentNotif);
        }

        emitToRole("police", "sighting:created", sighting);

        res.status(201).json({
            success: true,
            message: "Sighting submitted successfully",
            sighting
        });
    } catch (error) {
        next(error);
    }
};

const getReportSightings = async (req, res, next) => {
    try {
        const reportId = parsePositiveInt(req.params.reportId, "report ID");
        const report = await getChildReportById(reportId);

        if (!report) {
            throw new AppError("Missing child report not found", 404);
        }

        const isOwner = report.reported_by === req.user.id;
        const isPrivileged = req.user.role === "police" || req.user.role === "admin";

        if (!isPrivileged && !isOwner) {
            throw new AppError("Access denied", 403);
        }

        const sightings = await getSightingsByReportId(reportId);

        res.status(200).json({
            success: true,
            count: sightings.length,
            sightings
        });
    } catch (error) {
        next(error);
    }
};

const listAllSightings = async (req, res, next) => {
    try {
        const { status, child_report_id, page, limit } = req.query;

        if (status && !SIGHTING_STATUSES.includes(status)) {
            throw new AppError("Invalid sighting status filter", 400);
        }

        let validReportId = null;
        if (child_report_id !== undefined && child_report_id !== "") {
            validReportId = parsePositiveInt(child_report_id, "child_report_id");
        }

        const result = await getAllSightings({
            status,
            child_report_id: validReportId,
            page,
            limit
        });

        res.status(200).json({
            success: true,
            count: result.sightings.length,
            sightings: result.sightings,
            pagination: result.pagination
        });
    } catch (error) {
        next(error);
    }
};

const reviewSightingController = async (req, res, next) => {
    try {
        const id = parsePositiveInt(req.params.id, "sighting ID");
        const { status, review_notes } = req.body || {};

        if (!status || !["verified", "dismissed"].includes(status)) {
            throw new AppError(
                "Invalid sighting status. Allowed values: verified, dismissed",
                400
            );
        }

        const existing = await getSightingById(id);
        if (!existing) {
            throw new AppError("Sighting not found", 404);
        }

        const updated = await reviewSighting(id, {
            status,
            reviewed_by: req.user.id,
            review_notes: typeof review_notes === "string" ? review_notes.trim() : null
        });

        if (existing.report_owner_id) {
            const ownerNotif = await createNotification(
                existing.report_owner_id,
                existing.child_report_id,
                `Sighting ${status === "verified" ? "Verified" : "Dismissed"}`,
                `A reported sighting for ${existing.child_name} at ${existing.sighting_location} was marked as ${status}.`,
                "sighting_reviewed"
            );
            emitToUser(existing.report_owner_id, "notification:new", ownerNotif);
        }

        if (
            existing.reported_by &&
            existing.reported_by !== existing.report_owner_id
        ) {
            const reporterNotif = await createNotification(
                existing.reported_by,
                existing.child_report_id,
                "Sighting Review Update",
                `Your sighting report for ${existing.child_name} was marked as ${status}.`,
                "sighting_reviewed"
            );
            emitToUser(existing.reported_by, "notification:new", reporterNotif);
        }

        res.status(200).json({
            success: true,
            message: `Sighting marked as ${status}`,
            sighting: updated
        });
    } catch (error) {
        next(error);
    }
};

module.exports = {
    submitSighting,
    getReportSightings,
    listAllSightings,
    reviewSightingController
};
