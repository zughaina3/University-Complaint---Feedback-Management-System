import fs from 'fs';
import path from 'path';
import pg from 'pg';
import dotenv from 'dotenv';
import { fileURLToPath } from 'url';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const pool = new pg.Pool({
    connectionString: process.env.DATABASE_URL,
});

async function initDb() {
    const schemaPath = path.join(__dirname, '../database/schema.sql');

    try {
        console.log('Reading schema file...');
        const schemaSql = fs.readFileSync(schemaPath, 'utf8');

        console.log('Connecting to database...');
        const client = await pool.connect();

        try {
            console.log('Executing schema...');
            await client.query(schemaSql);
            console.log('✅ Database initialized successfully!');
            console.log('Tables created: users, departments, complaints, feedback');
            console.log('Default Admin created: admin@university.edu / admin123');
        } finally {
            client.release();
        }
    } catch (err) {
        console.error('❌ Error initializing database:', err);
    } finally {
        await pool.end();
    }
}

initDb();
