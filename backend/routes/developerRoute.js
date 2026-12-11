
const express = require("express");
const router = express.Router();

const {
    getDeveloperDashboard,
    getAssignedTickets,
    getDeveloperTicketDetails,
    updateDeveloperTicketStatus,
    addDeveloperComment,
    getDeveloperProfile,
    updateDeveloperProfile,
    changeDeveloperPassword
} = require("../controllers/developerController");

const {
    getDeveloperNotifications,
    markNotificationAsRead,
    markAllNotificationsAsRead
} = require("../controllers/developerNotificationController");

const {
    protect,
    authorize
} = require("../middleware/authMiddleware");

// Developer authentication
router.use(protect, authorize("developer"));

// Dashboard
router.get("/dashboard", getDeveloperDashboard);

// Profile
router.get("/profile", getDeveloperProfile);
router.put("/profile", updateDeveloperProfile);
router.put("/change-password", changeDeveloperPassword);

// Tickets
router.get("/tickets", getAssignedTickets);
router.get("/tickets/:id", getDeveloperTicketDetails);
router.put("/tickets/:id/status", updateDeveloperTicketStatus);
router.post("/tickets/:id/comments", addDeveloperComment);

// Notifications
router.get("/notifications", getDeveloperNotifications);
router.patch("/notifications/read-all", markAllNotificationsAsRead);
router.patch("/notifications/:id/read", markNotificationAsRead);

module.exports = router;
