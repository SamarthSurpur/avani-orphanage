const express = require('express');
const bodyParser = require('body-parser');
const mysql = require('mysql2');
const path = require('path');
require('dotenv').config();

const app = express();
app.use(bodyParser.urlencoded({ extended: true }));
app.use(bodyParser.json());
app.use(express.static(path.join(__dirname, 'public')));

// MySQL connection
const connection = mysql.createConnection({
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASS || '',
    database: process.env.DB_NAME || 'avani_db'
});

connection.connect(err => {
    if (err) {
        console.log('MySQL connection error:', err);
    } else {
        console.log('Connected to MySQL (dummy)');
        const createTable = `
        CREATE TABLE IF NOT EXISTS contact_messages (
            id INT AUTO_INCREMENT PRIMARY KEY,
            name VARCHAR(255),
            email VARCHAR(255),
            message TEXT,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )`;
        connection.query(createTable, () => {});
    }
});

app.post('/api/contact', (req, res) => {
    const { name, email, message } = req.body;
    connection.query('INSERT INTO contact_messages (name,email,message) VALUES (?,?,?)', [name,email,message], (err) => {
        if (err) return res.status(500).send('DB Error');
        res.send('Message saved');
    });
});

app.get('/api/messages', (req,res) => {
    connection.query('SELECT * FROM contact_messages', (err,results) => {
        if(err) return res.status(500).send('DB Error');
        res.json(results);
    });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
