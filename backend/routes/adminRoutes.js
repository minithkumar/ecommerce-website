const express = require('express');
const { body } = require('express-validator');
const {
  getAdminStats,
  getAllOrders,
  updateOrderStatus,
} = require('../controllers/adminController');
const { protect, adminOnly } = require('../middleware/authMiddleware');
const validate = require('../middleware/validateMiddleware');
const Order = require('../models/Order');

const router = express.Router();

// Protect all admin routes
router.use(protect, adminOnly);

router.get('/stats', getAdminStats);
router.get('/orders', getAllOrders);

router.patch(
  '/orders/:id/status',
  [
    body('status')
      .notEmpty()
      .withMessage('Status is required')
      .isIn(Order.STATUSES)
      .withMessage(`Status must be one of: ${Order.STATUSES.join(', ')}`),
  ],
  validate,
  updateOrderStatus
);

module.exports = router;
