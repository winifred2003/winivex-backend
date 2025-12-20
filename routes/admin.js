const express = require('express');
const knex = require('../config/database');
const { authenticateAdmin } = require('../middleware/auth');
const router = express.Router();

// Get system stats
router.get('/stats', authenticateAdmin, async (req, res) => {
  try {
    const totalUsers = await knex('users').count('id as count').first();
    const totalOrders = await knex('orders').count('id as count').first();
    const pendingOrders = await knex('orders')
      .whereIn('status', ['pending', 'confirmed', 'processing'])
      .count('id as count')
      .first();
    const todayRevenue = await knex('orders')
      .where({ status: 'delivered' })
      .whereRaw('DATE(created_at) = DATE(?)', [new Date()])
      .sum('total as total')
      .first();

    res.json({
      totalUsers: totalUsers.count,
      totalOrders: totalOrders.count,
      pendingOrders: pendingOrders.count,
      todayRevenue: todayRevenue.total || 0
    });
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
});

// Get all users
router.get('/users', authenticateAdmin, async (req, res) => {
  try {
    const users = await knex('users').select('id', 'name', 'email', 'phone', 'role', 'created_at');
    res.json(users);
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
});

// Get all orders
router.get('/orders', authenticateAdmin, async (req, res) => {
  try {
    const orders = await knex('orders')
      .join('users', 'orders.user_id', 'users.id')
      .select('orders.*', 'users.name as user_name', 'users.email');
    res.json(orders);
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;