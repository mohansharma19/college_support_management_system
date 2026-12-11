
const express = require("express");
const router = express.Router();

const {
    assignTicket
} = require("../controllers/assignTicketController");

const {
    protect,
    authorize
} = require("../middleware/authMiddleware");

router.patch(
    "/:ticketId/assign",
    protect,
    authorize("support"),
    assignTicket
);

module.exports = router;
