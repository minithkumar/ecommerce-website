import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { adminService } from '../services/orderService';
import { getErrorMessage } from '../services/api';
import { formatDate, formatPrice, getStatusBadgeClass } from '../utils/format';
import Loader from '../components/Loader';

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;

    const loadStats = async () => {
      setLoading(true);
      setError('');
      try {
        const res = await adminService.getStats();
        if (active) setStats(res.data);
      } catch (err) {
        if (active) setError(getErrorMessage(err, 'Failed to load dashboard stats.'));
      } finally {
        if (active) setLoading(false);
      }
    };

    loadStats();
    return () => {
      active = false;
    };
  }, []);

  if (loading) {
    return <Loader text="Loading dashboard..." />;
  }

  if (error) {
    return <div className="alert alert-error">{error}</div>;
  }

  return (
    <div>
      <div style={{ marginBottom: 20 }}>
        <h1 className="page-title" style={{ fontSize: 21 }}>
          Overview
        </h1>
        <p className="page-subtitle">
          Quick summary of catalog inventory, customers, and recent orders.
        </p>
      </div>

      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-label">Total Products</div>
          <div className="stat-value">{stats.totalProducts}</div>
          <div className="stat-note">
            {stats.lowStockCount} low stock (&le; 5)
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-label">Total Orders</div>
          <div className="stat-value">{stats.totalOrders}</div>
          <div className="stat-note">All recorded orders</div>
        </div>

        <div className="stat-card">
          <div className="stat-label">Registered Users</div>
          <div className="stat-value">{stats.totalUsers}</div>
          <div className="stat-note">Customer accounts</div>
        </div>

        <div className="stat-card">
          <div className="stat-label">Order Revenue</div>
          <div className="stat-value">{formatPrice(stats.totalRevenue)}</div>
          <div className="stat-note">Excludes cancelled orders</div>
        </div>
      </div>

      <div className="panel">
        <div className="panel-header">
          <h2 className="panel-title">Recent Orders</h2>
          <Link to="/admin/orders" className="btn btn-outline btn-sm">
            Manage All Orders
          </Link>
        </div>

        {stats.recentOrders.length === 0 ? (
          <div style={{ padding: 24, textAlign: 'center' }} className="form-hint">
            No orders placed yet.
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
                </tr>
              </thead>
              <tbody>
                {stats.recentOrders.map((order) => (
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
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
