import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { Menu, ShoppingBag, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';

export default function Navbar() {
  const { user, isAuthenticated, isAdmin, logout } = useAuth();
  const { totalItems } = useCart();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);

  const handleLogout = () => {
    logout(true);
    setMenuOpen(false);
    navigate('/');
  };

  const closeMenu = () => setMenuOpen(false);

  return (
    <header className="navbar">
      <div className="container navbar-inner">
        <Link to="/" className="brand-link" onClick={closeMenu}>
          DAILY WEAR'S
        </Link>

        <nav className="nav-links" aria-label="Main navigation">
          <NavLink to="/" end className="nav-link">
            Home
          </NavLink>
          <NavLink to="/products" className="nav-link">
            Shop
          </NavLink>
          {isAuthenticated && (
            <NavLink to="/orders" className="nav-link">
              My Orders
            </NavLink>
          )}
          {isAdmin && (
            <NavLink to="/admin" className="nav-link">
              Admin
            </NavLink>
          )}
        </nav>

        <div className="nav-actions">
          <Link to="/cart" className="cart-link" aria-label={`Cart (${totalItems} items)`}>
            <ShoppingBag size={18} strokeWidth={1.8} />
            <span className="desktop-only">Cart</span>
            {totalItems > 0 && <span className="cart-count">{totalItems}</span>}
          </Link>

          <div className="nav-auth-group desktop-only">
            {isAuthenticated ? (
              <>
                <span className="user-chip">{user.name.split(' ')[0]}</span>
                <button type="button" className="btn btn-outline btn-sm" onClick={handleLogout}>
                  Logout
                </button>
              </>
            ) : (
              <>
                <Link to="/login" className="btn btn-ghost btn-sm">
                  Login
                </Link>
                <Link to="/register" className="btn btn-dark btn-sm">
                  Register
                </Link>
              </>
            )}
          </div>

          <button
            type="button"
            className="mobile-menu-btn"
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-label={menuOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={menuOpen}
          >
            {menuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>

      <div className={`mobile-drawer ${menuOpen ? 'open' : ''}`}>
        <div className="mobile-drawer-links">
          <Link to="/" onClick={closeMenu}>
            Home
          </Link>
          <Link to="/products" onClick={closeMenu}>
            Shop
          </Link>
          <Link to="/cart" onClick={closeMenu}>
            Cart ({totalItems})
          </Link>
          {isAuthenticated ? (
            <>
              <Link to="/orders" onClick={closeMenu}>
                My Orders
              </Link>
              {isAdmin && (
                <Link to="/admin" onClick={closeMenu}>
                  Admin Dashboard
                </Link>
              )}
              <button type="button" onClick={handleLogout}>
                Logout ({user.name.split(' ')[0]})
              </button>
            </>
          ) : (
            <>
              <Link to="/login" onClick={closeMenu}>
                Login
              </Link>
              <Link to="/register" onClick={closeMenu}>
                Register
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
