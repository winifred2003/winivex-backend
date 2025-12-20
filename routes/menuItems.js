const express = require('express');
const knex = require('../config/database');
const { authenticateToken } = require('../middleware/auth');
const router = express.Router();

// Add menu item (restaurant owner or admin)
router.post('/', authenticateToken, async (req, res) => {
  if (req.user.role !== 'admin' && req.user.role !== 'restaurant') {
    return res.status(403).json({ error: 'Unauthorized' });
  }

  try {
    const [id] = await knex('menu_items').insert({
      ...req.body,
      restaurant_id: req.body.restaurant_id
    });
    const menuItem = await knex('menu_items').where({ id }).first();
    res.status(201).json(menuItem);
  } catch (err) {
    console.error('Error creating menu item:', err);
    res.status(500).json({ error: 'Server error' });
  }
});

// Get menu items for a restaurant (public)
router.get('/restaurant/:restaurantId', async (req, res) => {
  try {
    const menuItems = await knex('menu_items')
      .where({ restaurant_id: req.params.restaurantId, available: true });
    res.json(menuItems);
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;
