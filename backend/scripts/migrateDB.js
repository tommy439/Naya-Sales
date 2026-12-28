require("dotenv").config();

const fs = require("fs");
const path = require("path");
const { pool } = require("../config/database");

async function migrateDB() {
    try {
        // Read existing local database
        const dbPath = path.join(__dirname, "../db.json");
        const data = JSON.parse(
            fs.readFileSync(dbPath, "utf8")
        );

        // Transfer data to Supabase
        await pool.query(
            `INSERT INTO app_state (id, data, updated_at)
             VALUES (1, $1, NOW())
             ON CONFLICT (id)
             DO UPDATE SET data = EXCLUDED.data,
                           updated_at = NOW()`,
            [JSON.stringify(data)]
        );

        console.log("Database migration successful!");
        console.log("Your existing records are now in Supabase.");

    } catch (error) {
        console.error("Migration failed:", error.message);
    } finally {
        await pool.end();
    }
}

migrateDB();