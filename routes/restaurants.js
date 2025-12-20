const express = require('express');
const knex = require('../config/database');
const { authenticateToken } = require('../middleware/auth');
const router = express.Router();

// Get all restaurants
router.get('/', async (req, res) => {
  try {
    const { location, cuisine, rating } = req.query;
    let query = knex('restaurants');

    if (location) query.where({ location });
    if (cuisine) query.where({ cuisine });
    if (rating) query.where('rating', '>=', parseFloat(rating));

    const restaurants = await query;
    res.json(restaurants);
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
});

// Get featured restaurants
router.get('/featured', async (req, res) => {
  try {
    const featured = await knex('restaurants').where({ featured: true });
    res.json(featured);
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
});

// Get restaurant menu
router.get('/:id/menu', async (req, res) => {
  try {
    const menuItems = await knex('menu_items')
      .where({ restaurant_id: req.params.id, available: true });
    res.json(menuItems);
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
});

// Add restaurant (admin/restaurant owner)
router.post('/', authenticateToken, async (req, res) => {
  if (req.user.role !== 'admin' && req.user.role !== 'restaurant') {
    return res.status(403).json({ error: 'Unauthorized' });
  }

  try {
    const [id] = await knex('restaurants').insert({
      ...req.body,
      owner_id: req.user.id
    });
    const restaurant = await knex('restaurants').where({ id }).first();
    res.status(201).json(restaurant);
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;