import React, { useEffect, useState } from 'react';
import api from '../services/api';
import { useToast } from '../context/ToastContext';
import { Plus, X, Calendar, DollarSign, ArrowUpRight } from 'lucide-react';

const Sales = () => {
  const [sales, setSales] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  
  // Form states
  const [productId, setProductId] = useState('');
  const [quantity, setQuantity] = useState('');
  const [salePrice, setSalePrice] = useState('');
  
  const [submitting, setSubmitting] = useState(false);
  const { addToast } = useToast();

  const fetchSalesData = async () => {
    try {
      const [salesRes, prodRes] = await Promise.all([
        api.get('/api/sales'),
        api.get('/api/products?limit=100') // Load products for selection
      ]);
      setSales(salesRes.data);
      setProducts(prodRes.data.products);
    } catch (e) {
      console.error(e);
      addToast('Failed to load sales transaction logs.', 'danger');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSalesData();
  }, []);

  const openAddModal = () => {
    setProductId('');
    setQuantity('');
    setSalePrice('');
    setIsModalOpen(true);
  };

  // Prefill default catalog sale price on change
  const handleProductChange = (prodId) => {
    setProductId(prodId);
    if (prodId) {
      const selectedProd = products.find(p => p.id === parseInt(prodId));
      if (selectedProd) {
        setSalePrice(selectedProd.selling_price);
      }
    } else {
      setSalePrice('');
    }
  };

  const getSelectedProductStock = () => {
    if (!productId) return null;
    const selectedProd = products.find(p => p.id === parseInt(productId));
    return selectedProd ? selectedProd.quantity : 0;
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!productId || !quantity || !salePrice) {
      addToast('Please fill in all required fields.', 'warning');
      return;
    }

    const currentStock = getSelectedProductStock();
    if (parseInt(quantity) > currentStock) {
      addToast(`Transaction blocked: Only ${currentStock} units are in stock.`, 'warning');
      return;
    }

    setSubmitting(true);
    const payload = {
      product_id: parseInt(productId),
      quantity: parseInt(quantity),
      sale_price: parseFloat(salePrice)
    };

    try {
      await api.post('/api/sales', payload);
      addToast('Sale recorded successfully. Inventory stock decremented.', 'success');
      setIsModalOpen(false);
      fetchSalesData();
    } catch (err) {
      console.error(err);
      addToast(err.response?.data?.detail || 'Error logging sale transaction.', 'danger');
    } finally {
      setSubmitting(false);
    }
  };

  const formatCurrency = (val) => {
    return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' }).format(val);
  };

  const selectedStock = getSelectedProductStock();
  const quantityNumber = parseInt(quantity) || 0;
  const isStockInvalid = selectedStock !== null && quantityNumber > selectedStock;

  return (
    <div className="page-container">
      {/* Description */}
      <div className="flex-between mb-6">
        <p style={{ color: 'var(--text-secondary)' }}>Log product customer sales. System checks thresholds and automatically reduces stock.</p>
        <button onClick={openAddModal} className="btn btn-primary">
          <Plus size={16} />
          <span>Record Sale</span>
        </button>
      </div>

      {/* Sales Transactions Grid */}
      <div className="dashboard-panel">
        <div className="table-responsive">
          <table className="custom-table">
            <thead>
              <tr>
                <th>Invoice ID</th>
                <th>Product Name</th>
                <th>Quantity</th>
                <th>Unit Price</th>
                <th>Total Revenue</th>
                <th>Date Logged</th>
              </tr>
            </thead>
            <tbody>
              {sales.length > 0 ? (
                sales.map((sale) => (
                  <tr key={sale.id}>
                    <td>#{sale.id}</td>
                    <td style={{ fontWeight: 600 }}>{sale.product?.name || 'Deleted Product'}</td>
                    <td>
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', color: 'var(--success)', fontWeight: 600 }}>
                        <ArrowUpRight size={14} style={{ transform: 'rotate(90deg)' }} />
                        <span>-{sale.quantity} Units</span>
                      </span>
                    </td>
                    <td>{formatCurrency(sale.sale_price)}</td>
                    <td style={{ fontWeight: 600, color: 'var(--success)' }}>
                      {formatCurrency(sale.sale_price * sale.quantity)}
                    </td>
                    <td>
                      <span style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '13px' }}>
                        <Calendar size={12} style={{ color: 'var(--text-muted)' }} />
                        {new Date(sale.sale_date).toLocaleString()}
                      </span>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="6" style={{ textAlign: 'center', color: 'var(--text-muted)' }}>
                    No sales records found. Click 'Record Sale' to log transactions.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Record Sale Modal */}
      {isModalOpen && (
        <div className="modal-overlay">
          <div className="modal-content" style={{ maxWidth: '500px' }}>
            <div className="modal-header">
              <span className="modal-title">Record Product Sale</span>
              <button className="modal-close" onClick={() => setIsModalOpen(false)}><X size={20} /></button>
            </div>
            <form onSubmit={handleSave}>
              <div className="modal-body">
                {/* Product Selection */}
                <div className="form-group">
                  <label className="form-label" htmlFor="sale-prod">Product</label>
                  <select
                    id="sale-prod"
                    className="form-control"
                    value={productId}
                    onChange={(e) => handleProductChange(e.target.value)}
                    required
                  >
                    <option value="">-- Select Product --</option>
                    {products.map(p => (
                      <option key={p.id} value={p.id} disabled={p.quantity === 0}>
                        {p.name} {p.quantity === 0 ? '(OUT OF STOCK)' : `(Available: ${p.quantity})`}
                      </option>
                    ))}
                  </select>
                  {productId && (
                    <span style={{ 
                      fontSize: '12px', 
                      display: 'block', 
                      marginTop: '4px',
                      color: selectedStock <= 5 ? 'var(--warning)' : 'var(--text-secondary)' 
                    }}>
                      Available Stock: <strong>{selectedStock}</strong> units.
                    </span>
                  )}
                </div>

                {/* Qty & Price Row */}
                <div className="form-row">
                  <div className="form-group" style={{ flex: 1 }}>
                    <label className="form-label" htmlFor="sale-qty">Quantity</label>
                    <input
                      id="sale-qty"
                      type="number"
                      min="1"
                      placeholder="Units quantity"
                      className="form-control"
                      value={quantity}
                      onChange={(e) => setQuantity(e.target.value)}
                      required
                      style={{ borderColor: isStockInvalid ? 'var(--danger)' : '' }}
                    />
                    {isStockInvalid && (
                      <span className="text-danger-msg" style={{ marginTop: '4px', display: 'block' }}>
                        Cannot exceed available stock ({selectedStock}).
                      </span>
                    )}
                  </div>
                  
                  <div className="form-group" style={{ flex: 1 }}>
                    <label className="form-label" htmlFor="sale-price">Unit Sale Price (₹)</label>
                    <div style={{ position: 'relative' }}>
                      <input
                        id="sale-price"
                        type="number"
                        step="0.01"
                        min="0"
                        placeholder="Price per unit"
                        className="form-control"
                        value={salePrice}
                        onChange={(e) => setSalePrice(e.target.value)}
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

                {/* Aggregated Revenue Preview */}
                {quantity && salePrice && !isStockInvalid && (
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
                    <span style={{ color: 'var(--text-secondary)' }}>Total Revenue Amount:</span>
                    <span style={{ fontWeight: 700, color: 'var(--success)', fontSize: '18px' }}>
                      {formatCurrency(parseFloat(quantity) * parseFloat(salePrice))}
                    </span>
                  </div>
                )}
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => setIsModalOpen(false)}>Cancel</button>
                <button 
                  type="submit" 
                  className="btn btn-primary" 
                  disabled={submitting || isStockInvalid}
                >
                  {submitting ? 'Recording...' : 'Save Sale'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Sales;
