import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Minus, Plus, Trash2 } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { getErrorMessage } from '../services/api';
import { formatPrice, handleImageError } from '../utils/format';
import Loader from '../components/Loader';

export default function CartPage() {
  const { isAuthenticated, loading: authLoading } = useAuth();
  const { items, subtotal, loading, updateQuantity, removeItem } = useCart();
  const [busyId, setBusyId] = useState(null);

  const handleQtyChange = async (productId, nextQty, maxStock) => {
    if (nextQty < 1 || nextQty > maxStock) return;
    setBusyId(productId);
    try {
      await updateQuantity(productId, nextQty);
    } catch (err) {
      toast.error(getErrorMessage(err, 'Could not update quantity.'));
    } finally {
      setBusyId(null);
    }
  };

  const handleRemove = async (productId, productName) => {
    setBusyId(productId);
    try {
      await removeItem(productId);
      toast.success(`Removed "${productName}" from cart.`);
    } catch (err) {
      toast.error(getErrorMessage(err, 'Could not remove item.'));
    } finally {
      setBusyId(null);
    }
  };

  if (authLoading || loading) {
    return <Loader text="Loading cart..." />;
  }

  if (!isAuthenticated) {
    return (
      <div className="container">
        <div className="page-header">
          <h1 className="page-title">Shopping Cart</h1>
        </div>
        <div className="state-box">
          <h2 className="state-box-title">Log in to view your cart</h2>
          <p className="state-box-text">
            Your shopping cart is saved securely to your account.
          </p>
          <div style={{ display: 'flex', justifyContent: 'center', gap: 10 }}>
            <Link to="/login" className="btn btn-primary btn-sm">
              Login
            </Link>
            <Link to="/register" className="btn btn-outline btn-sm">
              Create Account
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="container">
        <div className="page-header">
          <h1 className="page-title">Shopping Cart</h1>
        </div>
        <div className="state-box">
          <h2 className="state-box-title">Your cart is empty</h2>
          <p className="state-box-text">
            Browse our clothing and lifestyle essentials to add items.
          </p>
          <Link to="/products" className="btn btn-primary btn-sm">
            Shop Products
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="container">
      <div className="page-header">
        <h1 className="page-title">Shopping Cart</h1>
        <p className="page-subtitle">
          Review quantities before proceeding to checkout.
        </p>
      </div>

      <div className="two-col-layout">
        <div className="cart-list">
          {items.map((item) => {
            const { product, quantity, lineTotal } = item;
            const isBusy = busyId === product._id;

            return (
              <div className="cart-item" key={product._id}>
                <Link to={`/products/${product._id}`} className="cart-item-img">
                  <img
                    src={product.image}
                    alt={product.name}
                    onError={handleImageError}
                  />
                </Link>

                <div className="cart-item-info">
                  <Link to={`/products/${product._id}`} className="cart-item-name">
                    {product.name}
                  </Link>
                  <span className="cart-item-meta">
                    {product.category} &middot; {formatPrice(product.price)} each
                  </span>
                  <span className="form-hint">
                    {product.stock === 0
                      ? 'Currently out of stock'
                      : `${product.stock} available in stock`}
                  </span>

                  <div className="cart-item-controls">
                    <div className="qty-control">
                      <button
                        type="button"
                        className="qty-btn"
                        disabled={isBusy || quantity <= 1}
                        onClick={() =>
                          handleQtyChange(product._id, quantity - 1, product.stock)
                        }
                        aria-label={`Decrease quantity of ${product.name}`}
                      >
                        <Minus size={13} />
                      </button>
                      <span className="qty-value">{quantity}</span>
                      <button
                        type="button"
                        className="qty-btn"
                        disabled={isBusy || quantity >= product.stock}
                        onClick={() =>
                          handleQtyChange(product._id, quantity + 1, product.stock)
                        }
                        aria-label={`Increase quantity of ${product.name}`}
                      >
                        <Plus size={13} />
                      </button>
                    </div>

                    <button
                      type="button"
                      className="btn btn-ghost btn-sm"
                      disabled={isBusy}
                      onClick={() => handleRemove(product._id, product.name)}
                      style={{ color: 'var(--danger)' }}
                    >
                      <Trash2 size={14} /> Remove
                    </button>
                  </div>
                </div>

                <div className="cart-item-total">
                  <span className="cart-item-total-label">Item total</span>
                  <span>{formatPrice(lineTotal)}</span>
                </div>
              </div>
            );
          })}
        </div>

        <aside className="summary-box">
          <h2 className="summary-title">Order Summary</h2>

          <div className="summary-row">
            <span>Subtotal</span>
            <span>{formatPrice(subtotal)}</span>
          </div>
          <div className="summary-row">
            <span>Shipping</span>
            <span>Free</span>
          </div>
          <div className="summary-row total">
            <span>Total</span>
            <span>{formatPrice(subtotal)}</span>
          </div>

          <Link
            to="/checkout"
            className="btn btn-primary btn-block"
            style={{ marginTop: 14 }}
          >
            Proceed to Checkout
          </Link>
          <Link
            to="/products"
            className="btn btn-outline btn-block"
            style={{ marginTop: 8 }}
          >
            Continue Shopping
          </Link>
        </aside>
      </div>
    </div>
  );
}
