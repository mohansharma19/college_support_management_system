
const express = require("express");
const router = express.Router();

const {
    getSupportDashboard,
    getAllTickets,
    getMyTickets,
    getTicketDetails,
    updateTicketStatus,
    getSupportDevelopers
} = require("../controllers/supportDashboardController");

const { protect } = require("../middleware/authMiddleware");

// ==========================================
// SUPPORT DASHBOARD
// ==========================================

router.get("/dashboard", protect, getSupportDashboard);

// ==========================================
// ALL TICKETS
// ==========================================

router.get("/tickets", protect, getAllTickets);

// ==========================================
// MY ASSIGNED TICKETS
// ==========================================

router.get("/my-tickets", protect, getMyTickets);

// ==========================================
// GET ALL DEVELOPERS
// ==========================================

router.get("/developers", protect, getSupportDevelopers);

// ==========================================
// TICKET DETAILS
// ==========================================

router.get("/tickets/:id", protect, getTicketDetails);

// ==========================================
// UPDATE TICKET STATUS
// ==========================================

router.put("/tickets/:id/status", protect, updateTicketStatus);

module.exports = router;
