const jwt = require("jsonwebtoken");

function protect(req, res, next) {
    try {
        const authHeader = req.headers.authorization;

        if (!authHeader || !authHeader.startsWith("Bearer ")) {
            return res.status(401).json({
                success: false,
                message: "Please log in first."
            });
        }

        const token = authHeader.split(" ")[1];

        const decoded = jwt.verify(
            token,
            process.env.JWT_SECRET
        );

        req.user = decoded;

        next();

    } catch (error) {
        return res.status(401).json({
            success: false,
            message: "Invalid or expired token."
        });
    }
}

function adminOnly(req, res, next) {
    if (!req.user || req.user.role !== "admin") {
        return res.status(403).json({
            success: false,
            message: "Admin permission required."
        });
    }

    next();
}

function sellerOnly(req, res, next) {
    if (!req.user || req.user.role !== "seller") {
        return res.status(403).json({
            success: false,
            message: "Access denied. Sellers only."
        });
    }

    next();
}

module.exports = {
    protect,
    adminOnly,
    sellerOnly
};