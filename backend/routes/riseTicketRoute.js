const express = require("express");
const router = express.Router();

const { createTicket } = require("../controllers/riseTicketControllers");
const { protect } = require("../middleware/authMiddleware");

console.log("createTicket:", typeof createTicket);
console.log("protect:", typeof protect);

router.post("/", protect, createTicket);

module.exports = router;