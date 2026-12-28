const express = require('express');
const { body } = require('express-validator');
const {
  getProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
} = require('../controllers/productController');
const { protect, adminOnly } = require('../middleware/authMiddleware');
const validate = require('../middleware/validateMiddleware');
const Product = require('../models/Product');

const router = express.Router();

const createProductRules = [
  body('name')
    .trim()
    .notEmpty()
    .withMessage('Product name is required')
    .isLength({ max: 120 })
    .withMessage('Product name cannot exceed 120 characters'),
  body('description')
    .trim()
    .notEmpty()
    .withMessage('Product description is required')
    .isLength({ max: 2000 })
    .withMessage('Description cannot exceed 2000 characters'),
  body('price')
    .notEmpty()
    .withMessage('Price is required')
    .isFloat({ min: 0 })
    .withMessage('Price must be a non-negative number'),
  body('category')
    .notEmpty()
    .withMessage('Category is required')
    .isIn(Product.CATEGORIES)
    .withMessage(`Category must be one of: ${Product.CATEGORIES.join(', ')}`),
  body('image')
    .trim()
    .notEmpty()
    .withMessage('Image URL is required')
    .custom((value) => {
      if (value.startsWith('/') || /^https?:\/\/.+/i.test(value)) {
        return true;
      }
      throw new Error('Image must be a valid URL or relative path');
    }),
  body('stock')
    .notEmpty()
    .withMessage('Stock is required')
    .isInt({ min: 0 })
    .withMessage('Stock must be a non-negative whole number'),
];

const updateProductRules = [
  body('name')
    .optional()
    .trim()
    .notEmpty()
    .withMessage('Product name cannot be empty')
    .isLength({ max: 120 })
    .withMessage('Product name cannot exceed 120 characters'),
  body('description')
    .optional()
    .trim()
    .notEmpty()
    .withMessage('Product description cannot be empty')
    .isLength({ max: 2000 })
    .withMessage('Description cannot exceed 2000 characters'),
  body('price')
    .optional()
    .isFloat({ min: 0 })
    .withMessage('Price must be a non-negative number'),
  body('category')
    .optional()
    .isIn(Product.CATEGORIES)
    .withMessage(`Category must be one of: ${Product.CATEGORIES.join(', ')}`),
  body('image')
    .optional()
    .trim()
    .notEmpty()
    .withMessage('Image URL cannot be empty')
    .custom((value) => {
      if (value.startsWith('/') || /^https?:\/\/.+/i.test(value)) {
        return true;
      }
      throw new Error('Image must be a valid URL or relative path');
    }),
  body('stock')
    .optional()
    .isInt({ min: 0 })
    .withMessage('Stock must be a non-negative whole number'),
];

router.get('/', getProducts);
router.get('/:id', getProductById);
router.post('/', protect, adminOnly, createProductRules, validate, createProduct);
router.put('/:id', protect, adminOnly, updateProductRules, validate, updateProduct);
router.delete('/:id', protect, adminOnly, deleteProduct);

module.exports = router;
