
const express = require("express");
const router = express.Router();

const {
    getSupportProfile,
    updateSupportProfile
} = require("../controllers/supportProfileController");

const { protect } = require("../middleware/authMiddleware");

// Get logged-in support profile
router.get("/me", protect, getSupportProfile);

// Update support profile
router.put("/update", protect, updateSupportProfile);

module.exports = router;
