import { useState } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Package,
  ClipboardList,
  Store,
  LogOut,
  Menu,
  X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function AdminLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const handleLogout = () => {
    logout(true);
    navigate('/login');
  };

  const closeSidebar = () => setSidebarOpen(false);

  return (
    <div className="admin-shell">
      <aside className={`admin-sidebar ${sidebarOpen ? 'open' : ''}`}>
        <div
          className="admin-brand"
          style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}
        >
          <div>
            <strong>THREAD &amp; CO.</strong>
            <span>Admin Console</span>
          </div>
          <button
            type="button"
            className="admin-mobile-toggle"
            style={{ color: '#e6e3dc', borderColor: '#44443d' }}
            onClick={closeSidebar}
            aria-label="Close sidebar"
          >
            <X size={16} />
          </button>
        </div>

        <nav className="admin-nav" aria-label="Admin navigation">
          <NavLink
            to="/admin"
            end
            className="admin-nav-link"
            onClick={closeSidebar}
          >
            <LayoutDashboard size={16} />
            Dashboard
          </NavLink>
          <NavLink
            to="/admin/products"
            className="admin-nav-link"
            onClick={closeSidebar}
          >
            <Package size={16} />
            Products
          </NavLink>
          <NavLink
            to="/admin/orders"
            className="admin-nav-link"
            onClick={closeSidebar}
          >
            <ClipboardList size={16} />
            Orders
          </NavLink>
        </nav>

        <div className="admin-sidebar-footer">
          <Link to="/" className="admin-sidebar-btn" onClick={closeSidebar}>
            <Store size={15} />
            Back to Storefront
          </Link>
          <button type="button" className="admin-sidebar-btn" onClick={handleLogout}>
            <LogOut size={15} />
            Logout
          </button>
        </div>
      </aside>

      {sidebarOpen && (
        <div
          onClick={closeSidebar}
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(0,0,0,0.35)',
            zIndex: 50,
          }}
        />
      )}

      <div className="admin-main">
        <header className="admin-topbar">
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <button
              type="button"
              className="admin-mobile-toggle"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open admin menu"
            >
              <Menu size={18} />
            </button>
            <span className="admin-topbar-title">Store Administration</span>
          </div>

          <span className="form-hint">
            Signed in as <strong style={{ color: 'var(--text-primary)' }}>{user?.email}</strong>
          </span>
        </header>

        <main className="admin-content">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
