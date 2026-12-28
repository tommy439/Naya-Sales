const { Pool } = require("pg");

const pool = new Pool({
    connectionString: process.env.DATABASE_URL,
    ssl: {
        rejectUnauthorized: false
    }
});

async function readDB() {
    const result = await pool.query(
        "SELECT data FROM app_state WHERE id = 1"
    );

    if (result.rows.length === 0) {
        throw new Error("Database has not been initialized yet.");
    }

    return result.rows[0].data;
}

async function writeDB(data) {
    await pool.query(
        `INSERT INTO app_state (id, data, updated_at)
         VALUES (1, $1, NOW())
         ON CONFLICT (id)
         DO UPDATE SET data = EXCLUDED.data,
                       updated_at = NOW()`,
        [JSON.stringify(data)]
    );
}

module.exports = {
    readDB,
    writeDB,
    pool
};