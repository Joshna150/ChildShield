const AppError = require("../utils/AppError");
const {
    REPORT_STATUSES,
    parsePositiveInt,
    parseOptionalInt
} = require("../utils/validators");
const {
    getPoliceDashboardStats,
    getPoliceReports,
    getPoliceReportById,
    updatePoliceReportStatus
} = require("../models/police.model");
const { createNotification } = require("../models/notification.model");
const { emitToUser, emitToRole } = require("../utils/socket");
const { verifyReportController } = require("./child.controller");

const getPoliceDashboard = async (_req, res, next) => {
    try {
        const dashboard = await getPoliceDashboardStats();

        res.status(200).json({
            success: true,
            message: "Police dashboard data fetched successfully",
            dashboard
        });
    } catch (error) {
        next(error);
    }
};

const getPoliceReportsController = async (req, res, next) => {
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

        const result = await getPoliceReports(filters);

        res.status(200).json({
            success: true,
            message: "Police reports fetched successfully",
            count: result.reports.length,
            reports: result.reports,
            pagination: result.pagination
        });
    } catch (error) {
        next(error);
    }
};

const getPoliceReport = async (req, res, next) => {
    try {
        const id = parsePositiveInt(req.params.id, "report ID");
        const report = await getPoliceReportById(id);

        if (!report) {
            throw new AppError("Missing child report not found", 404);
        }

        res.status(200).json({
            success: true,
            message: "Police report fetched successfully",
            report
        });
    } catch (error) {
        next(error);
    }
};

const updatePoliceStatus = async (req, res, next) => {
    try {
        const id = parsePositiveInt(req.params.id, "report ID");
        const { status, notes } = req.body || {};

        if (!status || !REPORT_STATUSES.includes(status)) {
            throw new AppError(
                `Invalid status. Allowed values are: ${REPORT_STATUSES.join(", ")}`,
                400
            );
        }

        const cleanNotes = typeof notes === "string" ? notes.trim() : null;
        const report = await updatePoliceReportStatus(
            id,
            status,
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

module.exports = {
    getPoliceDashboard,
    getPoliceReportsController,
    getPoliceReport,
    updatePoliceStatus,
    verifyPoliceReport: verifyReportController
};