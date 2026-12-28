const mongoose = require('mongoose');
const Cart = require('../models/Cart');
const Product = require('../models/Product');

// Helper to load, sanitize deleted products, and return formatted cart totals
const buildCartResponse = async (userId) => {
  let cart = await Cart.findOne({ user: userId }).populate('items.product');

  if (!cart) {
    return { items: [], subtotal: 0, totalItems: 0 };
  }

  // Filter out items whose product was deleted by admin
  const validItems = cart.items.filter((item) => item.product !== null);
  if (validItems.length !== cart.items.length) {
    cart.items = validItems.map((item) => ({
      product: item.product._id,
      quantity: item.quantity,
    }));
    await cart.save();
  }

  let subtotal = 0;
  let totalItems = 0;

  const formattedItems = validItems.map((item) => {
    const product = item.product;
    const lineTotal = product.price * item.quantity;
    subtotal += lineTotal;
    totalItems += item.quantity;

    return {
      product: {
        _id: product._id,
        name: product.name,
        price: product.price,
        image: product.image,
        category: product.category,
        stock: product.stock,
      },
      quantity: item.quantity,
      lineTotal,
    };
  });

  return {
    items: formattedItems,
    subtotal,
    totalItems,
  };
};

// GET /api/cart
const getCart = async (req, res, next) => {
  try {
    const cartData = await buildCartResponse(req.user._id);
    res.status(200).json({
      success: true,
      data: cartData,
    });
  } catch (error) {
    next(error);
  }
};

// POST /api/cart/items
const addToCart = async (req, res, next) => {
  try {
    const { productId, quantity = 1 } = req.body;
    const qty = Number(quantity);

    if (!mongoose.Types.ObjectId.isValid(productId)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid product ID.',
      });
    }

    if (!Number.isInteger(qty) || qty < 1) {
      return res.status(400).json({
        success: false,
        message: 'Quantity must be a positive whole number.',
      });
    }

    const product = await Product.findById(productId);
    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Product not found.',
      });
    }

    if (product.stock === 0) {
      return res.status(400).json({
        success: false,
        message: 'This product is currently out of stock.',
      });
    }

    let cart = await Cart.findOne({ user: req.user._id });
    if (!cart) {
      cart = new Cart({ user: req.user._id, items: [] });
    }

    const existingIndex = cart.items.findIndex(
      (item) => item.product.toString() === productId
    );

    const nextQty =
      existingIndex > -1 ? cart.items[existingIndex].quantity + qty : qty;

    if (nextQty > product.stock) {
      return res.status(400).json({
        success: false,
        message: `Only ${product.stock} unit(s) of "${product.name}" available in stock.`,
      });
    }

    if (existingIndex > -1) {
      cart.items[existingIndex].quantity = nextQty;
    } else {
      cart.items.push({ product: productId, quantity: qty });
    }

    await cart.save();
    const cartData = await buildCartResponse(req.user._id);

    res.status(200).json({
      success: true,
      message: `${product.name} added to cart.`,
      data: cartData,
    });
  } catch (error) {
    next(error);
  }
};

// PATCH /api/cart/items/:productId
const updateCartItem = async (req, res, next) => {
  try {
    const { productId } = req.params;
    const qty = Number(req.body.quantity);

    if (!mongoose.Types.ObjectId.isValid(productId)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid product ID.',
      });
    }

    if (!Number.isInteger(qty) || qty < 1) {
      return res.status(400).json({
        success: false,
        message: 'Quantity must be a positive whole number.',
      });
    }

    const cart = await Cart.findOne({ user: req.user._id });
    if (!cart) {
      return res.status(404).json({
        success: false,
        message: 'Cart is empty.',
      });
    }

    const itemIndex = cart.items.findIndex(
      (item) => item.product.toString() === productId
    );

    if (itemIndex === -1) {
      return res.status(404).json({
        success: false,
        message: 'Item not found in your cart.',
      });
    }

    const product = await Product.findById(productId);
    if (!product) {
      cart.items.splice(itemIndex, 1);
      await cart.save();
      return res.status(404).json({
        success: false,
        message: 'This product is no longer available and was removed from your cart.',
      });
    }

    if (qty > product.stock) {
      return res.status(400).json({
        success: false,
        message: `Only ${product.stock} unit(s) available in stock.`,
      });
    }

    cart.items[itemIndex].quantity = qty;
    await cart.save();

    const cartData = await buildCartResponse(req.user._id);
    res.status(200).json({
      success: true,
      message: 'Cart updated.',
      data: cartData,
    });
  } catch (error) {
    next(error);
  }
};

// DELETE /api/cart/items/:productId
const removeFromCart = async (req, res, next) => {
  try {
    const { productId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(productId)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid product ID.',
      });
    }

    const cart = await Cart.findOne({ user: req.user._id });
    if (!cart) {
      return res.status(404).json({
        success: false,
        message: 'Cart is empty.',
      });
    }

    const initialLength = cart.items.length;
    cart.items = cart.items.filter(
      (item) => item.product.toString() !== productId
    );

    if (cart.items.length === initialLength) {
      return res.status(404).json({
        success: false,
        message: 'Item not found in your cart.',
      });
    }

    await cart.save();
    const cartData = await buildCartResponse(req.user._id);

    res.status(200).json({
      success: true,
      message: 'Item removed from cart.',
      data: cartData,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getCart,
  addToCart,
  updateCartItem,
  removeFromCart,
};
