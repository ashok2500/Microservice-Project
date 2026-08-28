const express = require('express');
const router = express.Router();
const orderController = require('../controllers/orderController');
const { authenticate, requireAdmin } = require('../middleware/authMiddleware');

router.use(authenticate);

// Customer endpoints
router.post('/', orderController.createOrder);
router.get('/', orderController.getMyOrders);
router.get('/:id', orderController.getOrderById);

// Admin endpoints
router.put('/:id/status', requireAdmin, orderController.updateOrderStatus);
router.get('/admin/all', requireAdmin, orderController.getAllOrdersAdmin);
router.get('/admin/stats', requireAdmin, orderController.getOrderStatsAdmin);

module.exports = router;
