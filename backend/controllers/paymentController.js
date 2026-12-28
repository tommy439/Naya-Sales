
const { readDB, writeDB } = require("../config/database");

const subscriptionPlans = {
    "Weekly": 90,
    "Monthly": 250,
    "6 Months": 470,
    "Yearly": 999
};

async function submitPayment(req, res) {
    try {
        const { plan, transactionId } = req.body;

        if (!plan || !transactionId) {
            return res.status(400).json({
                success: false,
                message: "Plan and transaction ID are required."
            });
        }

        if (!subscriptionPlans[plan]) {
            return res.status(400).json({
                success: false,
                message: "Invalid subscription plan."
            });
        }

        const txid = transactionId.trim().toLowerCase();

        if (!/^[a-f0-9]{64}$/.test(txid)) {
            return res.status(400).json({
                success: false,
                message: "Please enter a valid Bitcoin transaction ID."
            });
        }

        const db = await readDB();

        if (!db.payments) {
            db.payments = [];
        }

        const existingPayment = db.payments.find(function (payment) {
            return payment.transactionId === txid;
        });

        if (existingPayment) {
            return res.status(409).json({
                success: false,
                message: "This transaction ID has already been submitted."
            });
        }

        const payment = {
            id: Date.now().toString(),
            sellerId: req.user.id,
            plan: plan,
            amountUSD: subscriptionPlans[plan],
            transactionId: txid,
            paymentMethod: "Bitcoin",
            status: "pending",
            createdAt: new Date().toISOString()
        };

        db.payments.push(payment);

        await writeDB(db);

        return res.status(201).json({
            success: true,
            message: "Payment submitted successfully. Awaiting admin verification."
        });

    } catch (error) {
        console.error("Payment submission error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to submit payment."
        });
    }
}

module.exports = { submitPayment };
