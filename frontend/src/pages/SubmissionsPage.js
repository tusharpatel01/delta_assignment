import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { getForm, getSubmissions, deleteSubmission } from '../utils/api';
import './SubmissionsPage.css';

const SubmissionsPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [form, setForm] = useState(null);
  const [submissions, setSubmissions] = useState([]);
  const [pagination, setPagination] = useState({ total: 0, page: 1, pages: 1 });
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [expandedId, setExpandedId] = useState(null);

  useEffect(() => {
    Promise.all([getForm(id), getSubmissions(id, page)])
      .then(([formRes, subRes]) => {
        setForm(formRes.data);
        setSubmissions(subRes.data.submissions);
        setPagination(subRes.data.pagination);
      })
      .catch(() => navigate('/dashboard'))
      .finally(() => setLoading(false));
  }, [id, page, navigate]);

  const handleDelete = async (subId) => {
    if (!window.confirm('Delete this submission?')) return;
    try {
      await deleteSubmission(subId);
      setSubmissions(prev => prev.filter(s => s._id !== subId));
      setPagination(prev => ({ ...prev, total: prev.total - 1 }));
    } catch { alert('Failed to delete'); }
  };

  const formatDate = (d) => new Date(d).toLocaleString('en-US', {
    month: 'short', day: 'numeric', year: 'numeric', hour: '2-digit', minute: '2-digit'
  });

  const renderValue = (field, value) => {
    if (value == null || value === '') return <span style={{color:'var(--text-light)'}}>—</span>;
    if (field?.type === 'rating') {
      return <span>{'⭐'.repeat(Number(value))}</span>;
    }
    if (field?.type === 'checkbox' && Array.isArray(value)) {
      return value.join(', ');
    }
    return String(value);
  };

  if (loading) return <div className="page-loading"><div className="spinner" /><span>Loading...</span></div>;

  return (
    <div className="submissions-page">
      <div className="page-header">
        <div>
          <div style={{display:'flex', alignItems:'center', gap:8, marginBottom:4}}>
            <button className="btn btn-secondary btn-sm" onClick={() => navigate('/dashboard')}>← Back</button>
            <span style={{color:'var(--text-muted)', fontSize:13}}>/ {form?.name}</span>
          </div>
          <h1 className="page-title">Responses</h1>
          <p className="page-subtitle">{pagination.total} total submissions</p>
        </div>
        <div style={{display:'flex', gap:8}}>
          <Link to={`/forms/${id}/analytics`} className="btn btn-secondary">📊 Analytics</Link>
          <Link to={`/forms/${id}/edit`} className="btn btn-secondary">✏️ Edit Form</Link>
        </div>
      </div>

      {submissions.length === 0 ? (
        <div className="card">
          <div className="empty-state">
            <div className="empty-icon">📭</div>
            <h3>No responses yet</h3>
            <p>Share your form embed code to start collecting responses</p>
          </div>
        </div>
      ) : (
        <>
          <div className="card">
            <div className="table-wrapper">
              <table>
                <thead>
                  <tr>
                    <th>#</th>
                    {form?.fields?.slice(0, 4).map(f => <th key={f.id}>{f.label}</th>)}
                    <th>Submitted</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {submissions.map((sub, idx) => (
                    <React.Fragment key={sub._id}>
                      <tr
                        className={expandedId === sub._id ? 'expanded-row' : ''}
                        onClick={() => setExpandedId(expandedId === sub._id ? null : sub._id)}
                        style={{cursor:'pointer'}}
                      >
                        <td style={{color:'var(--text-muted)', fontWeight:600}}>
                          {(page - 1) * 20 + idx + 1}
                        </td>
                        {form?.fields?.slice(0, 4).map(f => (
                          <td key={f.id} style={{maxWidth:180, overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap'}}>
                            {renderValue(f, sub.responses?.[f.id])}
                          </td>
                        ))}
                        <td style={{color:'var(--text-muted)', whiteSpace:'nowrap'}}>{formatDate(sub.createdAt)}</td>
                        <td onClick={e => e.stopPropagation()}>
                          <button className="icon-btn danger" onClick={() => handleDelete(sub._id)} title="Delete">🗑</button>
                        </td>
                      </tr>
                      {expandedId === sub._id && (
                        <tr>
                          <td colSpan={form?.fields?.slice(0,4).length + 3} style={{padding:0}}>
                            <div className="submission-detail">
                              <h4>Full Response</h4>
                              <div className="response-grid">
                                {form?.fields?.map(f => (
                                  <div key={f.id} className="response-item">
                                    <div className="response-label">{f.label}</div>
                                    <div className="response-value">{renderValue(f, sub.responses?.[f.id])}</div>
                                  </div>
                                ))}
                              </div>
                              {sub.metadata?.pageUrl && (
                                <div style={{marginTop:8, fontSize:11, color:'var(--text-muted)'}}>
                                  From: {sub.metadata.pageUrl}
                                </div>
                              )}
                            </div>
                          </td>
                        </tr>
                      )}
                    </React.Fragment>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {pagination.pages > 1 && (
            <div className="pagination">
              <button className="btn btn-secondary btn-sm" disabled={page === 1} onClick={() => setPage(p => p - 1)}>← Prev</button>
              <span style={{fontSize:13, color:'var(--text-muted)'}}>Page {page} of {pagination.pages}</span>
              <button className="btn btn-secondary btn-sm" disabled={page === pagination.pages} onClick={() => setPage(p => p + 1)}>Next →</button>
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default SubmissionsPage;
