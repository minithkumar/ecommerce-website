import { useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2 } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { orderService } from '../services/orderService';
import { getErrorMessage } from '../services/api';
import { formatPrice } from '../utils/format';
import Loader from '../components/Loader';

export default function CheckoutPage() {
  const { user } = useAuth();
  const { items, subtotal, loading: cartLoading, clearLocalCart, fetchCart } = useCart();

  const [shipping, setShipping] = useState({
    fullName: user?.name || '',
    phone: '',
    address: '',
    city: '',
    postalCode: '',
  });
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [placedOrder, setPlacedOrder] = useState(null);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setShipping((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }));
    }
  };

  const validateForm = () => {
    const next = {};
    if (shipping.fullName.trim().length < 2) {
      next.fullName = 'Please enter the recipient full name.';
    }
    if (!/^[0-9+\-\s()]{7,18}$/.test(shipping.phone.trim())) {
      next.phone = 'Please enter a valid phone number.';
    }
    if (shipping.address.trim().length < 5) {
      next.address = 'Please enter a complete street address.';
    }
    if (!shipping.city.trim()) {
      next.city = 'City is required.';
    }
    if (!/^[A-Za-z0-9\-\s]{4,12}$/.test(shipping.postalCode.trim())) {
      next.postalCode = 'Please enter a valid postal code.';
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setServerError('');
    if (!validateForm()) return;

    setSubmitting(true);
    try {
      const res = await orderService.createOrder({
        fullName: shipping.fullName.trim(),
        phone: shipping.phone.trim(),
        address: shipping.address.trim(),
        city: shipping.city.trim(),
        postalCode: shipping.postalCode.trim(),
      });
      setPlacedOrder(res.data);
      clearLocalCart();
      toast.success('Order placed successfully!');
    } catch (err) {
      setServerError(getErrorMessage(err, 'Could not place order.'));
      // Refresh cart in case stock changed
      fetchCart();
    } finally {
      setSubmitting(false);
    }
  };

  if (placedOrder) {
    return (
      <div className="container">
        <div className="order-success-box">
          <CheckCircle2 size={46} strokeWidth={1.6} className="order-success-icon" />
          <h1 className="page-title" style={{ marginBottom: 8 }}>
            Order Placed
          </h1>
          <p className="page-subtitle" style={{ marginBottom: 18 }}>
            Thank you for shopping with THREAD &amp; CO. Your demo order has been recorded.
          </p>

          <div
            style={{
              textAlign: 'left',
              background: 'var(--bg-subtle)',
              border: '1px solid var(--border-light)',
              borderRadius: 'var(--radius-sm)',
              padding: '14px 16px',
              marginBottom: 22,
              fontSize: 13.5,
            }}
          >
            <div className="summary-row">
              <span>Order ID</span>
              <strong style={{ color: 'var(--text-primary)' }}>
                {placedOrder._id}
              </strong>
            </div>
            <div className="summary-row">
              <span>Payment Method</span>
              <span>{placedOrder.paymentMethod}</span>
            </div>
            <div className="summary-row">
              <span>Status</span>
              <span>{placedOrder.orderStatus}</span>
            </div>
            <div className="summary-row total" style={{ marginBottom: 0 }}>
              <span>Total Amount</span>
              <span>{formatPrice(placedOrder.totalAmount)}</span>
            </div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'center', gap: 10, flexWrap: 'wrap' }}>
            <Link to="/orders" className="btn btn-primary">
              View My Orders
            </Link>
            <Link to="/products" className="btn btn-outline">
              Continue Shopping
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (cartLoading) {
    return <Loader text="Preparing checkout..." />;
  }

  if (items.length === 0) {
    return (
      <div className="container">
        <div className="page-header">
          <h1 className="page-title">Checkout</h1>
        </div>
        <div className="state-box">
          <h2 className="state-box-title">Your cart is empty</h2>
          <p className="state-box-text">
            Add products to your cart before checking out.
          </p>
          <Link to="/products" className="btn btn-primary btn-sm">
            Browse Products
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="container">
      <div className="page-header">
        <h1 className="page-title">Checkout</h1>
        <p className="page-subtitle">
          Enter shipping details to place your simulated Cash on Delivery order.
        </p>
      </div>

      {serverError && <div className="alert alert-error">{serverError}</div>}

      <form onSubmit={handleSubmit} noValidate className="two-col-layout">
        <div>
          <section className="checkout-section">
            <h2 className="checkout-section-title">Shipping Address</h2>

            <div className="form-group">
              <label htmlFor="ship-name" className="form-label">
                Full Name
              </label>
              <input
                id="ship-name"
                name="fullName"
                type="text"
                className="form-input"
                value={shipping.fullName}
                onChange={handleChange}
                placeholder="Recipient full name"
                required
              />
              {errors.fullName && <span className="form-error">{errors.fullName}</span>}
            </div>

            <div className="form-group">
              <label htmlFor="ship-phone" className="form-label">
                Phone Number
              </label>
              <input
                id="ship-phone"
                name="phone"
                type="tel"
                className="form-input"
                value={shipping.phone}
                onChange={handleChange}
                placeholder="+91 98765 43210"
                required
              />
              {errors.phone && <span className="form-error">{errors.phone}</span>}
            </div>

            <div className="form-group">
              <label htmlFor="ship-address" className="form-label">
                Street Address
              </label>
              <textarea
                id="ship-address"
                name="address"
                className="form-textarea"
                style={{ minHeight: 74 }}
                value={shipping.address}
                onChange={handleChange}
                placeholder="House / flat number, street name, landmark"
                required
              />
              {errors.address && <span className="form-error">{errors.address}</span>}
            </div>

            <div className="form-row">
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label htmlFor="ship-city" className="form-label">
                  City
                </label>
                <input
                  id="ship-city"
                  name="city"
                  type="text"
                  className="form-input"
                  value={shipping.city}
                  onChange={handleChange}
                  placeholder="Bengaluru"
                  required
                />
                {errors.city && <span className="form-error">{errors.city}</span>}
              </div>

              <div className="form-group" style={{ marginBottom: 0 }}>
                <label htmlFor="ship-postal" className="form-label">
                  Postal Code
                </label>
                <input
                  id="ship-postal"
                  name="postalCode"
                  type="text"
                  className="form-input"
                  value={shipping.postalCode}
                  onChange={handleChange}
                  placeholder="560001"
                  required
                />
                {errors.postalCode && (
                  <span className="form-error">{errors.postalCode}</span>
                )}
              </div>
            </div>
          </section>

          <section className="checkout-section">
            <h2 className="checkout-section-title">Payment Method</h2>
            <div className="payment-option">
              <input type="radio" checked readOnly id="cod-radio" />
              <label htmlFor="cod-radio" style={{ cursor: 'pointer' }}>
                <strong>Cash on Delivery (Simulated)</strong>
                <div className="form-hint">
                  No real payment is charged. This internship demo records your order in
                  MongoDB and deducts product stock on the server.
                </div>
              </label>
            </div>
          </section>
        </div>

        <aside className="summary-box">
          <h2 className="summary-title">Order Summary</h2>

          <div className="summary-items-list">
            {items.map((item) => (
              <div className="summary-item-line" key={item.product._id}>
                <span style={{ color: 'var(--text-secondary)' }}>
                  {item.product.name} &times; {item.quantity}
                </span>
                <span style={{ fontWeight: 500, whiteSpace: 'nowrap' }}>
                  {formatPrice(item.lineTotal)}
                </span>
              </div>
            ))}
          </div>

          <div className="summary-row">
            <span>Subtotal</span>
            <span>{formatPrice(subtotal)}</span>
          </div>
          <div className="summary-row">
            <span>Delivery</span>
            <span>Free</span>
          </div>
          <div className="summary-row total">
            <span>Total</span>
            <span>{formatPrice(subtotal)}</span>
          </div>

          <button
            type="submit"
            className="btn btn-primary btn-block"
            disabled={submitting}
            style={{ marginTop: 14 }}
          >
            {submitting ? 'Placing Order...' : 'Place Order'}
          </button>
          <p className="form-hint" style={{ marginTop: 10, textAlign: 'center' }}>
            Final totals are verified server-side at purchase time.
          </p>
        </aside>
      </form>
    </div>
  );
}
