
const express = require("express");
const router = express.Router();

const { getMyTickets } = require("../controllers/myTicketController");
const { protect } = require("../middleware/authMiddleware");

router.get("/", protect, getMyTickets);

module.exports = router;
