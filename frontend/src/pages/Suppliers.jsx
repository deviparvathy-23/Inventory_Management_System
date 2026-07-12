import React, { useEffect, useState } from 'react';
import api from '../services/api';
import { useToast } from '../context/ToastContext';
import { useAuth } from '../context/AuthContext';
import { Plus, Edit2, Trash2, X, Eye, Phone, Mail } from 'lucide-react';

const Suppliers = () => {
  const [suppliers, setSuppliers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingSup, setEditingSup] = useState(null);
  
  // Form states
  const [name, setName] = useState('');
  const [contactPerson, setContactPerson] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');

  // Supplier products modal states
  const [supplierProducts, setSupplierProducts] = useState([]);
  const [selectedSupName, setSelectedSupName] = useState('');
  const [isProductsModalOpen, setIsProductsModalOpen] = useState(false);
  const [productsLoading, setProductsLoading] = useState(false);
  
  // Delete Confirmation state
  const [supToDelete, setSupToDelete] = useState(null);
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const { user } = useAuth();
  const { addToast } = useToast();

  const fetchSuppliers = async () => {
    try {
      const response = await api.get('/api/suppliers');
      setSuppliers(response.data);
    } catch (e) {
      console.error(e);
      addToast('Failed to load supplier directories.', 'danger');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSuppliers();
  }, []);

  const openAddModal = () => {
    setEditingSup(null);
    setName('');
    setContactPerson('');
    setEmail('');
    setPhone('');
    setAddress('');
    setIsModalOpen(true);
  };

  const openEditModal = (sup) => {
    setEditingSup(sup);
    setName(sup.name);
    setContactPerson(sup.contact_person || '');
    setEmail(sup.email || '');
    setPhone(sup.phone || '');
    setAddress(sup.address || '');
    setIsModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!name.trim()) {
      addToast('Supplier name is required.', 'warning');
      return;
    }

    setSubmitting(true);
    const payload = { 
      name, 
      contact_person: contactPerson, 
      email: email || null, 
      phone: phone || null, 
      address: address || null 
    };

    try {
      if (editingSup) {
        await api.put(`/api/suppliers/${editingSup.id}`, payload);
        addToast(`Supplier '${name}' updated successfully.`, 'success');
      } else {
        await api.post('/api/suppliers', payload);
        addToast(`Supplier '${name}' added successfully.`, 'success');
      }
      setIsModalOpen(false);
      fetchSuppliers();
    } catch (err) {
      console.error(err);
      addToast(err.response?.data?.detail || 'Error saving supplier details.', 'danger');
    } finally {
      setSubmitting(false);
    }
  };

  const openConfirmDelete = (sup) => {
    setSupToDelete(sup);
    setIsConfirmOpen(true);
  };

  const handleDelete = async () => {
    if (!supToDelete) return;
    setSubmitting(true);
    try {
      await api.delete(`/api/suppliers/${supToDelete.id}`);
      addToast('Supplier deleted successfully.', 'success');
      setIsConfirmOpen(false);
      setSupToDelete(null);
      fetchSuppliers();
    } catch (err) {
      console.error(err);
      addToast(err.response?.data?.detail || 'Failed to delete supplier.', 'danger');
    } finally {
      setSubmitting(false);
    }
  };

  // Fetch and display products supplied by a specific supplier
  const viewProducts = async (sup) => {
    setSelectedSupName(sup.name);
    setIsProductsModalOpen(true);
    setProductsLoading(true);
    try {
      const response = await api.get(`/api/suppliers/${sup.id}/products`);
      setSupplierProducts(response.data);
    } catch (error) {
      console.error(error);
      addToast('Failed to fetch supplier products list.', 'danger');
      setIsProductsModalOpen(false);
    } finally {
      setProductsLoading(false);
    }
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
      <div className="flex-between mb-6">
        <p style={{ color: 'var(--text-secondary)' }}>Manage supplier contacts and view their products.</p>
        <button onClick={openAddModal} className="btn btn-primary">
          <Plus size={16} />
          <span>Add Supplier</span>
        </button>
      </div>

      {/* Suppliers Table */}
      <div className="dashboard-panel">
        <div className="table-responsive">
          <table className="custom-table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Contact Person</th>
                <th>Email</th>
                <th>Phone</th>
                <th>Address</th>
                <th style={{ textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {suppliers.length > 0 ? (
                suppliers.map((sup) => (
                  <tr key={sup.id}>
                    <td style={{ fontWeight: 600 }}>{sup.name}</td>
                    <td>{sup.contact_person || 'N/A'}</td>
                    <td>
                      {sup.email ? (
                        <span style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '13px' }}>
                          <Mail size={12} style={{ color: 'var(--text-muted)' }} />
                          {sup.email}
                        </span>
                      ) : 'N/A'}
                    </td>
                    <td>
                      {sup.phone ? (
                        <span style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '13px' }}>
                          <Phone size={12} style={{ color: 'var(--text-muted)' }} />
                          {sup.phone}
                        </span>
                      ) : 'N/A'}
                    </td>
                    <td style={{ color: 'var(--text-secondary)', maxWidth: '180px', whiteSpace: 'nowrap', textOverflow: 'ellipsis', overflow: 'hidden' }}>
                      {sup.address || 'N/A'}
                    </td>
                    <td style={{ textAlign: 'right' }}>
                      <div style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end' }}>
                        <button 
                          onClick={() => viewProducts(sup)} 
                          className="btn btn-secondary btn-sm" 
                          title="View supplied products"
                          style={{ display: 'flex', gap: '4px' }}
                        >
                          <Eye size={14} />
                          <span>Products</span>
                        </button>
                        <button 
                          onClick={() => openEditModal(sup)} 
                          className="btn btn-secondary btn-sm" 
                          title="Edit supplier"
                        >
                          <Edit2 size={14} />
                        </button>
                        {user?.role === 'admin' && (
                          <button 
                            onClick={() => openConfirmDelete(sup)} 
                            className="btn btn-danger btn-sm" 
                            title="Delete supplier"
                            style={{ padding: '6px 10px' }}
                          >
                            <Trash2 size={14} />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="6" style={{ textAlign: 'center', color: 'var(--text-muted)' }}>
                    No suppliers listed. Click 'Add Supplier' to create a contact.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add/Edit Modal */}
      {isModalOpen && (
        <div className="modal-overlay">
          <div className="modal-content">
            <div className="modal-header">
              <span className="modal-title">{editingSup ? 'Edit Supplier Contact' : 'Create Supplier Contact'}</span>
              <button className="modal-close" onClick={() => setIsModalOpen(false)}><X size={20} /></button>
            </div>
            <form onSubmit={handleSave}>
              <div className="modal-body">
                <div className="form-group">
                  <label className="form-label" htmlFor="sup-name">Supplier Company / Name</label>
                  <input
                    id="sup-name"
                    type="text"
                    className="form-control"
                    placeholder="e.g. Nexus Tech Ltd"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                  />
                </div>
                <div className="form-row">
                  <div className="form-group" style={{ flex: 1 }}>
                    <label className="form-label" htmlFor="sup-contact">Contact Person Name</label>
                    <input
                      id="sup-contact"
                      type="text"
                      className="form-control"
                      placeholder="e.g. Jane Smith"
                      value={contactPerson}
                      onChange={(e) => setContactPerson(e.target.value)}
                    />
                  </div>
                  <div className="form-group" style={{ flex: 1 }}>
                    <label className="form-label" htmlFor="sup-phone">Phone Number</label>
                    <input
                      id="sup-phone"
                      type="text"
                      className="form-control"
                      placeholder="e.g. +1 (555) 902-1234"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                    />
                  </div>
                </div>
                <div className="form-group">
                  <label className="form-label" htmlFor="sup-email">Email Address</label>
                  <input
                    id="sup-email"
                    type="email"
                    className="form-control"
                    placeholder="e.g. sales@nexustech.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label" htmlFor="sup-address">Office Address</label>
                  <textarea
                    id="sup-address"
                    className="form-control"
                    placeholder="Physical address description..."
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    rows="3"
                    style={{ resize: 'vertical' }}
                  />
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

      {/* View Supplier's Products Modal */}
      {isProductsModalOpen && (
        <div className="modal-overlay">
          <div className="modal-content" style={{ maxWidth: '650px' }}>
            <div className="modal-header">
              <span className="modal-title">Products by <span style={{ color: 'var(--accent)', fontWeight: 600 }}>{selectedSupName}</span></span>
              <button className="modal-close" onClick={() => setIsProductsModalOpen(false)}><X size={20} /></button>
            </div>
            <div className="modal-body" style={{ maxHeight: '420px', overflowY: 'auto' }}>
              {productsLoading ? (
                <div className="spinner-container" style={{ minHeight: '150px' }}>
                  <div className="spinner"></div>
                </div>
              ) : supplierProducts.length > 0 ? (
                <div className="table-responsive" style={{ marginTop: '0' }}>
                  <table className="custom-table">
                    <thead>
                      <tr>
                        <th>Product Name</th>
                        <th>Category</th>
                        <th>Buying Price</th>
                        <th>Available Stock</th>
                      </tr>
                    </thead>
                    <tbody>
                      {supplierProducts.map((p) => (
                        <tr key={p.id}>
                          <td style={{ fontWeight: 600 }}>{p.name}</td>
                          <td>{p.category?.name || 'Uncategorized'}</td>
                          <td>₹{parseFloat(p.buying_price).toFixed(2)}</td>
                          <td>
                            <span className={`badge ${p.quantity <= p.min_threshold ? 'badge-danger' : 'badge-success'}`}>
                              {p.quantity} in stock
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <div style={{ textAlign: 'center', color: 'var(--text-muted)', padding: '40px 0', fontSize: '14px' }}>
                  No catalog items are registered under this supplier.
                </div>
              )}
            </div>
            <div className="modal-footer">
              <button type="button" className="btn btn-secondary" onClick={() => setIsProductsModalOpen(false)}>Close</button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {isConfirmOpen && (
        <div className="modal-overlay">
          <div className="modal-content" style={{ maxWidth: '400px' }}>
            <div className="modal-header">
              <span className="modal-title" style={{ color: 'var(--danger)' }}>Delete Supplier</span>
              <button className="modal-close" onClick={() => setIsConfirmOpen(false)}><X size={20} /></button>
            </div>
            <div className="modal-body">
              <p style={{ fontSize: '14px', lineHeight: '1.5' }}>
                Are you sure you want to delete supplier <strong>{supToDelete?.name}</strong>?
                <br /><br />
                <span style={{ color: 'var(--text-secondary)', fontSize: '13px' }}>
                  Note: Linked products will remain in inventory, but their supplier references will be cleared.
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

export default Suppliers;
