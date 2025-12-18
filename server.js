const express = require('express');
const cors = require('cors');
const db = require('./db');

const app = express();

// Middlewares
app.use(cors());
app.use(express.json());

/**
 * GET ALL CUSTOMERS
 * URL: /customers
 */
app.get('/customers', (req, res) => {
  db.query('SELECT * FROM customers', (err, results) => {
    if (err) {
      return res.status(500).json({ error: 'Database error' });
    }
    res.json(results);
  });
});

/**
 * MAKE PAYMENT
 * URL: /payments
 */
app.post('/payments', (req, res) => {
  const { account_number, amount } = req.body;

  if (!account_number || !amount) {
    return res.status(400).json({ error: 'Missing fields' });
  }

  const query = `
    INSERT INTO payments (account_number, payment_amount, status)
    VALUES (?, ?, ?)
  `;

  db.query(query, [account_number, amount, 'SUCCESS'], err => {
    if (err) {
      return res.status(500).json({ error: 'Payment failed' });
    }
    res.json({ message: 'Payment successful' });
  });
});

/**
 * GET PAYMENT HISTORY BY ACCOUNT NUMBER
 * URL: /payments/:account_number
 */
app.get('/payments/:account', (req, res) => {
  const account = req.params.account;

  db.query(
    `SELECT payment_amount, payment_date, status 
     FROM payments 
     WHERE account_number = ?
     ORDER BY payment_date DESC`,
    [account],
    (err, results) => {
      if (err) {
        return res.status(500).json({ error: 'Database error' });
      }
      res.json(results);
    }
  );
});

// Start server
const PORT = 5000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
