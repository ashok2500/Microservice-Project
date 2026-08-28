const express = require('express');
const router = express.Router();
const adminController = require('../controllers/adminController');
const { authenticate, requireAdmin } = require('../middleware/authMiddleware');

router.use(authenticate, requireAdmin);

router.get('/dashboard', adminController.getDashboardSummary);
router.get('/products', adminController.getAdminProducts);
router.get('/orders', adminController.getAdminOrders);

module.exports = router;
