const express = require("express");

const router = express.Router();

const {
    getNotifications,
    getUnreadCount,
    markAsRead,
    markAllAsRead
} = require("../controllers/notification.controller");

const { authenticateUser } = require("../middleware/auth.middleware");

router.get("/", authenticateUser, getNotifications);
router.get("/unread-count", authenticateUser, getUnreadCount);
router.patch("/read-all", authenticateUser, markAllAsRead);
router.patch("/:id/read", authenticateUser, markAsRead);

module.exports = router;