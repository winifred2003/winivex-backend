const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const knex = require('../config/database');
const { authenticateToken } = require('../middleware/auth'); // ADD THIS LINE
const router = express.Router();

// Register
router.post('/register', async (req, res) => {
  try {
    const { name, email, phone, password, role = 'customer' } = req.body;
    if (!name || !email || !phone || !password) return res.status(400).json({ error: 'All fields required' });
    const existing = await knex('users').where({ email }).orWhere({ phone }).first();
    if (existing) return res.status(400).json({ error: 'User exists' });
    const hashed = await bcrypt.hash(password, parseInt(process.env.BCRYPT_SALT_ROUNDS));
    const [id] = await knex('users').insert({ name, email, phone, password: hashed, role });
    const user = await knex('users').where({ id }).first();
    const token = jwt.sign({ userId: user.id }, process.env.JWT_SECRET, { expiresIn: '7d' });
    const { password: _, ...userData } = user;
    res.status(201).json({ message: 'User created', user: userData, token });
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
});

// Login
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await knex('users').where({ email }).first();
    if (!user || !(await bcrypt.compare(password, user.password))) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }
    const token = jwt.sign({ userId: user.id }, process.env.JWT_SECRET, { expiresIn: '7d' });
    const { password: _, ...userData } = user;
    res.json({ message: 'Login successful', user: userData, token });
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
});

// Get current user (requires authentication)
router.get('/me', authenticateToken, async (req, res) => {
  try {
    const { password: _, ...userData } = req.user;
    res.json(userData);
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;