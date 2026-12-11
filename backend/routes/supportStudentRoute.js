const express = require("express");
const router = express.Router();

const {
    getAllStudents,
    getStudentDetails
} = require("../controllers/supportStudentController");

const { protect } = require("../middleware/authMiddleware");

router.get("/students", protect, getAllStudents);
router.get("/students/:id", protect, getStudentDetails);

module.exports = router;