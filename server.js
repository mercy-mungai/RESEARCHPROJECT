const express = require('express');
const sqlite3 = require('sqlite3');
const { open } = require('sqlite');
const cors = require('cors');
const path = require('path');

const app = express();
const PORT = 3000;

// 1. Middleware
app.use(cors());
app.use(express.json()); 
app.use(express.static('public')); 

let db;

// 2. Database Initialization & Schema
(async () => {
    db = await open({
        filename: './library.db',
        driver: sqlite3.Database
    });
    console.log('✅ Connected to library.db');

    // Create Members Table
    await db.exec(`
        CREATE TABLE IF NOT EXISTS members (
            card_id TEXT PRIMARY KEY,
            name TEXT NOT NULL,
            email TEXT,
            type TEXT,
            dept TEXT
        );
    `);

    // Create Books Table
    await db.exec(`
        CREATE TABLE IF NOT EXISTS books (
            isbn TEXT PRIMARY KEY,
            title TEXT NOT NULL,
            author TEXT,
            category TEXT,
            total_qty INTEGER DEFAULT 1,
            available_qty INTEGER DEFAULT 1
        );
    `);

    // Create Transactions Table
    await db.exec(`
        CREATE TABLE IF NOT EXISTS transactions (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            member_id TEXT,
            book_isbn TEXT,
            issue_date TEXT,
            due_date TEXT,
            status TEXT DEFAULT 'Issued',
            FOREIGN KEY(member_id) REFERENCES members(card_id),
            FOREIGN KEY(book_isbn) REFERENCES books(isbn)
        );
    `);
    
    console.log('📊 Database Tables Initialized.');
})();

// --- 3. API ROUTES ---

// --- AUTHENTICATION ---
// Hardcoded admin for initial setup
const ADMIN_USER = { username: "admin", password: "password123" };

app.post('/api/login', (req, res) => {
    const { username, password } = req.body;
    
    if (username === ADMIN_USER.username && password === ADMIN_USER.password) {
        res.json({ success: true, message: "Login successful!" });
    } else {
        res.status(401).json({ success: false, message: "Invalid username or password" });
    }
});

// --- MEMBER ROUTES ---
app.get('/api/members', async (req, res) => {
    const members = await db.all('SELECT * FROM members');
    res.json(members);
});

app.post('/api/members', async (req, res) => {
    const { card_id, name, email, type, dept } = req.body;
    try {
        await db.run(
            'INSERT INTO members (card_id, name, email, type, dept) VALUES (?, ?, ?, ?, ?)',
            [card_id, name, email, type, dept]
        );
        res.status(201).json({ message: 'Member added successfully' });
    } catch (err) {
        res.status(400).json({ error: 'Card ID already exists' });
    }
});

// --- BOOK ROUTES ---
app.get('/api/books', async (req, res) => {
    const books = await db.all('SELECT * FROM books');
    res.json(books);
});

app.post('/api/books', async (req, res) => {
    const { isbn, title, author, category, total_qty } = req.body;
    try {
        await db.run(
            'INSERT INTO books (isbn, title, author, category, total_qty, available_qty) VALUES (?, ?, ?, ?, ?, ?)',
            [isbn, title, author, category, total_qty, total_qty]
        );
        res.status(201).json({ message: 'Book added successfully' });
    } catch (err) {
        res.status(400).json({ error: 'ISBN already exists' });
    }
});

// --- TRANSACTION ROUTES ---
app.get('/api/transactions', async (req, res) => {
    const txns = await db.all(`
        SELECT t.*, m.name as member_name, b.title as book_title 
        FROM transactions t
        JOIN members m ON t.member_id = m.card_id
        JOIN books b ON t.book_isbn = b.isbn
        ORDER BY t.id DESC
    `);
    res.json(txns);
});

// Issue Book
app.post('/api/transactions', async (req, res) => {
    const { member_id, book_isbn, issue_date, due_date } = req.body;
    try {
        await db.run('BEGIN TRANSACTION');
        
        const book = await db.get('SELECT available_qty FROM books WHERE isbn = ?', [book_isbn]);
        if (!book || book.available_qty <= 0) {
            throw new Error('Book not available');
        }

        await db.run(
            'INSERT INTO transactions (member_id, book_isbn, issue_date, due_date) VALUES (?, ?, ?, ?)',
            [member_id, book_isbn, issue_date, due_date]
        );

        await db.run(
            'UPDATE books SET available_qty = available_qty - 1 WHERE isbn = ?',
            [book_isbn]
        );

        await db.run('COMMIT');
        res.status(201).json({ message: 'Book issued successfully' });
    } catch (err) {
        await db.run('ROLLBACK');
        res.status(400).json({ error: err.message });
    }
});

// Return Book
app.put('/api/transactions/:id/return', async (req, res) => {
    const txnId = req.params.id;
    try {
        const txn = await db.get('SELECT * FROM transactions WHERE id = ?', [txnId]);
        if (!txn || txn.status === 'Returned') {
            return res.status(400).json({ error: 'Invalid transaction' });
        }

        await db.run('BEGIN TRANSACTION');
        await db.run('UPDATE transactions SET status = "Returned" WHERE id = ?', [txnId]);
        await db.run('UPDATE books SET available_qty = available_qty + 1 WHERE isbn = ?', [txn.book_isbn]);
        await db.run('COMMIT');
        
        res.json({ message: 'Book returned successfully' });
    } catch (err) {
        await db.run('ROLLBACK');
        res.status(500).json({ error: 'Server error' });
    }
});

// --- DELETE ROUTES ---
app.delete('/api/members/:id', async (req, res) => {
    await db.run('DELETE FROM members WHERE card_id = ?', [req.params.id]);
    res.json({ message: 'Member deleted' });
});

app.delete('/api/books/:isbn', async (req, res) => {
    await db.run('DELETE FROM books WHERE isbn = ?', [req.params.isbn]);
    res.json({ message: 'Book deleted' });
});

// 4. Start Server
app.listen(PORT, () => {
    console.log(`🚀 Server running at http://localhost:${PORT}`);
});