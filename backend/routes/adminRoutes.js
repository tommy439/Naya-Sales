
const express = require("express");
const router = express.Router();

const {
    getSellers,
    approveSeller,
    rejectSeller,
    getPayments,
    approvePayment,
    rejectPayment
} = require("../controllers/adminController");

const {
    protect,
    adminOnly
} = require("../middleware/authMiddleware");

// All admin routes require admin authentication
router.use(protect, adminOnly);

// Seller management
router.get("/sellers", getSellers);
router.patch("/sellers/:id/approve", approveSeller);
router.patch("/sellers/:id/reject", rejectSeller);
router.get("/payments", getPayments);
router.patch("/payments/:id/approve", approvePayment);
router.patch("/payments/:id/reject", rejectPayment);


module.exports = router;
