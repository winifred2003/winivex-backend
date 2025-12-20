const express = require('express');
const { authenticateToken } = require('../middleware/auth');
const knex = require('../config/database');
const router = express.Router();

// Safe JSON parse helper
function safeJsonParse(jsonString, defaultValue = null) {
  if (!jsonString) return defaultValue;
  try {
    return JSON.parse(jsonString);
  } catch (e) {
    console.error('JSON parse error:', e);
    return defaultValue;
  }
}

// Get all orders for user
router.get('/', authenticateToken, async (req, res) => {
  try {
    const orders = await knex('orders')
      .where({ user_id: req.user.id })
      .orderBy('created_at', 'desc');
    
    const parsedOrders = orders.map(order => ({
      ...order,
      items: safeJsonParse(order.items, []),
      delivery_details: safeJsonParse(order.delivery_details, {})
    }));
    
    res.json(parsedOrders);
  } catch (err) {
    console.error('Error fetching orders:', err);
    res.status(500).json({ error: 'Server error while fetching orders' });
  }
});

// Get single order
router.get('/:id', authenticateToken, async (req, res) => {
  try {
    const order = await knex('orders')
      .where({ id: req.params.id, user_id: req.user.id })
      .first();

    if (!order) {
      return res.status(404).json({ error: 'Order not found or access denied' });
    }

    const parsedOrder = {
      ...order,
      items: safeJsonParse(order.items, []),
      delivery_details: safeJsonParse(order.delivery_details, {})
    };

    res.json(parsedOrder);
  } catch (err) {
    console.error('Error fetching order:', err);
    res.status(500).json({ error: 'Server error while fetching order' });
  }
});

// Create order
router.post('/', authenticateToken, async (req, res) => {
  try {
    const {
      service,
      region,
      state,
      city,
      details,
      items,
      paymentMethod,
      deliveryDetails
    } = req.body;

    // Validate required fields
    if (!service || !items || !Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ error: 'Missing or invalid required fields: service, items' });
    }

    if (!deliveryDetails || typeof deliveryDetails !== 'object') {
      return res.status(400).json({ error: 'Invalid deliveryDetails' });
    }

    // Validate items have required fields
    for (const item of items) {
      if (!item.price || !item.quantity || item.price <= 0 || item.quantity <= 0) {
        return res.status(400).json({ error: 'Invalid item data: price and quantity must be positive' });
      }
    }

    // Calculate totals
    const subtotal = items.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    const deliveryFee = subtotal > 0 ? 500 : 0;
    const serviceCharge = subtotal > 0 ? 200 : 0;
    const total = subtotal + deliveryFee + serviceCharge;

    // Generate order ID with randomness to avoid collisions
    const orderId = 'ORD' + Date.now() + Math.random().toString(36).substr(2, 9);

    const order = {
      id: orderId,
      user_id: req.user.id,
      service,
      region: region || null,
      state: state || null,
      city: city || null,
      details: details || null,
      items: JSON.stringify(items),
      subtotal,
      delivery_fee: deliveryFee,
      service_charge: serviceCharge,
      total,
      payment_method: paymentMethod || 'cash',
      delivery_details: JSON.stringify(deliveryDetails),
      status: 'pending'
    };

    await knex('orders').insert(order);
    
    const createdOrder = await knex('orders')
      .where({ id: order.id })
      .first();

    const responseOrder = {
      ...createdOrder,
      items: safeJsonParse(createdOrder.items, []),
      delivery_details: safeJsonParse(createdOrder.delivery_details, {})
    };

    res.status(201).json({ 
      message: 'Order created successfully', 
      order: responseOrder 
    });
  } catch (err) {
    console.error('Error creating order:', err);
    res.status(500).json({ error: 'Server error while creating order' });
  }
});

// Update order status (admin only)
router.patch('/:id/status', authenticateToken, async (req, res) => {
  if (req.user.role !== 'admin') {
    return res.status(403).json({ error: 'Admin access required' });
  }

  try {
    const { status } = req.body;
    const validStatuses = ['pending', 'confirmed', 'processing', 'in-transit', 'delivered', 'cancelled'];
    
    if (!status || !validStatuses.includes(status)) {
      return res.status(400).json({ error: 'Invalid or missing status' });
    }

    const updatedRows = await knex('orders')
      .where({ id: req.params.id })
      .update({ 
        status, 
        updated_at: knex.fn.now()
      });

    if (updatedRows === 0) {
      return res.status(404).json({ error: 'Order not found' });
    }

    res.json({ message: 'Order status updated successfully' });
  } catch (err) {
    console.error('Error updating order status:', err);
    res.status(500).json({ error: 'Server error while updating status' });
  }
});

// Cancel order (user can cancel their own pending orders)
router.patch('/:id/cancel', authenticateToken, async (req, res) => {
  try {
    const order = await knex('orders')
      .where({ id: req.params.id, user_id: req.user.id })
      .first();

    if (!order) {
      return res.status(404).json({ error: 'Order not found or access denied' });
    }

    if (!['pending', 'confirmed'].includes(order.status)) {
      return res.status(400).json({ error: `Cannot cancel order with status: ${order.status}` });
    }

    await knex('orders')
      .where({ id: req.params.id })
      .update({ 
        status: 'cancelled', 
        updated_at: knex.fn.now()
      });

    res.json({ message: 'Order cancelled successfully' });
  } catch (err) {
    console.error('Error cancelling order:', err);
    res.status(500).json({ error: 'Server error while cancelling order' });
  }
});

module.exports = router;