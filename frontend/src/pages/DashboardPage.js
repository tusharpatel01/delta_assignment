import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { getForms, deleteForm } from '../utils/api';
import './DashboardPage.css';

const DashboardPage = () => {
  const [forms, setForms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [deleteId, setDeleteId] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    loadForms();
  }, []);

  const loadForms = async () => {
    try {
      const res = await getForms();
      setForms(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    try {
      await deleteForm(id);
      setForms(prev => prev.filter(f => f._id !== id));
      setDeleteId(null);
    } catch (err) {
      alert('Failed to delete form');
    }
  };

  const formatDate = (d) => new Date(d).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });

  if (loading) return <div className="page-loading"><div className="spinner" /><span>Loading forms...</span></div>;

  return (
    <div className="dashboard-page">
      <div className="page-header">
        <div>
          <h1 className="page-title">My Forms</h1>
          <p className="page-subtitle">Create and manage your feedback forms</p>
        </div>
        <button className="btn btn-primary btn-lg" onClick={() => navigate('/forms/new')}>
          + New Form
        </button>
      </div>

      {forms.length === 0 ? (
        <div className="card">
          <div className="empty-state">
            <div className="empty-icon">📋</div>
            <h3>No forms yet</h3>
            <p>Create your first form to start collecting feedback</p>
            <button className="btn btn-primary" style={{marginTop:16}} onClick={() => navigate('/forms/new')}>
              Create your first form
            </button>
          </div>
        </div>
      ) : (
        <div className="forms-grid">
          {forms.map(form => (
            <div key={form._id} className="form-card card">
              <div className="form-card-header">
                <div className="form-card-status">
                  <span className={`badge ${form.isActive ? 'badge-success' : 'badge-warning'}`}>
                    {form.isActive ? 'Active' : 'Inactive'}
                  </span>
                </div>
                <div className="form-card-menu">
                  <button className="icon-btn" onClick={() => setDeleteId(form._id)} title="Delete">🗑</button>
                </div>
              </div>

              <div className="form-card-body">
                <h3 className="form-card-title">{form.name}</h3>
                {form.description && <p className="form-card-desc">{form.description}</p>}
                <div className="form-card-meta">
                  <span>📝 {form.fields?.length || 0} fields</span>
                  <span>📅 {formatDate(form.createdAt)}</span>
                </div>
              </div>

              <div className="form-card-footer">
                <Link to={`/forms/${form._id}/edit`} className="btn btn-secondary btn-sm">Edit</Link>
                <Link to={`/forms/${form._id}/submissions`} className="btn btn-secondary btn-sm">Responses</Link>
                <Link to={`/forms/${form._id}/analytics`} className="btn btn-secondary btn-sm">Analytics</Link>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Delete Confirm Modal */}
      {deleteId && (
        <div className="modal-overlay">
          <div className="modal">
            <div className="modal-header">
              <h3>Delete Form</h3>
              <button className="modal-close" onClick={() => setDeleteId(null)}>✕</button>
            </div>
            <div className="modal-body">
              <p>Are you sure you want to delete this form? All submissions will also be permanently deleted.</p>
            </div>
            <div className="modal-footer">
              <button className="btn btn-secondary" onClick={() => setDeleteId(null)}>Cancel</button>
              <button className="btn btn-danger" onClick={() => handleDelete(deleteId)}>Delete</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default DashboardPage;
