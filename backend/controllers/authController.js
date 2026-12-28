
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const { readDB, writeDB } = require("../config/database");

// ==================================
// SELLER REGISTRATION
// ==================================


async function registerSeller(req, res) {
    try {
        const {
            firstName,
            middleName,
            otherName,
            dob,
            age,
            ethnicity,
            phone,
            email,
            country,
            state,
            city,
            postalCode,
            address,
            whatsapp,
            whatsappUsername,
            facebook,
            instagram,
            twitter,
            otherPlatform,
            otherUsername,
            password,
            confirmPassword,
            terms
        } = req.body;

        // Check required fields
        if (
            !firstName || !middleName || !otherName ||
            !dob || !age || !ethnicity || !phone || !email ||
            !country || !state || !city || !address ||
            !otherPlatform || !otherUsername ||
            !password || !confirmPassword || !terms
        ) {
            return res.status(400).json({
                success: false,
                message: "Please complete all required fields."
            });
        }

        // Validate password
        if (password.length < 8) {
            return res.status(400).json({
                success: false,
                message: "Password must be at least 8 characters."
            });
        }

        if (password !== confirmPassword) {
            return res.status(400).json({
                success: false,
                message: "Your passwords do not match."
            });
        }

        // Validate date of birth and age on the server
        const birthDate = new Date(dob + "T00:00:00");
        const today = new Date();

        if (Number.isNaN(birthDate.getTime()) || birthDate > today) {
            return res.status(400).json({
                success: false,
                message: "Please provide a valid date of birth."
            });
        }

        let calculatedAge = today.getFullYear() - birthDate.getFullYear();

        if (
            today.getMonth() < birthDate.getMonth() ||
            (
                today.getMonth() === birthDate.getMonth() &&
                today.getDate() < birthDate.getDate()
            )
        ) {
            calculatedAge--;
        }

        if (calculatedAge < 18) {
            return res.status(400).json({
                success: false,
                message: "You must be at least 18 years old to register."
            });
        }

        const db = await readDB();
        const normalizedEmail = email.trim().toLowerCase();

        const existingSeller = db.sellers.find(function (seller) {
            return seller.email === normalizedEmail;
        });

        if (existingSeller) {
            return res.status(409).json({
                success: false,
                message: "An account with this email already exists."
            });
        }

        // Hash password
        const hashedPassword = await bcrypt.hash(password, 12);

        // Create seller account
        const newSeller = {
            id: "seller_" + Date.now(),

            // Personal information
            name: [
                firstName.trim(),
                middleName.trim(),
                otherName.trim()
            ].join(" "),

            firstName: firstName.trim(),
            middleName: middleName.trim(),
            otherName: otherName.trim(),
            dob: dob,
            age: calculatedAge,
            ethnicity: ethnicity.trim(),

            // Contact information
            phone: phone.trim(),
            email: normalizedEmail,

            // Residential address
            country: country,
            state: state.trim(),
            city: city.trim(),
            postalCode: postalCode ? postalCode.trim() : "",
            address: address.trim(),

            // Social media information
            whatsapp: whatsapp ? whatsapp.trim() : "",
            whatsappUsername: whatsappUsername ? whatsappUsername.trim() : "",
            facebook: facebook ? facebook.trim() : "",
            instagram: instagram ? instagram.trim() : "",
            twitter: twitter ? twitter.trim() : "",
            otherPlatform: otherPlatform.trim(),
            otherUsername: otherUsername.trim(),

            // Account security
            password: hashedPassword,

            // Account approval
            status: "pending",
            createdAt: new Date().toISOString()
        };

        db.sellers.push(newSeller);

        await writeDB(db);

        return res.status(201).json({
            success: true,
            message: "Registration successful. Please wait for admin approval."
        });

    } catch (error) {
        console.error("Seller registration error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to register seller."
        });
    }
}


// ==================================
// SELLER LOGIN
// ==================================

async function loginSeller(req, res) {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({
                success: false,
                message: "Email and password are required."
            });
        }

        const db = await readDB();
        const normalizedEmail = email.trim().toLowerCase();

        const seller = db.sellers.find(function (item) {
            return item.email === normalizedEmail;
        });

        if (!seller) {
            return res.status(401).json({
                success: false,
                message: "Invalid email or password."
            });
        }

        const passwordIsCorrect = await bcrypt.compare(
            password,
            seller.password
        );

        if (!passwordIsCorrect) {
            return res.status(401).json({
                success: false,
                message: "Invalid email or password."
            });
        }

        if (seller.status !== "approved") {
            return res.status(403).json({
                success: false,
                message: "Your seller account is waiting for admin approval."
            });
        }

        if (!process.env.JWT_SECRET) {
            throw new Error("JWT_SECRET is missing.");
        }

        const token = jwt.sign(
            {
                id: seller.id,
                role: "seller"
            },
            process.env.JWT_SECRET,
            { expiresIn: "7d" }
        );

        return res.status(200).json({
            success: true,
            message: "Login successful.",
            token: token,
            seller: {
                id: seller.id,
                name: seller.name,
                storeName: seller.storeName,
                email: seller.email
            }
        });

    } catch (error) {
        console.error("Seller login error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to log in."
        });
    }
}


// ==================================
// ADMIN LOGIN
// ==================================

async function loginAdmin(req, res) {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({
                success: false,
                message: "Email and password are required."
            });
        }

        const db = await readDB();

        const admin = db.admins.find(function (item) {
            return item.email === email.trim().toLowerCase();
        });

        if (!admin) {
            return res.status(401).json({
                success: false,
                message: "Invalid email or password."
            });
        }

        const passwordIsCorrect = await bcrypt.compare(
            password,
            admin.password
        );

        if (!passwordIsCorrect) {
            return res.status(401).json({
                success: false,
                message: "Invalid email or password."
            });
        }

        if (!process.env.JWT_SECRET) {
            throw new Error("JWT_SECRET is missing.");
        }

        const token = jwt.sign(
            {
                id: admin.id,
                role: "admin"
            },
            process.env.JWT_SECRET,
            { expiresIn: "7d" }
        );

        return res.status(200).json({
            success: true,
            message: "Admin login successful.",
            token: token,
            admin: {
                id: admin.id,
                name: admin.name,
                email: admin.email
            }
        });

    } catch (error) {
        console.error("Admin login error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to log in."
        });
    }
}


// ==================================
// EXPORT FUNCTIONS
// ==================================

module.exports = {
    registerSeller,
    loginSeller,
    loginAdmin
};
