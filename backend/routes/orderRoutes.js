const express = require('express');
const { body } = require('express-validator');
const {
  createOrder,
  getMyOrders,
  getOrderById,
} = require('../controllers/orderController');
const { protect } = require('../middleware/authMiddleware');
const validate = require('../middleware/validateMiddleware');

const router = express.Router();

router.use(protect);

router.post(
  '/',
  [
    body('shippingAddress.fullName')
      .trim()
      .notEmpty()
      .withMessage('Full name is required')
      .isLength({ min: 2, max: 100 })
      .withMessage('Full name must be between 2 and 100 characters'),
    body('shippingAddress.phone')
      .trim()
      .notEmpty()
      .withMessage('Phone number is required')
      .matches(/^[0-9+\-\s()]{7,18}$/)
      .withMessage('Please provide a valid phone number'),
    body('shippingAddress.address')
      .trim()
      .notEmpty()
      .withMessage('Street address is required')
      .isLength({ min: 5, max: 250 })
      .withMessage('Address must be at least 5 characters'),
    body('shippingAddress.city')
      .trim()
      .notEmpty()
      .withMessage('City is required'),
    body('shippingAddress.postalCode')
      .trim()
      .notEmpty()
      .withMessage('Postal code is required')
      .matches(/^[A-Za-z0-9\-\s]{4,12}$/)
      .withMessage('Please provide a valid postal code'),
  ],
  validate,
  createOrder
);

router.get('/my-orders', getMyOrders);
router.get('/:id', getOrderById);

module.exports = router;
