import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { productService } from '../services/productService';
import { getErrorMessage } from '../services/api';
import ProductCard from '../components/ProductCard';
import Loader from '../components/Loader';

const CATEGORY_LINKS = [
  { name: 'Men', note: 'Shirts, tees & trousers' },
  { name: 'Women', note: 'Dresses, knits & basics' },
  { name: 'Accessories', note: 'Bags, wallets & caps' },
  { name: 'Footwear', note: 'Sneakers & loafers' },
];

export default function HomePage() {
  const [featured, setFeatured] = useState([]);
  const [recent, setRecent] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;

    const loadHomeData = async () => {
      setLoading(true);
      setError('');
      try {
        const [featuredRes, recentRes] = await Promise.all([
          productService.getProducts({ featured: 'true', limit: 4 }),
          productService.getProducts({ sort: 'newest', limit: 4 }),
        ]);

        if (!active) return;
        setFeatured(featuredRes.data || []);
        setRecent(recentRes.data || []);
      } catch (err) {
        if (active) setError(getErrorMessage(err, 'Could not load products.'));
      } finally {
        if (active) setLoading(false);
      }
    };

    loadHomeData();
    return () => {
      active = false;
    };
  }, []);

  return (
    <div>
      <section className="hero">
        <div className="container">
          <div className="hero-copy">
            <h1 className="hero-title">Everyday clothing &amp; lifestyle essentials.</h1>
            <p className="hero-subtitle">
              Cotton shirts, linen trousers, bags, and footwear in neutral colours — kept simple
              and built for daily wear.
            </p>
            <div className="hero-actions">
              <Link to="/products" className="btn btn-primary">
                Shop All Products
              </Link>
              <Link to="/products?category=Men" className="btn btn-outline">
                Men
              </Link>
              <Link to="/products?category=Women" className="btn btn-outline">
                Women
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="section-header">
            <h2 className="section-title">Categories</h2>
            <Link to="/products" className="section-link">
              View all
            </Link>
          </div>

          <div className="category-strip">
            {CATEGORY_LINKS.map((cat) => (
              <Link
                key={cat.name}
                to={`/products?category=${encodeURIComponent(cat.name)}`}
                className="category-tile"
              >
                <span className="category-tile-name">{cat.name}</span>
                <span className="category-tile-note">{cat.note}</span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="section-header">
            <h2 className="section-title">Featured Products</h2>
            <Link to="/products" className="section-link">
              Full catalog
            </Link>
          </div>

          {loading ? (
            <Loader text="Loading products..." />
          ) : error ? (
            <div className="alert alert-error">{error}</div>
          ) : featured.length === 0 ? (
            <div className="state-box">
              <p className="state-box-text" style={{ marginBottom: 0 }}>
                No featured products available yet.
              </p>
            </div>
          ) : (
            <div className="product-grid">
              {featured.map((product) => (
                <ProductCard key={product._id} product={product} />
              ))}
            </div>
          )}
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="section-header">
            <h2 className="section-title">Recently Added</h2>
            <Link to="/products?sort=newest" className="section-link">
              Browse newest
            </Link>
          </div>

          {!loading && !error && recent.length > 0 && (
            <div className="product-grid">
              {recent.map((product) => (
                <ProductCard key={product._id} product={product} />
              ))}
            </div>
          )}

          <p className="store-footnote">
            All prices are listed in INR (&#8377;). Checkout uses simulated Cash on Delivery for
            demo orders, with real-time MongoDB inventory updates.
          </p>
        </div>
      </section>
    </div>
  );
}
