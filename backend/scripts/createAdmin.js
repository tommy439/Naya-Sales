require("dotenv").config();

const bcrypt = require("bcryptjs");
const { readDB, writeDB } = require("../config/database");

async function createAdmin() {
    try {
        const name = process.env.ADMIN_NAME;
        const email = process.env.ADMIN_EMAIL;
        const password = process.env.ADMIN_PASSWORD;

        if (!name || !email || !password) {
            console.log("Please add admin details to your .env file.");
            return;
        }

        if (password.length < 12) {
            console.log("Admin password must be at least 12 characters.");
            return;
        }

        const db = await readDB();

        const existingAdmin = db.admins.find(function (admin) {
            return admin.email === email.toLowerCase();
        });

        if (existingAdmin) {
            console.log("This admin account already exists.");
            return;
        }

        const hashedPassword = await bcrypt.hash(password, 12);

        const admin = {
            id: "admin_" + Date.now(),
            name: name,
            email: email.toLowerCase(),
            password: hashedPassword,
            role: "admin",
            createdAt: new Date().toISOString()
        };

        db.admins.push(admin);

        await writeDB(db);

        console.log("Admin account created successfully!");

    } catch (error) {
        console.error("Admin setup failed:", error);
    }
}

createAdmin();