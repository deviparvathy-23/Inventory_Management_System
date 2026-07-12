import React, { useEffect, useState } from 'react';
import api from '../services/api';
import { useToast } from '../context/ToastContext';
import { useAuth } from '../context/AuthContext';
import { Plus, Edit2, Trash2, X } from 'lucide-react';

const Categories = () => {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingCat, setEditingCat] = useState(null);
  
  // Form states
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  
  // Delete Confirmation state
  const [catToDelete, setCatToDelete] = useState(null);
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const { user } = useAuth();
  const { addToast } = useToast();

  const fetchCategories = async () => {
    try {
      const response = await api.get('/api/categories');
      setCategories(response.data);
    } catch (e) {
      console.error(e);
      addToast('Failed to load categories.', 'danger');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCategories();
  }, []);

  const openAddModal = () => {
    setEditingCat(null);
    setName('');
    setDescription('');
    setIsModalOpen(true);
  };

  const openEditModal = (cat) => {
    setEditingCat(cat);
    setName(cat.name);
    setDescription(cat.description || '');
    setIsModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!name.trim()) {
      addToast('Category name is required.', 'warning');
      return;
    }

    setSubmitting(true);
    try {
      if (editingCat) {
        await api.put(`/api/categories/${editingCat.id}`, { name, description });
        addToast(`Category '${name}' updated successfully.`, 'success');
      } else {
        await api.post('/api/categories', { name, description });
        addToast(`Category '${name}' created successfully.`, 'success');
      }
      setIsModalOpen(false);
      fetchCategories();
    } catch (err) {
      console.error(err);
      addToast(err.response?.data?.detail || 'Error saving category.', 'danger');
    } finally {
      setSubmitting(false);
    }
  };

  const openConfirmDelete = (cat) => {
    setCatToDelete(cat);
    setIsConfirmOpen(true);
  };

  const handleDelete = async () => {
    if (!catToDelete) return;
    setSubmitting(true);
    try {
      await api.delete(`/api/categories/${catToDelete.id}`);
      addToast('Category deleted successfully.', 'success');
      setIsConfirmOpen(false);
      setCatToDelete(null);
      fetchCategories();
    } catch (err) {
      console.error(err);
      addToast(err.response?.data?.detail || 'Failed to delete category.', 'danger');
    } finally {
      setSubmitting(false);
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
        <p style={{ color: 'var(--text-secondary)' }}>Organize products into distinct groupings.</p>
        <button onClick={openAddModal} className="btn btn-primary">
          <Plus size={16} />
          <span>Add Category</span>
        </button>
      </div>

      {/* Categories Table View */}
      <div className="dashboard-panel">
        <div className="table-responsive">
          <table className="custom-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Name</th>
                <th>Description</th>
                <th>Created Date</th>
                {user?.role === 'admin' || <th style={{ textAlign: 'right' }}>Actions</th>}
                {user?.role === 'admin' && <th style={{ textAlign: 'right' }}>Actions</th>}
              </tr>
            </thead>
            <tbody>
              {categories.length > 0 ? (
                categories.map((cat) => (
                  <tr key={cat.id}>
                    <td>#{cat.id}</td>
                    <td style={{ fontWeight: 600 }}>{cat.name}</td>
                    <td style={{ color: 'var(--text-secondary)' }}>{cat.description || 'No description provided'}</td>
                    <td>{new Date(cat.created_at).toLocaleDateString()}</td>
                    <td style={{ textAlign: 'right' }}>
                      <div style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end' }}>
                        <button 
                          onClick={() => openEditModal(cat)} 
                          className="btn btn-secondary btn-sm" 
                          title="Edit category"
                        >
                          <Edit2 size={14} />
                        </button>
                        {user?.role === 'admin' && (
                          <button 
                            onClick={() => openConfirmDelete(cat)} 
                            className="btn btn-danger btn-sm" 
                            title="Delete category"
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
                  <td colSpan="5" style={{ textAlign: 'center', color: 'var(--text-muted)' }}>
                    No categories found. Click 'Add Category' to get started!
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add/Edit Modal Form */}
      {isModalOpen && (
        <div className="modal-overlay">
          <div className="modal-content">
            <div className="modal-header">
              <span className="modal-title">{editingCat ? 'Edit Category' : 'Create Category'}</span>
              <button className="modal-close" onClick={() => setIsModalOpen(false)}><X size={20} /></button>
            </div>
            <form onSubmit={handleSave}>
              <div className="modal-body">
                <div className="form-group">
                  <label className="form-label" htmlFor="cat-name">Category Name</label>
                  <input
                    id="cat-name"
                    type="text"
                    className="form-control"
                    placeholder="e.g. Electronics, Office Supplies"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                  />
                </div>
                <div className="form-group">
                  <label className="form-label" htmlFor="cat-desc">Description</label>
                  <textarea
                    id="cat-desc"
                    className="form-control"
                    placeholder="Write a brief description..."
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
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

      {/* Delete Confirmation Overlay Dialog */}
      {isConfirmOpen && (
        <div className="modal-overlay">
          <div className="modal-content" style={{ maxWidth: '400px' }}>
            <div className="modal-header">
              <span className="modal-title" style={{ color: 'var(--danger)' }}>Delete Category</span>
              <button className="modal-close" onClick={() => setIsConfirmOpen(false)}><X size={20} /></button>
            </div>
            <div className="modal-body">
              <p style={{ fontSize: '14px', lineHeight: '1.5' }}>
                Are you sure you want to delete the category <strong>{catToDelete?.name}</strong>?
                <br /><br />
                <span style={{ color: 'var(--text-secondary)', fontSize: '13px' }}>
                  Note: Products linked to this category will not be deleted, but their category association will be cleared.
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

export default Categories;
