import React, { useState } from 'react';
import './FieldEditor.css';

const FieldEditor = ({ field, index, total, onUpdate, onRemove, onMove }) => {
  const [expanded, setExpanded] = useState(false);

  const handleOptionChange = (idx, val) => {
    const newOptions = [...(field.options || [])];
    newOptions[idx] = val;
    onUpdate(field.id, { options: newOptions });
  };

  const addOption = () => {
    onUpdate(field.id, { options: [...(field.options || []), `Option ${(field.options?.length || 0) + 1}`] });
  };

  const removeOption = (idx) => {
    onUpdate(field.id, { options: field.options.filter((_, i) => i !== idx) });
  };

  return (
    <div className={`field-editor ${expanded ? 'expanded' : ''}`}>
      <div className="field-editor-header" onClick={() => setExpanded(!expanded)}>
        <div className="field-editor-left">
          <span className="field-drag-handle">⠿</span>
          <div>
            <div className="field-editor-label">{field.label || 'Untitled'}</div>
            <div className="field-editor-type">{field.type}</div>
          </div>
        </div>
        <div className="field-editor-actions" onClick={e => e.stopPropagation()}>
          <button className="icon-btn" onClick={() => onMove(field.id, 'up')} disabled={index === 0} title="Move up">↑</button>
          <button className="icon-btn" onClick={() => onMove(field.id, 'down')} disabled={index === total - 1} title="Move down">↓</button>
          <button className="icon-btn danger" onClick={() => onRemove(field.id)} title="Remove">✕</button>
          <span className="expand-icon">{expanded ? '▲' : '▼'}</span>
        </div>
      </div>

      {expanded && (
        <div className="field-editor-body">
          <div className="form-group">
            <label className="form-label">Label</label>
            <input
              className="form-control"
              value={field.label}
              onChange={e => onUpdate(field.id, { label: e.target.value })}
              placeholder="Field label"
            />
          </div>

          {(field.type === 'text' || field.type === 'email' || field.type === 'textarea' || field.type === 'feedback') && (
            <div className="form-group">
              <label className="form-label">Placeholder</label>
              <input
                className="form-control"
                value={field.placeholder}
                onChange={e => onUpdate(field.id, { placeholder: e.target.value })}
                placeholder="Placeholder text"
              />
            </div>
          )}

          {(field.type === 'dropdown' || field.type === 'checkbox') && (
            <div className="form-group">
              <label className="form-label">Options</label>
              {(field.options || []).map((opt, idx) => (
                <div key={idx} className="option-row">
                  <input
                    className="form-control"
                    value={opt}
                    onChange={e => handleOptionChange(idx, e.target.value)}
                    placeholder={`Option ${idx + 1}`}
                  />
                  <button className="icon-btn danger" onClick={() => removeOption(idx)}>✕</button>
                </div>
              ))}
              <button className="btn btn-secondary btn-sm" style={{marginTop:6}} onClick={addOption}>
                + Add Option
              </button>
            </div>
          )}

          <div className="field-toggle">
            <label className="toggle-label">
              <input
                type="checkbox"
                checked={field.required}
                onChange={e => onUpdate(field.id, { required: e.target.checked })}
              />
              <span>Required field</span>
            </label>
          </div>
        </div>
      )}
    </div>
  );
};

export default FieldEditor;
