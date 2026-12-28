import { useEffect, useState } from 'react';
import { Pencil, Plus, Trash2, X } from 'lucide-react';
import toast from 'react-hot-toast';
import { productService } from '../services/productService';
import { getErrorMessage } from '../services/api';
import { CATEGORIES, formatPrice, handleImageError } from '../utils/format';
import Loader from '../components/Loader';

const INITIAL_FORM = {
  name: '',
  description: '',
  price: '',
  category: 'Men',
  image: '',
  stock: '',
  featured: false,
};

export default function AdminProducts() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(INITIAL_FORM);
  const [formErrors, setFormErrors] = useState({});
  const [saving, setSaving] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const loadProducts = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await productService.getProducts({ sort: 'newest' });
      setProducts(res.data || []);
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to load products.'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProducts();
  }, []);

  const openCreateModal = () => {
    setEditingId(null);
    setForm(INITIAL_FORM);
    setFormErrors({});
    setModalOpen(true);
  };

  const openEditModal = (product) => {
    setEditingId(product._id);
    setForm({
      name: product.name,
      description: product.description,
      price: String(product.price),
      category: product.category,
      image: product.image,
      stock: String(product.stock),
      featured: Boolean(product.featured),
    });
    setFormErrors({});
    setModalOpen(true);
  };

  const closeModal = () => {
    if (saving) return;
    setModalOpen(false);
    setEditingId(null);
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));
    if (formErrors[name]) {
      setFormErrors((prev) => ({ ...prev, [name]: '' }));
    }
  };

  const validateForm = () => {
    const next = {};
    if (!form.name.trim()) next.name = 'Product name is required.';
    if (!form.description.trim()) next.description = 'Description is required.';

    const priceNum = Number(form.price);
    if (form.price === '' || Number.isNaN(priceNum) || priceNum < 0) {
      next.price = 'Price must be 0 or greater.';
    }

    const stockNum = Number(form.stock);
    if (
      form.stock === '' ||
      Number.isNaN(stockNum) ||
      stockNum < 0 ||
      !Number.isInteger(stockNum)
    ) {
      next.stock = 'Stock must be a non-negative whole number.';
    }

    const img = form.image.trim();
    if (!img) {
      next.image = 'Image URL or relative path is required.';
    } else if (!img.startsWith('/') && !/^https?:\/\/.+/i.test(img)) {
      next.image = 'Use a full http(s) URL or a path starting with /';
    }

    setFormErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;

    const payload = {
      name: form.name.trim(),
      description: form.description.trim(),
      price: Number(form.price),
      category: form.category,
      image: form.image.trim(),
      stock: Number(form.stock),
      featured: form.featured,
    };

    setSaving(true);
    try {
      if (editingId) {
        await productService.updateProduct(editingId, payload);
        toast.success('Product updated.');
      } else {
        await productService.createProduct(payload);
        toast.success('Product added.');
      }
      setModalOpen(false);
      setEditingId(null);
      await loadProducts();
    } catch (err) {
      toast.error(getErrorMessage(err, 'Could not save product.'));
    } finally {
      setSaving(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await productService.deleteProduct(deleteTarget._id);
      toast.success(`Deleted "${deleteTarget.name}".`);
      setDeleteTarget(null);
      await loadProducts();
    } catch (err) {
      toast.error(getErrorMessage(err, 'Failed to delete product.'));
    } finally {
      setDeleting(false);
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
            Products
          </h1>
          <p className="page-subtitle">Add, update, or remove store inventory.</p>
        </div>
        <button type="button" className="btn btn-primary" onClick={openCreateModal}>
          <Plus size={16} /> Add Product
        </button>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      <div className="panel">
        <div className="panel-header">
          <h2 className="panel-title">Catalog ({products.length})</h2>
        </div>

        {loading ? (
          <Loader text="Loading products..." />
        ) : products.length === 0 ? (
          <div style={{ padding: 28, textAlign: 'center' }} className="form-hint">
            No products found. Click &ldquo;Add Product&rdquo; to create your first item.
          </div>
        ) : (
          <div className="table-scroll">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Image</th>
                  <th>Name</th>
                  <th>Category</th>
                  <th>Price</th>
                  <th>Stock</th>
                  <th>Featured</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {products.map((product) => (
                  <tr key={product._id}>
                    <td>
                      <img
                        src={product.image}
                        alt={product.name}
                        className="table-thumb"
                        onError={handleImageError}
                      />
                    </td>
                    <td>
                      <strong>{product.name}</strong>
                    </td>
                    <td>{product.category}</td>
                    <td>{formatPrice(product.price)}</td>
                    <td>
                      <span
                        className={
                          product.stock === 0
                            ? 'badge badge-cancelled'
                            : product.stock <= 5
                            ? 'badge badge-pending'
                            : 'badge badge-delivered'
                        }
                      >
                        {product.stock}
                      </span>
                    </td>
                    <td>{product.featured ? 'Yes' : 'No'}</td>
                    <td>
                      <div className="table-actions">
                        <button
                          type="button"
                          className="btn btn-outline btn-sm"
                          onClick={() => openEditModal(product)}
                        >
                          <Pencil size={13} /> Edit
                        </button>
                        <button
                          type="button"
                          className="btn btn-danger-outline btn-sm"
                          onClick={() => setDeleteTarget(product)}
                        >
                          <Trash2 size={13} /> Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Add / Edit Modal */}
      {modalOpen && (
        <div className="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="prod-modal-title">
          <div className="modal-box">
            <div className="modal-header">
              <h2 id="prod-modal-title" className="modal-title">
                {editingId ? 'Edit Product' : 'Add Product'}
              </h2>
              <button
                type="button"
                className="btn btn-ghost btn-sm"
                onClick={closeModal}
                aria-label="Close modal"
              >
                <X size={17} />
              </button>
            </div>

            <form onSubmit={handleSave} noValidate>
              <div className="modal-body">
                <div className="form-group">
                  <label htmlFor="p-name" className="form-label">
                    Product Name
                  </label>
                  <input
                    id="p-name"
                    name="name"
                    className="form-input"
                    value={form.name}
                    onChange={handleChange}
                    required
                  />
                  {formErrors.name && <span className="form-error">{formErrors.name}</span>}
                </div>

                <div className="form-group">
                  <label htmlFor="p-desc" className="form-label">
                    Description
                  </label>
                  <textarea
                    id="p-desc"
                    name="description"
                    className="form-textarea"
                    value={form.description}
                    onChange={handleChange}
                    required
                  />
                  {formErrors.description && (
                    <span className="form-error">{formErrors.description}</span>
                  )}
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label htmlFor="p-price" className="form-label">
                      Price (₹)
                    </label>
                    <input
                      id="p-price"
                      name="price"
                      type="number"
                      min="0"
                      step="1"
                      className="form-input"
                      value={form.price}
                      onChange={handleChange}
                      required
                    />
                    {formErrors.price && (
                      <span className="form-error">{formErrors.price}</span>
                    )}
                  </div>

                  <div className="form-group">
                    <label htmlFor="p-stock" className="form-label">
                      Stock
                    </label>
                    <input
                      id="p-stock"
                      name="stock"
                      type="number"
                      min="0"
                      step="1"
                      className="form-input"
                      value={form.stock}
                      onChange={handleChange}
                      required
                    />
                    {formErrors.stock && (
                      <span className="form-error">{formErrors.stock}</span>
                    )}
                  </div>
                </div>

                <div className="form-group">
                  <label htmlFor="p-cat" className="form-label">
                    Category
                  </label>
                  <select
                    id="p-cat"
                    name="category"
                    className="form-select"
                    value={form.category}
                    onChange={handleChange}
                  >
                    {CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="form-group">
                  <label htmlFor="p-image" className="form-label">
                    Image URL or Path
                  </label>
                  <input
                    id="p-image"
                    name="image"
                    className="form-input"
                    value={form.image}
                    onChange={handleChange}
                    placeholder="/images/oxford-shirt.jpg or https://..."
                    required
                  />
                  {formErrors.image && (
                    <span className="form-error">{formErrors.image}</span>
                  )}
                </div>

                <label
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 8,
                    fontSize: 13.5,
                    cursor: 'pointer',
                  }}
                >
                  <input
                    type="checkbox"
                    name="featured"
                    checked={form.featured}
                    onChange={handleChange}
                  />
                  Show in Featured Products on homepage
                </label>
              </div>

              <div className="modal-footer">
                <button
                  type="button"
                  className="btn btn-outline"
                  onClick={closeModal}
                  disabled={saving}
                >
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary" disabled={saving}>
                  {saving ? 'Saving...' : editingId ? 'Save Changes' : 'Create Product'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deleteTarget && (
        <div className="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="del-modal-title">
          <div className="modal-box small">
            <div className="modal-header">
              <h2 id="del-modal-title" className="modal-title">
                Delete Product
              </h2>
            </div>
            <div className="modal-body">
              <p style={{ fontSize: 14, color: 'var(--text-secondary)' }}>
                Are you sure you want to delete{' '}
                <strong style={{ color: 'var(--text-primary)' }}>
                  {deleteTarget.name}
                </strong>
                ? This action cannot be undone.
              </p>
            </div>
            <div className="modal-footer">
              <button
                type="button"
                className="btn btn-outline"
                onClick={() => setDeleteTarget(null)}
                disabled={deleting}
              >
                Cancel
              </button>
              <button
                type="button"
                className="btn btn-danger"
                onClick={handleConfirmDelete}
                disabled={deleting}
              >
                {deleting ? 'Deleting...' : 'Delete'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
