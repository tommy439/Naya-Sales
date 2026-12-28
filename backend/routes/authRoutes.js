
const express = require("express");
const router = express.Router();

const {
    registerSeller,
    loginSeller,
    loginAdmin
} = require("../controllers/authController");

// Seller registration
router.post("/seller/register", registerSeller);

// Seller login
router.post("/seller/login", loginSeller);

// Admin login
router.post("/admin/login", loginAdmin);

module.exports = router;
