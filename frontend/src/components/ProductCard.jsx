import { Link } from 'react-router-dom';
import { formatPrice, handleImageError } from '../utils/format';

export default function ProductCard({ product }) {
  const isOutOfStock = product.stock === 0;

  return (
    <article className="product-card">
      <Link to={`/products/${product._id}`} className="product-card-media">
        <img
          src={product.image}
          alt={product.name}
          loading="lazy"
          onError={handleImageError}
        />
        {isOutOfStock && <span className="product-stock-tag">Out of Stock</span>}
      </Link>

      <div className="product-card-body">
        <span className="product-card-category">{product.category}</span>
        <Link to={`/products/${product._id}`} className="product-card-title">
          {product.name}
        </Link>

        <div className="product-card-footer">
          <span className="product-card-price">{formatPrice(product.price)}</span>
          <Link to={`/products/${product._id}`} className="btn btn-outline btn-sm">
            View
          </Link>
        </div>
      </div>
    </article>
  );
}
