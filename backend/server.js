// backend/server.js

const express = require('express');
const mysql = require('mysql2/promise');
const cors = require('cors');

const app = express();
const port = 3001;

// --- Middleware ---
app.use(cors());
app.use(express.json());

// --- Database Connection ---
const dbConfig = {
    host: 'localhost',
    user: 'naveen_kumar',
    password: 'Probe)(*&4321',
    database: 'codexdb'
};

// --- API ROUTES ---

// Endpoint to get a list of all data tables
app.get('/api/tables', async (req, res) => {
    let db;
    try {
        db = await mysql.createConnection(dbConfig);
        const [tableRows] = await db.execute('SHOW TABLES');
        const allTableNames = tableRows.map(row => Object.values(row)[0]);
        // Filter out our own metadata tables
        const dataTableNames = allTableNames.filter(name => name !== 'column_metadata' && name !== 'filter_keywords');
        res.json(dataTableNames);
    } catch (error) {
        console.error('API Error /api/tables:', error);
        res.status(500).json({ error: 'Failed to fetch table list.' });
    } finally {
        if (db) db.end();
    }
});

// Dynamic endpoint to get data and metadata for ANY table
app.get('/api/table/:tableName', async (req, res) => {
    const { tableName } = req.params;
    let db;
    try {
        db = await mysql.createConnection(dbConfig);

        // Query 1: Get the actual data
        const [data] = await db.query('SELECT * FROM ??', [tableName]);

        // Query 2: Get the pre-generated metadata
        const [metadata] = await db.query('SELECT * FROM column_metadata WHERE table_name = ?', [tableName]);
        
        // Combine into a single response
        res.json({ data, metadata });

    } catch (error) {
        console.error(`API Error /api/table/${tableName}:`, error);
        res.status(500).json({ error: `Failed to fetch data for table ${tableName}.` });
    } finally {
        if (db) db.end();
    }
});

// A simple login endpoint (can be made more secure later)
app.post('/api/login', (req, res) => {
    const { uid, pwd } = req.body;
    // In a real app, you would check this against a 'users' table in your database
    if (uid === '123' && pwd === '123') {
        res.json({ success: true, message: 'Login successful' });
    } else {
        res.status(401).json({ success: false, message: 'Invalid credentials' });
    }
});

app.listen(port, () => {
    console.log(`Backend server is running on http://localhost:${port}`);
});