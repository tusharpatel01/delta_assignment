import React, { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { getForm, createForm, updateForm } from '../utils/api';
import FieldEditor from '../components/FormBuilder/FieldEditor';
import AppearanceEditor from '../components/FormBuilder/AppearanceEditor';
import FormPreview from '../components/FormBuilder/FormPreview';
import EmbedCodeModal from '../components/FormBuilder/EmbedCodeModal';
import './FormBuilderPage.css';

const DEFAULT_APPEARANCE = {
  primaryColor: '#6366f1',
  backgroundColor: '#ffffff',
  textColor: '#1f2937',
  fontFamily: 'Inter, sans-serif',
  borderRadius: '8px',
  position: 'bottom-right',
  submitButtonLabel: 'Submit',
  formTitle: 'Feedback',
  thankYouMessage: 'Thank you for your feedback!'
};

const FIELD_TYPES = [
  { type: 'text', label: 'Text Input', icon: '✏️' },
  { type: 'email', label: 'Email', icon: '📧' },
  { type: 'textarea', label: 'Long Text', icon: '📝' },
  { type: 'dropdown', label: 'Dropdown', icon: '▼' },
  { type: 'checkbox', label: 'Checkbox', icon: '☑️' },
  { type: 'rating', label: 'Star Rating', icon: '⭐' },
  { type: 'nps', label: 'NPS Score', icon: '📊' },
  { type: 'feedback', label: 'Open Feedback', icon: '💬' },
];

const FormBuilderPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEdit = Boolean(id);

  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [fields, setFields] = useState([]);
  const [appearance, setAppearance] = useState(DEFAULT_APPEARANCE);
  const [activeTab, setActiveTab] = useState('fields');
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(isEdit);
  const [error, setError] = useState('');
  const [showEmbed, setShowEmbed] = useState(false);
  const [savedId, setSavedId] = useState(id || null);

  useEffect(() => {
    if (isEdit) {
      getForm(id)
        .then(res => {
          const form = res.data;
          setName(form.name);
          setDescription(form.description || '');
          setFields(form.fields || []);
          setAppearance({ ...DEFAULT_APPEARANCE, ...form.appearance });
          setSavedId(form._id);
        })
        .catch(() => navigate('/dashboard'))
        .finally(() => setLoading(false));
    }
  }, [id, isEdit, navigate]);

  const generateFieldId = () => `field_${Date.now()}_${Math.random().toString(36).substr(2,5)}`;

  const addField = (type) => {
    const newField = {
      id: generateFieldId(),
      type,
      label: FIELD_TYPES.find(f => f.type === type)?.label || 'Field',
      placeholder: '',
      required: false,
      options: type === 'dropdown' || type === 'checkbox' ? ['Option 1', 'Option 2'] : []
    };
    setFields(prev => [...prev, newField]);
  };

  const updateField = useCallback((fieldId, updates) => {
    setFields(prev => prev.map(f => f.id === fieldId ? { ...f, ...updates } : f));
  }, []);

  const removeField = useCallback((fieldId) => {
    setFields(prev => prev.filter(f => f.id !== fieldId));
  }, []);

  const moveField = useCallback((fieldId, direction) => {
    setFields(prev => {
      const idx = prev.findIndex(f => f.id === fieldId);
      if (idx === -1) return prev;
      const newFields = [...prev];
      const swapIdx = direction === 'up' ? idx - 1 : idx + 1;
      if (swapIdx < 0 || swapIdx >= newFields.length) return prev;
      [newFields[idx], newFields[swapIdx]] = [newFields[swapIdx], newFields[idx]];
      return newFields;
    });
  }, []);

  const handleSave = async () => {
    if (!name.trim()) return setError('Form name is required');
    setError('');
    setSaving(true);
    try {
      const payload = { name, description, fields, appearance };
      let res;
      if (isEdit) {
        res = await updateForm(id, payload);
      } else {
        res = await createForm(payload);
        setSavedId(res.data._id);
        navigate(`/forms/${res.data._id}/edit`, { replace: true });
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Save failed');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <div className="page-loading"><div className="spinner" /><span>Loading...</span></div>;

  return (
    <div className="builder-page">
      {/* Header */}
      <div className="builder-header">
        <div className="builder-header-left">
          <button className="btn btn-secondary btn-sm" onClick={() => navigate('/dashboard')}>← Back</button>
          <div className="builder-title-area">
            <input
              className="builder-name-input"
              value={name}
              onChange={e => setName(e.target.value)}
              placeholder="Untitled Form"
            />
            <input
              className="builder-desc-input"
              value={description}
              onChange={e => setDescription(e.target.value)}
              placeholder="Form description (optional)"
            />
          </div>
        </div>
        <div className="builder-header-right">
          {savedId && (
            <button className="btn btn-secondary" onClick={() => setShowEmbed(true)}>
              &lt;/&gt; Embed
            </button>
          )}
          <button className="btn btn-primary" onClick={handleSave} disabled={saving}>
            {saving ? <><span className="spinner" style={{width:14,height:14}} /> Saving...</> : '💾 Save Form'}
          </button>
        </div>
      </div>

      {error && <div className="alert alert-error" style={{margin:'0 0 16px'}}>{error}</div>}

      <div className="builder-body">
        {/* Left Panel */}
        <div className="builder-left">
          <div className="builder-tabs">
            <button className={`tab-btn ${activeTab === 'fields' ? 'active' : ''}`} onClick={() => setActiveTab('fields')}>Fields</button>
            <button className={`tab-btn ${activeTab === 'appearance' ? 'active' : ''}`} onClick={() => setActiveTab('appearance')}>Appearance</button>
          </div>

          <div className="builder-panel">
            {activeTab === 'fields' && (
              <div className="fields-panel">
                {/* Add field buttons */}
                <div className="add-fields-section">
                  <p className="section-label">Add Fields</p>
                  <div className="field-type-grid">
                    {FIELD_TYPES.map(ft => (
                      <button key={ft.type} className="field-type-btn" onClick={() => addField(ft.type)}>
                        <span>{ft.icon}</span>
                        <span>{ft.label}</span>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Fields list */}
                <div className="fields-list-section">
                  <p className="section-label">Form Fields ({fields.length})</p>
                  {fields.length === 0 ? (
                    <div style={{textAlign:'center', padding:'24px 16px', color:'var(--text-muted)', fontSize:13}}>
                      Click a field type above to add it
                    </div>
                  ) : (
                    fields.map((field, idx) => (
                      <FieldEditor
                        key={field.id}
                        field={field}
                        index={idx}
                        total={fields.length}
                        onUpdate={updateField}
                        onRemove={removeField}
                        onMove={moveField}
                      />
                    ))
                  )}
                </div>
              </div>
            )}

            {activeTab === 'appearance' && (
              <AppearanceEditor appearance={appearance} onChange={setAppearance} />
            )}
          </div>
        </div>

        {/* Right Panel - Preview */}
        <div className="builder-right">
          <p className="section-label" style={{marginBottom:12}}>Live Preview</p>
          <FormPreview fields={fields} appearance={appearance} />
        </div>
      </div>

      {showEmbed && savedId && (
        <EmbedCodeModal formId={savedId} onClose={() => setShowEmbed(false)} />
      )}
    </div>
  );
};

export default FormBuilderPage;
