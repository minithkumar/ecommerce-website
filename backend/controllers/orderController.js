const mongoose = require('mongoose');
const Cart = require('../models/Cart');
const Order = require('../models/Order');
const Product = require('../models/Product');

// Roll back atomic stock decrements if any later item fails during checkout
const rollbackStock = async (decrementedItems) => {
  for (const entry of decrementedItems) {
    await Product.findByIdAndUpdate(entry.productId, {
      $inc: { stock: entry.quantity },
    });
  }
};

// POST /api/orders
// Uses atomic conditional updates ($gte + $inc) to prevent overselling on
// both standalone local MongoDB instances and replica sets.
const createOrder = async (req, res, next) => {
  const decrementedItems = [];

  try {
    const { shippingAddress } = req.body;
    const cart = await Cart.findOne({ user: req.user._id });

    if (!cart || cart.items.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Your cart is empty. Add products before placing an order.',
      });
    }

    const orderItems = [];
    let totalAmount = 0;

    for (const item of cart.items) {
      const existingProduct = await Product.findById(item.product);
      if (!existingProduct) {
        await rollbackStock(decrementedItems);
        return res.status(404).json({
          success: false,
          message: 'One or more products in your cart are no longer available.',
        });
      }

      // Atomic stock check & decrement prevents race-condition overselling
      const updatedProduct = await Product.findOneAndUpdate(
        { _id: item.product, stock: { $gte: item.quantity } },
        { $inc: { stock: -item.quantity } },
        { new: true }
      );

      if (!updatedProduct) {
        await rollbackStock(decrementedItems);
        return res.status(400).json({
          success: false,
          message: `Insufficient stock for "${existingProduct.name}". Available: ${existingProduct.stock}.`,
        });
      }

      decrementedItems.push({
        productId: updatedProduct._id,
        quantity: item.quantity,
      });

      // Snapshot name, image, and server-side price at purchase time
      orderItems.push({
        product: updatedProduct._id,
        name: updatedProduct.name,
        image: updatedProduct.image,
        quantity: item.quantity,
        price: updatedProduct.price,
      });

      totalAmount += updatedProduct.price * item.quantity;
    }

    const order = await Order.create({
      user: req.user._id,
      items: orderItems,
      shippingAddress: {
        fullName: shippingAddress.fullName.trim(),
        phone: shippingAddress.phone.trim(),
        address: shippingAddress.address.trim(),
        city: shippingAddress.city.trim(),
        postalCode: shippingAddress.postalCode.trim(),
      },
      totalAmount,
      paymentMethod: 'Cash on Delivery (Simulated)',
      paymentStatus: 'Pending',
      orderStatus: 'Pending',
    });

    // Clear cart only after order creation succeeds
    cart.items = [];
    await cart.save();

    res.status(201).json({
      success: true,
      message: 'Order placed successfully.',
      data: order,
    });
  } catch (error) {
    if (decrementedItems.length > 0) {
      await rollbackStock(decrementedItems).catch(() => {});
    }
    next(error);
  }
};

// GET /api/orders/my-orders
const getMyOrders = async (req, res, next) => {
  try {
    const orders = await Order.find({ user: req.user._id }).sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: orders.length,
      data: orders,
    });
  } catch (error) {
    next(error);
  }
};

// GET /api/orders/:id
const getOrderById = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid order ID.',
      });
    }

    const order = await Order.findById(id).populate('user', 'name email');
    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Order not found.',
      });
    }

    const isOwner = order.user._id.toString() === req.user._id.toString();
    const isAdmin = req.user.role === 'admin';

    if (!isOwner && !isAdmin) {
      return res.status(403).json({
        success: false,
        message: 'You are not authorized to view this order.',
      });
    }

    res.status(200).json({
      success: true,
      data: order,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createOrder,
  getMyOrders,
  getOrderById,
};
