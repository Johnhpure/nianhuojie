import sqlite3 from 'sqlite3';
import { open, Database } from 'sqlite';
import path from 'path';

let db: Database | null = null;

export const initDB = async () => {
    if (db) return db;

    const dbPath = path.join(__dirname, '../../activity.db');

    db = await open({
        filename: dbPath,
        driver: sqlite3.Database
    });

    console.log(`Connected to SQLite database at ${dbPath}`);

    // Create Applications Table
    await db.exec(`
        CREATE TABLE IF NOT EXISTS applications (
            id TEXT PRIMARY KEY,
            shop_name TEXT,
            contact_person TEXT,
            phone TEXT,
            status TEXT DEFAULT 'PENDING',
            product_json TEXT, -- Stores full product info
            price_json TEXT,   -- Stores full price info
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP
        )
    `);

    // Create Admins Table (Optional for future, hardcoded admin for now)
    await db.exec(`
        CREATE TABLE IF NOT EXISTS admins (
            username TEXT PRIMARY KEY,
            password TEXT
        )
    `);

    return db;
};

export const getDB = async () => {
    if (!db) {
        return await initDB();
    }
    return db;
};
