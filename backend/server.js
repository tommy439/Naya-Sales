require("dotenv").config();

const productRoutes = require("./routes/productRoutes");
const authRoutes = require("./routes/authRoutes");
const adminRoutes = require("./routes/adminRoutes");
const paymentRoutes = require("./routes/paymentRoutes");
const express = require("express");
const cors = require("cors");

const app = express();

// Middlewares
app.use(cors());
app.use(express.json());
app.use("/api/products", productRoutes);
app.use("/api/payments", paymentRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/admin", adminRoutes);
app.use("/uploads", express.static("uploads"));

// Test route
app.get("/", function (req, res) {
    res.status(200).json({
        success: true,
        message: "Welcome to NAYA GOOD SALES API!"
    });
});

// Server port
const PORT = process.env.PORT || 3000;

// Start server
app.listen(PORT, function () {
    console.log(`NAYA GOOD SALES running on port ${PORT}`);
});
