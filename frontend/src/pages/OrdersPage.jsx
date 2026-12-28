import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { orderService } from '../services/orderService';
import { getErrorMessage } from '../services/api';
import {
  formatDate,
  formatPrice,
  getStatusBadgeClass,
  handleImageError,
} from '../utils/format';
import Loader from '../components/Loader';

export default function OrdersPage() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;

    const loadOrders = async () => {
      setLoading(true);
      setError('');
      try {
        const res = await orderService.getMyOrders();
        if (active) setOrders(res.data || []);
      } catch (err) {
        if (active) setError(getErrorMessage(err, 'Failed to load orders.'));
      } finally {
        if (active) setLoading(false);
      }
    };

    loadOrders();
    return () => {
      active = false;
    };
  }, []);

  if (loading) {
    return <Loader text="Loading your orders..." />;
  }

  return (
    <div className="container">
      <div className="page-header">
        <h1 className="page-title">My Orders</h1>
        <p className="page-subtitle">Track orders placed with your account.</p>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      {!error && orders.length === 0 ? (
        <div className="state-box">
          <h2 className="state-box-title">No orders yet</h2>
          <p className="state-box-text">
            Once you place an order, it will appear here with its status.
          </p>
          <Link to="/products" className="btn btn-primary btn-sm">
            Start Shopping
          </Link>
        </div>
      ) : (
        <div className="orders-list">
          {orders.map((order) => (
            <article className="order-card" key={order._id}>
              <div className="order-card-header">
                <div className="order-meta-group">
                  <div>
                    <span className="order-meta-label">Order ID</span>
                    <strong>#{order._id.slice(-8).toUpperCase()}</strong>
                  </div>
                  <div>
                    <span className="order-meta-label">Date</span>
                    <span>{formatDate(order.createdAt)}</span>
                  </div>
                  <div>
                    <span className="order-meta-label">Total</span>
                    <strong>{formatPrice(order.totalAmount)}</strong>
                  </div>
                  <div>
                    <span className="order-meta-label">Payment</span>
                    <span>{order.paymentStatus}</span>
                  </div>
                </div>

                <span className={getStatusBadgeClass(order.orderStatus)}>
                  {order.orderStatus}
                </span>
              </div>

              <div className="order-card-body">
                {order.items.map((item, idx) => (
                  <div className="order-item-row" key={`${order._id}-${idx}`}>
                    <img
                      src={item.image}
                      alt={item.name}
                      className="order-item-thumb"
                      onError={handleImageError}
                    />
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ fontWeight: 500, fontSize: 14 }}>
                        {item.name}
                      </div>
                      <div className="form-hint">
                        Qty: {item.quantity} &times; {formatPrice(item.price)}
                      </div>
                    </div>
                    <strong style={{ fontSize: 14 }}>
                      {formatPrice(item.price * item.quantity)}
                    </strong>
                  </div>
                ))}

                <div
                  className="form-hint"
                  style={{
                    marginTop: 10,
                    paddingTop: 10,
                    borderTop: '1px solid var(--border-light)',
                  }}
                >
                  Deliver to: {order.shippingAddress.fullName},{' '}
                  {order.shippingAddress.address}, {order.shippingAddress.city} -{' '}
                  {order.shippingAddress.postalCode} ({order.shippingAddress.phone})
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
