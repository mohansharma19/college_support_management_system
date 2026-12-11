
const express = require("express");
const router = express.Router();

const {
    getSupportNotifications,
    markNotificationRead,
    markAllNotificationsRead,
    deleteNotification
} = require("../controllers/supportNotificationController");

const { protect } = require("../middleware/authMiddleware");

// Get all support notifications
router.get("/", protect, getSupportNotifications);

// Mark all as read
router.put("/read-all", protect, markAllNotificationsRead);

// Mark single notification as read
router.put("/:id/read", protect, markNotificationRead);

// Delete notification
router.delete("/:id", protect, deleteNotification);

module.exports = router;
