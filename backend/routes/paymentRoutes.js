
const express = require("express");
const router = express.Router();

const { submitPayment } = require("../controllers/paymentController");

const {
    protect,
    sellerOnly
} = require("../middleware/authMiddleware");

router.post("/", protect, sellerOnly, submitPayment);

module.exports = router;
