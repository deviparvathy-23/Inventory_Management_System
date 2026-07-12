import React, { useEffect, useState } from 'react';
import api from '../services/api';
import { useToast } from '../context/ToastContext';
import { Plus, X, Calendar, DollarSign, ArrowDownRight } from 'lucide-react';

const Purchases = () => {
  const [purchases, setPurchases] = useState([]);
  const [products, setProducts] = useState([]);
  const [suppliers, setSuppliers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  
  // Form states
  const [productId, setProductId] = useState('');
  const [supplierId, setSupplierId] = useState('');
  const [quantity, setQuantity] = useState('');
  const [purchasePrice, setPurchasePrice] = useState('');
  
  const [submitting, setSubmitting] = useState(false);
  const { addToast } = useToast();

  const fetchPurchasesData = async () => {
    try {
      const [purRes, prodRes, supRes] = await Promise.all([
        api.get('/api/purchases'),
        api.get('/api/products?limit=100'), // Load products catalog for dropdown selector
        api.get('/api/suppliers') // Load suppliers catalog for dropdown selector
      ]);
      setPurchases(purRes.data);
      setProducts(prodRes.data.products);
      setSuppliers(supRes.data);
    } catch (e) {
      console.error(e);
      addToast('Failed to load purchases history.', 'danger');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPurchasesData();
  }, []);

  const openAddModal = () => {
    setProductId('');
    setSupplierId('');
    setQuantity('');
    setPurchasePrice('');
    setIsModalOpen(true);
  };

  // Auto prefill price and supplier details when a product is selected
  const handleProductChange = (prodId) => {
    setProductId(prodId);
    if (prodId) {
      const selectedProd = products.find(p => p.id === parseInt(prodId));
      if (selectedProd) {
        setPurchasePrice(selectedProd.buying_price);
        if (selectedProd.supplier_id) {
          setSupplierId(selectedProd.supplier_id.toString());
        } else {
          setSupplierId('');
        }
      }
    } else {
      setPurchasePrice('');
      setSupplierId('');
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!productId || !quantity || !purchasePrice) {
      addToast('Please complete all required fields.', 'warning');
      return;
    }

    setSubmitting(true);
    const payload = {
      product_id: parseInt(productId),
      supplier_id: supplierId ? parseInt(supplierId) : null,
      quantity: parseInt(quantity),
      purchase_price: parseFloat(purchasePrice)
    };

    try {
      await api.post('/api/purchases', payload);
      addToast('Purchase logged successfully. Product inventory replenished.', 'success');
      setIsModalOpen(false);
      fetchPurchasesData();
    } catch (err) {
      console.error(err);
      addToast(err.response?.data?.detail || 'Error recording purchase transaction.', 'danger');
    } finally {
      setSubmitting(false);
    }
  };

  const formatCurrency = (val) => {
    return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' }).format(val);
  };

  if (loading) {
    return (
      <div className="spinner-container">
        <div className="spinner"></div>
      </div>
    );
  }

  return (
    <div className="page-container">
      {/* Description */}
      <div className="flex-between mb-6">
        <p style={{ color: 'var(--text-secondary)' }}>Log supplier shipments to add stock quantity to the database catalog.</p>
        <button onClick={openAddModal} className="btn btn-primary">
          <Plus size={16} />
          <span>Record Purchase</span>
        </button>
      </div>

      {/* Purchases Grid Table */}
      <div className="dashboard-panel">
        <div className="table-responsive">
          <table className="custom-table">
            <thead>
              <tr>
                <th>Receipt ID</th>
                <th>Product Name</th>
                <th>Supplier</th>
                <th>Quantity</th>
                <th>Unit Cost</th>
                <th>Total Value</th>
                <th>Date Logged</th>
              </tr>
            </thead>
            <tbody>
              {purchases.length > 0 ? (
                purchases.map((pur) => (
                  <tr key={pur.id}>
                    <td>#{pur.id}</td>
                    <td style={{ fontWeight: 600 }}>{pur.product?.name || 'Deleted Product'}</td>
                    <td>{pur.supplier?.name || <span style={{ color: 'var(--text-muted)' }}>N/A</span>}</td>
                    <td>
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', color: 'var(--accent)', fontWeight: 600 }}>
                        <ArrowDownRight size={14} />
                        <span>+{pur.quantity} Units</span>
                      </span>
                    </td>
                    <td>{formatCurrency(pur.purchase_price)}</td>
                    <td style={{ fontWeight: 600 }}>{formatCurrency(pur.purchase_price * pur.quantity)}</td>
                    <td>
                      <span style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '13px' }}>
                        <Calendar size={12} style={{ color: 'var(--text-muted)' }} />
                        {new Date(pur.purchase_date).toLocaleString()}
                      </span>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="7" style={{ textAlign: 'center', color: 'var(--text-muted)' }}>
                    No purchase history found. Log incoming stock using 'Record Purchase'.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Record Purchase Modal */}
      {isModalOpen && (
        <div className="modal-overlay">
          <div className="modal-content" style={{ maxWidth: '500px' }}>
            <div className="modal-header">
              <span className="modal-title">Record Supplier Purchase</span>
              <button className="modal-close" onClick={() => setIsModalOpen(false)}><X size={20} /></button>
            </div>
            <form onSubmit={handleSave}>
              <div className="modal-body">
                {/* Product Selection */}
                <div className="form-group">
                  <label className="form-label" htmlFor="pur-prod">Product</label>
                  <select
                    id="pur-prod"
                    className="form-control"
                    value={productId}
                    onChange={(e) => handleProductChange(e.target.value)}
                    required
                  >
                    <option value="">-- Select Product --</option>
                    {products.map(p => (
                      <option key={p.id} value={p.id}>{p.name} (Available: {p.quantity})</option>
                    ))}
                  </select>
                </div>

                {/* Supplier Selection */}
                <div className="form-group">
                  <label className="form-label" htmlFor="pur-sup">Supplier</label>
                  <select
                    id="pur-sup"
                    className="form-control"
                    value={supplierId}
                    onChange={(e) => setSupplierId(e.target.value)}
                  >
                    <option value="">-- Select Supplier (Optional) --</option>
                    {suppliers.map(s => (
                      <option key={s.id} value={s.id}>{s.name}</option>
                    ))}
                  </select>
                </div>

                {/* Qty & Cost Row */}
                <div className="form-row">
                  <div className="form-group" style={{ flex: 1 }}>
                    <label className="form-label" htmlFor="pur-qty">Quantity</label>
                    <input
                      id="pur-qty"
                      type="number"
                      min="1"
                      placeholder="Units quantity"
                      className="form-control"
                      value={quantity}
                      onChange={(e) => setQuantity(e.target.value)}
                      required
                    />
                  </div>
                  
                  <div className="form-group" style={{ flex: 1 }}>
                    <label className="form-label" htmlFor="pur-cost">Unit Cost (₹)</label>
                    <div style={{ position: 'relative' }}>
                      <input
                        id="pur-cost"
                        type="number"
                        step="0.01"
                        min="0"
                        placeholder="Cost per unit"
                        className="form-control"
                        value={purchasePrice}
                        onChange={(e) => setPurchasePrice(e.target.value)}
                        required
                        style={{ paddingLeft: '32px' }}
                      />
                      <DollarSign 
                        size={14} 
                        style={{ position: 'absolute', left: '12px', top: '15px', color: 'var(--text-muted)' }} 
                      />
                    </div>
                  </div>
                </div>

                {/* Aggregated Cost Preview panel */}
                {quantity && purchasePrice && (
                  <div style={{
                    marginTop: '16px',
                    padding: '16px',
                    backgroundColor: 'var(--bg-tertiary)',
                    borderRadius: 'var(--radius-md)',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    fontSize: '14px',
                    border: '1px solid var(--border-color)'
                  }}>
                    <span style={{ color: 'var(--text-secondary)' }}>Total Valuation Cost:</span>
                    <span style={{ fontWeight: 700, color: 'var(--accent)', fontSize: '18px' }}>
                      {formatCurrency(parseFloat(quantity) * parseFloat(purchasePrice))}
                    </span>
                  </div>
                )}
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => setIsModalOpen(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary" disabled={submitting}>
                  {submitting ? 'Recording...' : 'Save Purchase'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Purchases;
