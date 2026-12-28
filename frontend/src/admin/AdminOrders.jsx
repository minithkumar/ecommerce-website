import { useEffect, useState } from 'react';
import { Eye, X } from 'lucide-react';
import toast from 'react-hot-toast';
import { adminService } from '../services/orderService';
import { getErrorMessage } from '../services/api';
import {
  ORDER_STATUSES,
  formatDate,
  formatPrice,
  getStatusBadgeClass,
  handleImageError,
} from '../utils/format';
import Loader from '../components/Loader';

export default function AdminOrders() {
  const [orders, setOrders] = useState([]);
  const [statusFilter, setStatusFilter] = useState('All');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [updatingId, setUpdatingId] = useState(null);
  const [selectedOrder, setSelectedOrder] = useState(null);

  const loadOrders = async (filter = statusFilter) => {
    setLoading(true);
    setError('');
    try {
      const res = await adminService.getOrders(filter);
      setOrders(res.data || []);
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to load orders.'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadOrders(statusFilter);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [statusFilter]);

  const handleStatusChange = async (orderId, nextStatus) => {
    setUpdatingId(orderId);
    try {
      const res = await adminService.updateOrderStatus(orderId, nextStatus);
      setOrders((prev) =>
        prev.map((order) => (order._id === orderId ? res.data : order))
      );
      if (selectedOrder && selectedOrder._id === orderId) {
        setSelectedOrder(res.data);
      }
      toast.success(`Order updated to ${nextStatus}.`);
    } catch (err) {
      toast.error(getErrorMessage(err, 'Could not update order status.'));
    } finally {
      setUpdatingId(null);
    }
  };

  return (
    <div>
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 12,
          flexWrap: 'wrap',
          marginBottom: 20,
        }}
      >
        <div>
          <h1 className="page-title" style={{ fontSize: 21 }}>
            Orders
          </h1>
          <p className="page-subtitle">Review customer orders and update fulfillment status.</p>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <label htmlFor="admin-status-filter" className="form-hint">
            Filter status:
          </label>
          <select
            id="admin-status-filter"
            className="form-select"
            style={{ width: 'auto', minWidth: 150 }}
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="All">All Statuses</option>
            {ORDER_STATUSES.map((st) => (
              <option key={st} value={st}>
                {st}
              </option>
            ))}
          </select>
        </div>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      <div className="panel">
        <div className="panel-header">
          <h2 className="panel-title">Orders ({orders.length})</h2>
        </div>

        {loading ? (
          <Loader text="Loading orders..." />
        ) : orders.length === 0 ? (
          <div style={{ padding: 28, textAlign: 'center' }} className="form-hint">
            No orders match this filter.
          </div>
        ) : (
          <div className="table-scroll">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Order ID</th>
                  <th>Customer</th>
                  <th>Date</th>
                  <th>Items</th>
                  <th>Total</th>
                  <th>Status</th>
                  <th>Update Status</th>
                  <th>Details</th>
                </tr>
              </thead>
              <tbody>
                {orders.map((order) => {
                  const isBusy = updatingId === order._id;
                  const isCancelled = order.orderStatus === 'Cancelled';

                  return (
                    <tr key={order._id}>
                      <td>
                        <strong>#{order._id.slice(-8).toUpperCase()}</strong>
                      </td>
                      <td>
                        <div>{order.user?.name || order.shippingAddress.fullName}</div>
                        <div className="form-hint">{order.user?.email || '—'}</div>
                      </td>
                      <td>{formatDate(order.createdAt)}</td>
                      <td>{order.items.reduce((sum, i) => sum + i.quantity, 0)}</td>
                      <td>
                        <strong>{formatPrice(order.totalAmount)}</strong>
                      </td>
                      <td>
                        <span className={getStatusBadgeClass(order.orderStatus)}>
                          {order.orderStatus}
                        </span>
                      </td>
                      <td>
                        <select
                          aria-label={`Update status for order ${order._id.slice(-8)}`}
                          className="form-select"
                          style={{ width: 135, padding: '5px 8px', fontSize: 13 }}
                          value={order.orderStatus}
                          disabled={isBusy || isCancelled}
                          onChange={(e) => handleStatusChange(order._id, e.target.value)}
                        >
                          {ORDER_STATUSES.map((st) => (
                            <option key={st} value={st}>
                              {st}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td>
                        <button
                          type="button"
                          className="btn btn-outline btn-sm"
                          onClick={() => setSelectedOrder(order)}
                        >
                          <Eye size={13} /> View
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Order Details Modal */}
      {selectedOrder && (
        <div
          className="modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="order-detail-title"
        >
          <div className="modal-box">
            <div className="modal-header">
              <h2 id="order-detail-title" className="modal-title">
                Order #{selectedOrder._id.slice(-8).toUpperCase()}
              </h2>
              <button
                type="button"
                className="btn btn-ghost btn-sm"
                onClick={() => setSelectedOrder(null)}
                aria-label="Close modal"
              >
                <X size={17} />
              </button>
            </div>

            <div className="modal-body">
              <div style={{ marginBottom: 14, fontSize: 13.5 }}>
                <div className="summary-row">
                  <span>Full Order ID</span>
                  <span style={{ fontFamily: 'monospace', fontSize: 12 }}>
                    {selectedOrder._id}
                  </span>
                </div>
                <div className="summary-row">
                  <span>Placed on</span>
                  <span>{formatDate(selectedOrder.createdAt)}</span>
                </div>
                <div className="summary-row">
                  <span>Payment</span>
                  <span>
                    {selectedOrder.paymentMethod} ({selectedOrder.paymentStatus})
                  </span>
                </div>
                <div className="summary-row">
                  <span>Status</span>
                  <span className={getStatusBadgeClass(selectedOrder.orderStatus)}>
                    {selectedOrder.orderStatus}
                  </span>
                </div>
              </div>

              <div
                style={{
                  background: 'var(--bg-subtle)',
                  padding: '12px 14px',
                  borderRadius: 'var(--radius-sm)',
                  border: '1px solid var(--border-light)',
                  marginBottom: 16,
                  fontSize: 13.5,
                }}
              >
                <strong style={{ display: 'block', marginBottom: 4 }}>
                  Customer &amp; Shipping Address
                </strong>
                <div>{selectedOrder.shippingAddress.fullName}</div>
                <div>{selectedOrder.user?.email}</div>
                <div>{selectedOrder.shippingAddress.phone}</div>
                <div>
                  {selectedOrder.shippingAddress.address},{' '}
                  {selectedOrder.shippingAddress.city} -{' '}
                  {selectedOrder.shippingAddress.postalCode}
                </div>
              </div>

              <strong style={{ display: 'block', marginBottom: 8, fontSize: 13.5 }}>
                Ordered Items
              </strong>
              <div>
                {selectedOrder.items.map((item, idx) => (
                  <div className="order-item-row" key={`${selectedOrder._id}-m-${idx}`}>
                    <img
                      src={item.image}
                      alt={item.name}
                      className="order-item-thumb"
                      onError={handleImageError}
                    />
                    <div style={{ flex: 1 }}>
                      <div style={{ fontWeight: 500, fontSize: 13.5 }}>{item.name}</div>
                      <div className="form-hint">
                        {item.quantity} &times; {formatPrice(item.price)}
                      </div>
                    </div>
                    <strong style={{ fontSize: 13.5 }}>
                      {formatPrice(item.price * item.quantity)}
                    </strong>
                  </div>
                ))}
              </div>

              <div className="summary-row total" style={{ marginBottom: 0 }}>
                <span>Total Amount</span>
                <span>{formatPrice(selectedOrder.totalAmount)}</span>
              </div>
            </div>

            <div className="modal-footer">
              <button
                type="button"
                className="btn btn-outline"
                onClick={() => setSelectedOrder(null)}
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
