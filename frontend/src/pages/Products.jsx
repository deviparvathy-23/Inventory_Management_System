import React, { useEffect, useState } from 'react';
import api from '../services/api';
import { useToast } from '../context/ToastContext';
import { useAuth } from '../context/AuthContext';
import { Plus, Edit2, Trash2, X, Search, AlertTriangle } from 'lucide-react';
import { useSearchParams } from 'react-router-dom';

const Products = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [suppliers, setSuppliers] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  
  // Search & Filter states
  const [search, setSearch] = useState('');
  const [catFilter, setCatFilter] = useState('');
  const [supFilter, setSupFilter] = useState('');
  const [lowStock, setLowStock] = useState(searchParams.get('low_stock') === 'true');
  const [outOfStock, setOutOfStock] = useState(false);
  const [sortBy, setSortBy] = useState('name');
  const [sortOrder, setSortOrder] = useState('asc');
  const [page, setPage] = useState(1);
  const limit = 10;

  // Add/Edit modal state
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  
  // Form states
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [supplierId, setSupplierId] = useState('');
  const [buyingPrice, setBuyingPrice] = useState('0.00');
  const [sellingPrice, setSellingPrice] = useState('0.00');
  const [quantity, setQuantity] = useState('0');
  const [minThreshold, setMinThreshold] = useState('5');
  
  // Delete Confirmation state
  const [productToDelete, setProductToDelete] = useState(null);
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const { user } = useAuth();
  const { addToast } = useToast();

  const fetchFilters = async () => {
    try {
      const [catsRes, supsRes] = await Promise.all([
        api.get('/api/categories'),
        api.get('/api/suppliers')
      ]);
      setCategories(catsRes.data);
      setSuppliers(supsRes.data);
    } catch (error) {
      console.error("Filters loading error:", error);
    }
  };

  const fetchProducts = async () => {
    setLoading(true);
    const skip = (page - 1) * limit;
    
    // Construct query parameters
    const params = {
      skip,
      limit,
      sort_by: sortBy,
      sort_order: sortOrder
    };
    if (search) params.search = search;
    if (catFilter) params.category_id = catFilter;
    if (supFilter) params.supplier_id = supFilter;
    if (lowStock) params.low_stock = true;
    if (outOfStock) params.out_of_stock = true;

    try {
      const response = await api.get('/api/products', { params });
      setProducts(response.data.products);
      setTotal(response.data.total);
    } catch (e) {
      console.error("Products loading error:", e);
      addToast('Failed to retrieve product records.', 'danger');
    } finally {
      setLoading(false);
    }
  };

  // Sync lowStock state with URL search param
  useEffect(() => {
    if (searchParams.get('low_stock') === 'true') {
      setLowStock(true);
      // Clear out the search params so it doesn't locking the state
      setSearchParams({});
    }
  }, [searchParams, setSearchParams]);

  useEffect(() => {
    fetchFilters();
  }, []);

  useEffect(() => {
    fetchProducts();
  }, [page, sortBy, sortOrder, catFilter, supFilter, lowStock, outOfStock]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    setPage(1);
    fetchProducts();
  };

  const openAddModal = () => {
    setEditingProduct(null);
    setName('');
    setDescription('');
    setCategoryId('');
    setSupplierId('');
    setBuyingPrice('0.00');
    setSellingPrice('0.00');
    setQuantity('0');
    setMinThreshold('5');
    setIsModalOpen(true);
  };

  const openEditModal = (p) => {
    setEditingProduct(p);
    setName(p.name);
    setDescription(p.description || '');
    setCategoryId(p.category_id || '');
    setSupplierId(p.supplier_id || '');
    setBuyingPrice(p.buying_price);
    setSellingPrice(p.selling_price);
    setQuantity(p.quantity.toString());
    setMinThreshold(p.min_threshold.toString());
    setIsModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!name.trim()) {
      addToast('Product name is required.', 'warning');
      return;
    }

    setSubmitting(true);
    const payload = {
      name,
      description: description || null,
      category_id: categoryId ? parseInt(categoryId) : null,
      supplier_id: supplierId ? parseInt(supplierId) : null,
      buying_price: parseFloat(buyingPrice),
      selling_price: parseFloat(sellingPrice),
      quantity: parseInt(quantity),
      min_threshold: parseInt(minThreshold)
    };

    try {
      if (editingProduct) {
        await api.put(`/api/products/${editingProduct.id}`, payload);
        addToast(`Product '${name}' updated successfully.`, 'success');
      } else {
        await api.post('/api/products', payload);
        addToast(`Product '${name}' added successfully.`, 'success');
      }
      setIsModalOpen(false);
      fetchProducts();
    } catch (err) {
      console.error(err);
      addToast(err.response?.data?.detail || 'Error saving product.', 'danger');
    } finally {
      setSubmitting(false);
    }
  };

  const openConfirmDelete = (p) => {
    setProductToDelete(p);
    setIsConfirmOpen(true);
  };

  const handleDelete = async () => {
    if (!productToDelete) return;
    setSubmitting(true);
    try {
      await api.delete(`/api/products/${productToDelete.id}`);
      addToast('Product deleted successfully.', 'success');
      setIsConfirmOpen(false);
      setProductToDelete(null);
      fetchProducts();
    } catch (err) {
      console.error(err);
      addToast(err.response?.data?.detail || 'Failed to delete product.', 'danger');
    } finally {
      setSubmitting(false);
    }
  };

  const formatCurrency = (val) => {
    return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' }).format(val);
  };

  const totalPages = Math.ceil(total / limit);

  return (
    <div className="page-container">
      {/* Upper Options */}
      <div className="flex-between mb-6">
        <p style={{ color: 'var(--text-secondary)' }}>Add new products, adjust alert thresholds, and search catalog items.</p>
        <button onClick={openAddModal} className="btn btn-primary">
          <Plus size={16} />
          <span>Add Product</span>
        </button>
      </div>

      {/* Filter / Search Actions */}
      <div className="filter-bar">
        <form onSubmit={handleSearchSubmit} style={{ display: 'flex', gap: '8px', flex: 2, minWidth: '280px' }}>
          <div style={{ position: 'relative', width: '100%' }}>
            <input
              type="text"
              className="form-control"
              placeholder="Search by product name..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              style={{ paddingLeft: '40px', width: '100%' }}
            />
            <Search size={16} style={{ position: 'absolute', left: '14px', top: '15px', color: 'var(--text-muted)' }} />
          </div>
          <button type="submit" className="btn btn-secondary">Search</button>
        </form>

        <div className="filter-item">
          <select className="form-control" value={catFilter} onChange={(e) => { setCatFilter(e.target.value); setPage(1); }}>
            <option value="">All Categories</option>
            {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
        </div>

        <div className="filter-item">
          <select className="form-control" value={supFilter} onChange={(e) => { setSupFilter(e.target.value); setPage(1); }}>
            <option value="">All Suppliers</option>
            {suppliers.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
          </select>
        </div>

        <div className="filter-item" style={{ minWidth: '150px' }}>
          <select className="form-control" value={sortBy} onChange={(e) => { setSortBy(e.target.value); setPage(1); }}>
            <option value="name">Sort by Name</option>
            <option value="quantity">Sort by Quantity</option>
            <option value="buying_price">Sort by Cost Price</option>
            <option value="selling_price">Sort by Sale Price</option>
            <option value="created_at">Sort by Date Added</option>
          </select>
        </div>

        <div style={{ display: 'flex', gap: '16px', alignItems: 'center', minWidth: '240px' }}>
          <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer', fontSize: '14px' }}>
            <input type="checkbox" checked={lowStock} onChange={(e) => { setLowStock(e.target.checked); setPage(1); }} />
            <span style={{ color: lowStock ? 'var(--warning)' : 'inherit', fontWeight: lowStock ? 600 : 'normal' }}>Low Stock</span>
          </label>

          <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer', fontSize: '14px' }}>
            <input type="checkbox" checked={outOfStock} onChange={(e) => { setOutOfStock(e.target.checked); setPage(1); }} />
            <span style={{ color: outOfStock ? 'var(--danger)' : 'inherit', fontWeight: outOfStock ? 600 : 'normal' }}>Out of Stock</span>
          </label>
        </div>
      </div>

      {/* Inventory Panel Grid */}
      <div className="dashboard-panel">
        {loading ? (
          <div className="spinner-container">
            <div className="spinner"></div>
          </div>
        ) : (
          <>
            <div className="table-responsive">
              <table className="custom-table">
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Product Name</th>
                    <th>Category</th>
                    <th>Supplier</th>
                    <th>Cost Price</th>
                    <th>Sale Price</th>
                    <th>Quantity</th>
                    <th>Min Safety</th>
                    <th>Created</th>
                    {user?.role === 'admin' || <th style={{ textAlign: 'right' }}>Actions</th>}
                    {user?.role === 'admin' && <th style={{ textAlign: 'right' }}>Actions</th>}
                  </tr>
                </thead>
                <tbody>
                  {products.length > 0 ? (
                    products.map((p) => {
                      const isLowStock = p.quantity <= p.min_threshold;
                      const isOutOfStock = p.quantity === 0;
                      return (
                        <tr key={p.id} style={{ 
                          backgroundColor: isOutOfStock 
                            ? 'rgba(239, 68, 68, 0.02)' 
                            : isLowStock 
                              ? 'rgba(245, 158, 11, 0.02)' 
                              : 'transparent'
                        }}>
                          <td>#{p.id}</td>
                          <td style={{ fontWeight: 600 }}>
                            <div style={{ display: 'flex', flexDirection: 'column' }}>
                              <span>{p.name}</span>
                              {p.description && <span style={{ fontSize: '11px', color: 'var(--text-muted)', fontWeight: 'normal' }}>{p.description}</span>}
                            </div>
                          </td>
                          <td>{p.category?.name || <span style={{ color: 'var(--text-muted)' }}>Uncategorized</span>}</td>
                          <td>{p.supplier?.name || <span style={{ color: 'var(--text-muted)' }}>None</span>}</td>
                          <td>{formatCurrency(p.buying_price)}</td>
                          <td style={{ color: 'var(--success)', fontWeight: 500 }}>{formatCurrency(p.selling_price)}</td>
                          <td>
                            {isOutOfStock ? (
                              <span className="badge badge-danger">Out of Stock</span>
                            ) : isLowStock ? (
                              <span className="badge badge-warning" style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                                <AlertTriangle size={12} />
                                <span>{p.quantity} Units (Low)</span>
                              </span>
                            ) : (
                              <span className="badge badge-success">{p.quantity} Units</span>
                            )}
                          </td>
                          <td style={{ color: 'var(--text-secondary)' }}>{p.min_threshold}</td>
                          <td>{new Date(p.created_at).toLocaleDateString()}</td>
                          <td style={{ textAlign: 'right' }}>
                            <div style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end' }}>
                              <button 
                                onClick={() => openEditModal(p)} 
                                className="btn btn-secondary btn-sm" 
                                title="Edit Product"
                              >
                                <Edit2 size={14} />
                              </button>
                              {user?.role === 'admin' && (
                                <button 
                                  onClick={() => openConfirmDelete(p)} 
                                  className="btn btn-danger btn-sm" 
                                  title="Delete Product"
                                  style={{ padding: '6px 10px' }}
                                >
                                  <Trash2 size={14} />
                                </button>
                              )}
                            </div>
                          </td>
                        </tr>
                      );
                    })
                  ) : (
                    <tr>
                      <td colSpan="10" style={{ textAlign: 'center', color: 'var(--text-muted)' }}>
                        No product inventories found. Adjust filters or create a product record.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            {/* Pagination Controls */}
            {totalPages > 1 && (
              <div className="pagination-bar">
                <span className="pagination-info">
                  Showing Page <strong>{page}</strong> of <strong>{totalPages}</strong> (Total {total} items)
                </span>
                <div className="pagination-buttons">
                  <button 
                    onClick={() => setPage(p => Math.max(p - 1, 1))} 
                    className="btn btn-secondary btn-sm"
                    disabled={page === 1}
                  >
                    Previous
                  </button>
                  <button 
                    onClick={() => setPage(p => Math.min(p + 1, totalPages))} 
                    className="btn btn-secondary btn-sm"
                    disabled={page === totalPages}
                  >
                    Next
                  </button>
                </div>
              </div>
            )}
          </>
        )}
      </div>

      {/* Add/Edit Modal */}
      {isModalOpen && (
        <div className="modal-overlay">
          <div className="modal-content" style={{ maxWidth: '580px' }}>
            <div className="modal-header">
              <span className="modal-title">{editingProduct ? 'Edit Product Catalog' : 'Create Product Catalog'}</span>
              <button className="modal-close" onClick={() => setIsModalOpen(false)}><X size={20} /></button>
            </div>
            <form onSubmit={handleSave}>
              <div className="modal-body">
                <div className="form-group">
                  <label className="form-label" htmlFor="prod-name">Product Name</label>
                  <input
                    id="prod-name"
                    type="text"
                    className="form-control"
                    placeholder="e.g. Laser Printer H10"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                  />
                </div>
                
                <div className="form-group">
                  <label className="form-label" htmlFor="prod-desc">Description</label>
                  <textarea
                    id="prod-desc"
                    className="form-control"
                    placeholder="Write a brief description..."
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    rows="2"
                    style={{ resize: 'vertical' }}
                  />
                </div>

                <div className="form-row">
                  <div className="form-group" style={{ flex: 1 }}>
                    <label className="form-label" htmlFor="prod-cat">Category</label>
                    <select
                      id="prod-cat"
                      className="form-control"
                      value={categoryId}
                      onChange={(e) => setCategoryId(e.target.value)}
                    >
                      <option value="">Uncategorized</option>
                      {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                    </select>
                  </div>
                  <div className="form-group" style={{ flex: 1 }}>
                    <label className="form-label" htmlFor="prod-sup">Supplier</label>
                    <select
                      id="prod-sup"
                      className="form-control"
                      value={supplierId}
                      onChange={(e) => setSupplierId(e.target.value)}
                    >
                      <option value="">No Supplier Association</option>
                      {suppliers.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                    </select>
                  </div>
                </div>

                <div className="form-row">
                  <div className="form-group" style={{ flex: 1 }}>
                    <label className="form-label" htmlFor="prod-buy-price">Buying Price (₹)</label>
                    <input
                      id="prod-buy-price"
                      type="number"
                      step="0.01"
                      min="0"
                      className="form-control"
                      value={buyingPrice}
                      onChange={(e) => setBuyingPrice(e.target.value)}
                      required
                    />
                  </div>
                  <div className="form-group" style={{ flex: 1 }}>
                    <label className="form-label" htmlFor="prod-sell-price">Selling Price (₹)</label>
                    <input
                      id="prod-sell-price"
                      type="number"
                      step="0.01"
                      min="0"
                      className="form-control"
                      value={sellingPrice}
                      onChange={(e) => setSellingPrice(e.target.value)}
                      required
                    />
                  </div>
                </div>

                <div className="form-row">
                  <div className="form-group" style={{ flex: 1 }}>
                    <label className="form-label" htmlFor="prod-qty">Starting Stock Quantity</label>
                    <input
                      id="prod-qty"
                      type="number"
                      min="0"
                      className="form-control"
                      value={quantity}
                      onChange={(e) => setQuantity(e.target.value)}
                      required
                      disabled={editingProduct !== null}
                    />
                    {editingProduct && (
                      <span style={{ fontSize: '11px', color: 'var(--text-muted)', marginTop: '4px' }}>
                        To update stock levels, log a Purchase or Sale transaction.
                      </span>
                    )}
                  </div>
                  <div className="form-group" style={{ flex: 1 }}>
                    <label className="form-label" htmlFor="prod-thresh">Low Stock Threshold</label>
                    <input
                      id="prod-thresh"
                      type="number"
                      min="0"
                      className="form-control"
                      value={minThreshold}
                      onChange={(e) => setMinThreshold(e.target.value)}
                      required
                    />
                  </div>
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => setIsModalOpen(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary" disabled={submitting}>
                  {submitting ? 'Saving...' : 'Save'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {isConfirmOpen && (
        <div className="modal-overlay">
          <div className="modal-content" style={{ maxWidth: '400px' }}>
            <div className="modal-header">
              <span className="modal-title" style={{ color: 'var(--danger)' }}>Delete Catalog Item</span>
              <button className="modal-close" onClick={() => setIsConfirmOpen(false)}><X size={20} /></button>
            </div>
            <div className="modal-body">
              <p style={{ fontSize: '14px', lineHeight: '1.5' }}>
                Are you sure you want to delete product <strong>{productToDelete?.name}</strong>?
                <br /><br />
                <span style={{ color: 'var(--text-secondary)', fontSize: '13px' }}>
                  Warning: This action will permanently remove all transaction logs (purchases and sales) linked to this product.
                </span>
              </p>
            </div>
            <div className="modal-footer">
              <button type="button" className="btn btn-secondary" onClick={() => setIsConfirmOpen(false)}>Cancel</button>
              <button type="button" className="btn btn-danger" onClick={handleDelete} disabled={submitting}>
                {submitting ? 'Deleting...' : 'Delete'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Products;
