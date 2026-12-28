
const { readDB, writeDB } = require("../config/database");

// GET ALL SELLERS
async function getSellers(req, res) {
    try {
        const db = await readDB();

        const sellers = db.sellers.map(function (seller) {
            const { password, ...safeSeller } = seller;
            return safeSeller;
        });

        return res.status(200).json({
            success: true,
            sellers
        });

    } catch (error) {
        console.error("Get sellers error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to get sellers."
        });
    }
}

// APPROVE SELLER
async function approveSeller(req, res) {
    try {
        const db = await readDB();

        const seller = db.sellers.find(function (item) {
            return item.id === req.params.id;
        });

        if (!seller) {
            return res.status(404).json({
                success: false,
                message: "Seller not found."
            });
        }

        seller.status = "approved";
        seller.approvedAt = new Date().toISOString();

        await writeDB(db);

        return res.status(200).json({
            success: true,
            message: "Seller approved successfully."
        });

    } catch (error) {
        console.error("Approve seller error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to approve seller."
        });
    }
}

// REJECT SELLER
async function rejectSeller(req, res) {
    try {
        const db = await readDB();

        const seller = db.sellers.find(function (item) {
            return item.id === req.params.id;
        });

        if (!seller) {
            return res.status(404).json({
                success: false,
                message: "Seller not found."
            });
        }

        seller.status = "rejected";
        seller.rejectedAt = new Date().toISOString();

        await writeDB(db);

        return res.status(200).json({
            success: true,
            message: "Seller rejected successfully."
        });

    } catch (error) {
        console.error("Reject seller error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to reject seller."
        });
    }
}

// GET ALL SUBSCRIPTION PAYMENTS
async function getPayments(req, res) {
    try {
        const db = await readDB();

        const payments = (db.payments || []).map(function (payment) {
            const seller = db.sellers.find(function (item) {
                return item.id === payment.sellerId;
            });

            return {
                ...payment,
                sellerName: seller ? seller.name : "Unknown Seller",
                sellerEmail: seller ? seller.email : "Unknown Email"
            };
        });

        return res.status(200).json({
            success: true,
            payments
        });

    } catch (error) {
        console.error("Get payments error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to get payments."
        });
    }
}


// APPROVE SUBSCRIPTION PAYMENT
async function approvePayment(req, res) {
    try {
        const db = await readDB();

        const payment = (db.payments || []).find(function (item) {
            return item.id === req.params.id;
        });

        if (!payment) {
            return res.status(404).json({
                success: false,
                message: "Payment not found."
            });
        }

        if (payment.status !== "pending") {
            return res.status(400).json({
                success: false,
                message: "This payment has already been processed."
            });
        }

        const seller = db.sellers.find(function (item) {
            return item.id === payment.sellerId;
        });

        if (!seller) {
            return res.status(404).json({
                success: false,
                message: "Seller not found."
            });
        }

        const planDurations = {
            "Weekly": 7,
            "Monthly": 30,
            "6 Months": 180,
            "Yearly": 365
        };

        const days = planDurations[payment.plan];

        if (!days) {
            return res.status(400).json({
                success: false,
                message: "Invalid subscription plan."
            });
        }

        const now = new Date();
        const expiryDate = new Date(now);
        expiryDate.setDate(expiryDate.getDate() + days);

        payment.status = "approved";
        payment.verifiedAt = now.toISOString();

        seller.subscription = {
            plan: payment.plan,
            status: "active",
            startedAt: now.toISOString(),
            expiresAt: expiryDate.toISOString(),
            paymentId: payment.id
        };

        await writeDB(db);

        return res.status(200).json({
            success: true,
            message: "Payment approved and subscription activated."
        });

    } catch (error) {
        console.error("Approve payment error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to approve payment."
        });
    }
}

// REJECT SUBSCRIPTION PAYMENT
async function rejectPayment(req, res) {
    try {
        const db = await readDB();

        const payment = (db.payments || []).find(function (item) {
            return item.id === req.params.id;
        });

        if (!payment) {
            return res.status(404).json({
                success: false,
                message: "Payment not found."
            });
        }

        if (payment.status !== "pending") {
            return res.status(400).json({
                success: false,
                message: "This payment has already been processed."
            });
        }

        payment.status = "rejected";
        payment.rejectedAt = new Date().toISOString();

        await writeDB(db);

        return res.status(200).json({
            success: true,
            message: "Payment rejected successfully."
        });

    } catch (error) {
        console.error("Reject payment error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to reject payment."
        });
    }
}

// EXPORT FUNCTIONS
module.exports = {
    getSellers,
    approveSeller,
    rejectSeller,
    getPayments,
    approvePayment,
    rejectPayment
};
