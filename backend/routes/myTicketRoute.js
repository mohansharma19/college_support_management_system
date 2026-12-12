
const express = require("express");
const router = express.Router();

const {
    getMyTickets,
    updateMyTicket
} = require("../controllers/myTicketController");

const { protect } = require("../middleware/authMiddleware");

// GET all logged-in student's tickets
router.get("/", protect, getMyTickets);

// UPDATE logged-in student's ticket
router.put("/:id", protect, updateMyTicket);

module.exports = router;
