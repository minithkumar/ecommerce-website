import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { Minus, Plus, ShoppingBag } from 'lucide-react';
import toast from 'react-hot-toast';
import { productService } from '../services/productService';
import { getErrorMessage } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { formatPrice, handleImageError } from '../utils/format';
import Loader from '../components/Loader';

export default function ProductDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const { addToCart } = useCart();

  const [product, setProduct] = useState(null);
  const [quantity, setQuantity] = useState(1);
  const [loading, setLoading] = useState(true);
  const [adding, setAdding] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;

    const loadProduct = async () => {
      setLoading(true);
      setError('');
      setQuantity(1);
      try {
        const res = await productService.getProductById(id);
        if (active) setProduct(res.data);
      } catch (err) {
        if (active) setError(getErrorMessage(err, 'Product not found.'));
      } finally {
        if (active) setLoading(false);
      }
    };

    loadProduct();
    return () => {
      active = false;
    };
  }, [id]);

  const handleAddToCart = async () => {
    if (!isAuthenticated) {
      toast.error('Please log in to add items to your cart.');
      navigate('/login', { state: { from: { pathname: `/products/${id}` } } });
      return;
    }

    setAdding(true);
    try {
      await addToCart(product._id, quantity);
      toast.success(`Added ${quantity} × ${product.name} to your cart.`);
    } catch (err) {
      toast.error(getErrorMessage(err, 'Could not add product to cart.'));
    } finally {
      setAdding(false);
    }
  };

  if (loading) {
    return <Loader text="Loading product details..." />;
  }

  if (error || !product) {
    return (
      <div className="container" style={{ paddingTop: 40 }}>
        <div className="state-box">
          <h2 className="state-box-title">Product Unavailable</h2>
          <p className="state-box-text">{error || 'This product could not be found.'}</p>
          <Link to="/products" className="btn btn-outline btn-sm">
            Back to Shop
          </Link>
        </div>
      </div>
    );
  }

  const isOutOfStock = product.stock === 0;
  const isLowStock = product.stock > 0 && product.stock <= 5;

  return (
    <div className="container">
      <nav className="breadcrumb" aria-label="Breadcrumb">
        <Link to="/">Home</Link>
        <span>/</span>
        <Link to="/products">Shop</Link>
        <span>/</span>
        <Link to={`/products?category=${encodeURIComponent(product.category)}`}>
          {product.category}
        </Link>
        <span>/</span>
        <span style={{ color: 'var(--text-primary)' }}>{product.name}</span>
      </nav>

      <div className="product-detail-layout">
        <div className="product-detail-media">
          <img
            src={product.image}
            alt={product.name}
            onError={handleImageError}
          />
        </div>

        <div className="product-detail-info">
          <p className="product-detail-cat">{product.category}</p>
          <h1 className="product-detail-title">{product.name}</h1>
          <p className="product-detail-price">{formatPrice(product.price)}</p>

          <p className="product-detail-desc">{product.description}</p>

          <p
            className={`stock-status ${
              isOutOfStock ? 'stock-out' : isLowStock ? 'stock-low' : 'stock-in'
            }`}
          >
            {isOutOfStock
              ? 'Out of stock'
              : isLowStock
              ? `Low stock — only ${product.stock} left`
              : `In stock (${product.stock} available)`}
          </p>

          {!isOutOfStock && (
            <div style={{ marginBottom: 14 }}>
              <span className="form-label" style={{ display: 'block', marginBottom: 6 }}>
                Quantity
              </span>
              <div className="qty-control" role="group" aria-label="Quantity selector">
                <button
                  type="button"
                  className="qty-btn"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  disabled={quantity <= 1}
                  aria-label="Decrease quantity"
                >
                  <Minus size={14} />
                </button>
                <span className="qty-value" aria-live="polite">
                  {quantity}
                </span>
                <button
                  type="button"
                  className="qty-btn"
                  onClick={() => setQuantity((q) => Math.min(product.stock, q + 1))}
                  disabled={quantity >= product.stock}
                  aria-label="Increase quantity"
                >
                  <Plus size={14} />
                </button>
              </div>
            </div>
          )}

          <div className="detail-actions">
            <button
              type="button"
              className="btn btn-primary btn-lg"
              disabled={isOutOfStock || adding}
              onClick={handleAddToCart}
            >
              <ShoppingBag size={17} />
              {isOutOfStock
                ? 'Out of Stock'
                : adding
                ? 'Adding...'
                : 'Add to Cart'}
            </button>

            <Link to="/cart" className="btn btn-outline btn-lg">
              View Cart
            </Link>
          </div>

          <div className="detail-notes">
            <span>• Prices inclusive of standard taxes.</span>
            <span>• Cash on Delivery (Simulated) available at checkout.</span>
            <span>• Cart is saved to your account once logged in.</span>
          </div>
        </div>
      </div>
    </div>
  );
}
