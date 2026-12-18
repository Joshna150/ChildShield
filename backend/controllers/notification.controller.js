const AppError = require("../utils/AppError");
const { parsePositiveInt } = require("../utils/validators");
const {
    getUserNotifications,
    markNotificationAsRead,
    markAllNotificationsAsRead,
    getUnreadNotificationCount
} = require("../models/notification.model");

const getNotifications = async (req, res, next) => {
    try {
        const notifications = await getUserNotifications(req.user.id);

        res.status(200).json({
            success: true,
            count: notifications.length,
            notifications
        });
    } catch (error) {
        next(error);
    }
};

const getUnreadCount = async (req, res, next) => {
    try {
        const unread_count = await getUnreadNotificationCount(req.user.id);

        res.status(200).json({
            success: true,
            unread_count
        });
    } catch (error) {
        next(error);
    }
};

const markAsRead = async (req, res, next) => {
    try {
        const id = parsePositiveInt(req.params.id, "notification ID");
        const notification = await markNotificationAsRead(id, req.user.id);

        if (!notification) {
            throw new AppError("Notification not found", 404);
        }

        res.status(200).json({
            success: true,
            message: "Notification marked as read",
            notification
        });
    } catch (error) {
        next(error);
    }
};

const markAllAsRead = async (req, res, next) => {
    try {
        const notifications = await markAllNotificationsAsRead(req.user.id);

        res.status(200).json({
            success: true,
            message: "All notifications marked as read",
            count: notifications.length
        });
    } catch (error) {
        next(error);
    }
};

module.exports = {
    getNotifications,
    getUnreadCount,
    markAsRead,
    markAllAsRead
};