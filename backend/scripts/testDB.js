require("dotenv").config();

const { readDB, writeDB, pool } = require("../config/database");

async function testDB() {
    try {
        const db = await readDB();

        await writeDB(db);

        const updatedDB = await readDB();

        console.log("Database read and write successful!");

        Object.keys(updatedDB).forEach(function (section) {
            console.log(section + ": " + updatedDB[section].length);
        });

    } catch (error) {
        console.error("Database test failed:", error.message);
    } finally {
        await pool.end();
    }
}

testDB();