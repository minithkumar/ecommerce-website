import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, SlidersHorizontal, X } from 'lucide-react';
import { productService } from '../services/productService';
import { getErrorMessage } from '../services/api';
import { CATEGORIES } from '../utils/format';
import { useDebounce } from '../hooks/useDebounce';
import ProductCard from '../components/ProductCard';
import Loader from '../components/Loader';

export default function ProductsPage() {
  const [searchParams, setSearchParams] = useSearchParams();

  const [search, setSearch] = useState(searchParams.get('search') || '');
  const [category, setCategory] = useState(searchParams.get('category') || 'All');
  const [minPrice, setMinPrice] = useState(searchParams.get('minPrice') || '');
  const [maxPrice, setMaxPrice] = useState(searchParams.get('maxPrice') || '');
  const [sort, setSort] = useState(searchParams.get('sort') || 'newest');
  const [filtersOpen, setFiltersOpen] = useState(false);

  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const debouncedSearch = useDebounce(search, 300);

  // Sync URL query params when navigating from Navbar/Footer/Home
  useEffect(() => {
    const urlCategory = searchParams.get('category') || 'All';
    if (urlCategory !== category) {
      setCategory(urlCategory);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams]);

  useEffect(() => {
    let active = true;

    const loadProducts = async () => {
      setLoading(true);
      setError('');

      try {
        const res = await productService.getProducts({
          search: debouncedSearch.trim(),
          category: category === 'All' ? '' : category,
          minPrice,
          maxPrice,
          sort,
        });

        if (active) {
          setProducts(res.data || []);
        }
      } catch (err) {
        if (active) {
          setError(getErrorMessage(err, 'Failed to fetch products.'));
          setProducts([]);
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    loadProducts();
    return () => {
      active = false;
    };
  }, [debouncedSearch, category, minPrice, maxPrice, sort]);

  const handleCategoryChange = (nextCat) => {
    setCategory(nextCat);
    const nextParams = new URLSearchParams(searchParams);
    if (nextCat === 'All') nextParams.delete('category');
    else nextParams.set('category', nextCat);
    setSearchParams(nextParams, { replace: true });
  };

  const handleClearFilters = () => {
    setSearch('');
    setCategory('All');
    setMinPrice('');
    setMaxPrice('');
    setSort('newest');
    setSearchParams({}, { replace: true });
  };

  const hasActiveFilters =
    Boolean(search.trim()) ||
    category !== 'All' ||
    minPrice !== '' ||
    maxPrice !== '' ||
    sort !== 'newest';

  return (
    <div className="container">
      <div className="page-header">
        <h1 className="page-title">
          {category === 'All' ? 'All Products' : category}
        </h1>
        <p className="page-subtitle">
          Browse everyday essentials from THREAD &amp; CO.
        </p>
      </div>

      <div className="shop-layout">
        <aside className={`filter-panel ${filtersOpen ? 'open' : ''}`} aria-label="Product filters">
          <div className="filter-panel-header">
            <span className="filter-panel-title">Filters</span>
            {hasActiveFilters && (
              <button
                type="button"
                className="btn btn-ghost btn-sm"
                onClick={handleClearFilters}
                style={{ padding: '2px 6px' }}
              >
                <X size={13} /> Clear
              </button>
            )}
          </div>

          <div className="form-group">
            <label htmlFor="product-search" className="form-label">
              Search
            </label>
            <div style={{ position: 'relative' }}>
              <input
                id="product-search"
                type="search"
                className="form-input"
                placeholder="Shirt, tote, loafers..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                style={{ paddingLeft: 32 }}
              />
              <Search
                size={15}
                style={{
                  position: 'absolute',
                  left: 10,
                  top: '50%',
                  transform: 'translateY(-50%)',
                  color: 'var(--text-muted)',
                  pointerEvents: 'none',
                }}
              />
            </div>
          </div>

          <div className="form-group">
            <span className="form-label">Category</span>
            <div className="filter-categories">
              {['All', ...CATEGORIES].map((cat) => (
                <button
                  key={cat}
                  type="button"
                  className={`filter-cat-btn ${category === cat ? 'active' : ''}`}
                  onClick={() => handleCategoryChange(cat)}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          <div className="form-group" style={{ marginBottom: 4 }}>
            <span className="form-label">Price Range (₹)</span>
            <div className="form-row">
              <div>
                <label htmlFor="min-price" className="form-hint">
                  Min
                </label>
                <input
                  id="min-price"
                  type="number"
                  min="0"
                  className="form-input"
                  placeholder="0"
                  value={minPrice}
                  onChange={(e) => setMinPrice(e.target.value)}
                />
              </div>
              <div>
                <label htmlFor="max-price" className="form-hint">
                  Max
                </label>
                <input
                  id="max-price"
                  type="number"
                  min="0"
                  className="form-input"
                  placeholder="5000"
                  value={maxPrice}
                  onChange={(e) => setMaxPrice(e.target.value)}
                />
              </div>
            </div>
          </div>
        </aside>

        <section>
          <div className="shop-toolbar">
            <span className="shop-count">
              {loading
                ? 'Loading products...'
                : `${products.length} product${products.length === 1 ? '' : 's'} found`}
            </span>

            <div className="shop-toolbar-right">
              <button
                type="button"
                className="btn btn-outline btn-sm mobile-filter-toggle"
                onClick={() => setFiltersOpen((prev) => !prev)}
              >
                <SlidersHorizontal size={14} />
                {filtersOpen ? 'Hide Filters' : 'Filters'}
              </button>

              <label htmlFor="sort-select" className="form-hint" style={{ whiteSpace: 'nowrap' }}>
                Sort by
              </label>
              <select
                id="sort-select"
                className="form-select"
                value={sort}
                onChange={(e) => setSort(e.target.value)}
                style={{ width: 'auto', minWidth: 165 }}
              >
                <option value="newest">Newest</option>
                <option value="price_asc">Price: Low to High</option>
                <option value="price_desc">Price: High to Low</option>
              </select>
            </div>
          </div>

          {error && <div className="alert alert-error">{error}</div>}

          {loading ? (
            <Loader text="Fetching catalog..." />
          ) : products.length === 0 ? (
            <div className="state-box">
              <h2 className="state-box-title">No matching products</h2>
              <p className="state-box-text">
                Try clearing some filters or searching with a different keyword.
              </p>
              {hasActiveFilters && (
                <button
                  type="button"
                  className="btn btn-outline btn-sm"
                  onClick={handleClearFilters}
                >
                  Clear All Filters
                </button>
              )}
            </div>
          ) : (
            <div className="product-grid three-col">
              {products.map((product) => (
                <ProductCard key={product._id} product={product} />
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
