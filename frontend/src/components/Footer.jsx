import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer className="footer">
      <div className="container">
        <div className="footer-grid">
          <div>
            <p className="brand-link" style={{ marginBottom: 8 }}>
              DAILY WEAR'S
            </p>
            <p className="footer-text">
              Everyday clothing and practical lifestyle staples made for comfort, durability,
              and simple daily wear.
            </p>
          </div>

          <div>
            <h3 className="footer-title">Shop</h3>
            <div className="footer-links">
              <Link to="/products">All Products</Link>
              <Link to="/products?category=Men">Men</Link>
              <Link to="/products?category=Women">Women</Link>
              <Link to="/products?category=Accessories">Accessories</Link>
              <Link to="/products?category=Footwear">Footwear</Link>
            </div>
          </div>

          <div>
            <h3 className="footer-title">Account</h3>
            <div className="footer-links">
              <Link to="/cart">Shopping Cart</Link>
              <Link to="/orders">My Orders</Link>
              <Link to="/login">Login</Link>
              <Link to="/register">Create Account</Link>
            </div>
          </div>
        </div>

        <div className="footer-bottom">
          <span>&copy; {new Date().getFullYear()} DAILY WEAR'S All rights reserved.</span>
          <span>Demo store — simulated Cash on Delivery checkout</span>
        </div>
      </div>
    </footer>
  );
}
