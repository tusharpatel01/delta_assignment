import React, { useState } from 'react';
import './FormPreview.css';

const StarRating = ({ color }) => {
  const [hovered, setHovered] = useState(0);
  const [selected, setSelected] = useState(0);
  return (
    <div className="preview-stars">
      {[1,2,3,4,5].map(n => (
        <span
          key={n}
          className="preview-star"
          style={{ color: n <= (hovered || selected) ? color : '#d1d5db' }}
          onMouseEnter={() => setHovered(n)}
          onMouseLeave={() => setHovered(0)}
          onClick={() => setSelected(n)}
        >★</span>
      ))}
    </div>
  );
};

const NpsScore = ({ color }) => {
  const [selected, setSelected] = useState(null);
  return (
    <div>
      <div className="preview-nps">
        {Array.from({length:11},(_,i) => (
          <button
            key={i}
            className="preview-nps-btn"
            style={{
              background: selected === i ? color : 'white',
              color: selected === i ? 'white' : '#374151',
              borderColor: selected === i ? color : '#d1d5db'
            }}
            onClick={() => setSelected(i)}
          >{i}</button>
        ))}
      </div>
      <div className="preview-nps-labels">
        <span>Not likely</span>
        <span>Very likely</span>
      </div>
    </div>
  );
};

const FormPreview = ({ fields, appearance }) => {
  const {
    primaryColor = '#6366f1',
    backgroundColor = '#ffffff',
    textColor = '#1f2937',
    fontFamily = 'Inter, sans-serif',
    borderRadius = '8px',
    submitButtonLabel = 'Submit',
    formTitle = 'Feedback',
    position = 'bottom-right'
  } = appearance || {};

  const renderField = (field) => {
    const inputStyle = {
      width: '100%',
      padding: '8px 10px',
      border: '1.5px solid #e5e7eb',
      borderRadius,
      fontFamily,
      fontSize: 13,
      color: textColor,
      background: 'white',
      outline: 'none',
      boxSizing: 'border-box'
    };

    switch (field.type) {
      case 'text':
      case 'email':
        return <input style={inputStyle} placeholder={field.placeholder || `Enter ${field.label.toLowerCase()}`} readOnly />;
      case 'textarea':
      case 'feedback':
        return <textarea style={{...inputStyle, minHeight:70, resize:'none'}} placeholder={field.placeholder || 'Type here...'} readOnly />;
      case 'dropdown':
        return (
          <select style={inputStyle}>
            <option>Select an option</option>
            {(field.options || []).map((o,i) => <option key={i}>{o}</option>)}
          </select>
        );
      case 'checkbox':
        return (
          <div style={{display:'flex', flexDirection:'column', gap:6}}>
            {(field.options || []).map((o,i) => (
              <label key={i} style={{display:'flex', alignItems:'center', gap:8, fontSize:13, color:textColor, cursor:'pointer'}}>
                <input type="checkbox" readOnly style={{accentColor:primaryColor}} />
                {o}
              </label>
            ))}
          </div>
        );
      case 'rating':
        return <StarRating color={primaryColor} />;
      case 'nps':
        return <NpsScore color={primaryColor} />;
      default:
        return null;
    }
  };

  const formStyle = {
    fontFamily,
    background: backgroundColor,
    color: textColor,
    borderRadius: '12px',
    boxShadow: '0 8px 32px rgba(0,0,0,0.15)',
    overflow: 'hidden',
    maxWidth: 380,
    width: '100%',
  };

  const wrapperStyle = {
    display: 'flex',
    justifyContent: position === 'bottom-left' ? 'flex-start' : position === 'center' ? 'center' : 'flex-end',
    alignItems: position === 'center' ? 'center' : 'flex-end',
    minHeight: 400,
    background: 'repeating-conic-gradient(#e5e7eb 0% 25%, transparent 0% 50%) 0 0 / 20px 20px',
    borderRadius: 12,
    padding: 20,
  };

  return (
    <div style={wrapperStyle}>
      <div style={formStyle}>
        {/* Header */}
        <div style={{ background: primaryColor, padding: '16px 20px', color: 'white' }}>
          <div style={{ fontSize: 15, fontWeight: 700 }}>{formTitle || 'Feedback'}</div>
        </div>

        {/* Body */}
        <div style={{ padding: '16px 20px' }}>
          {fields.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '20px 0', color: '#9ca3af', fontSize: 13 }}>
              Add fields to see preview
            </div>
          ) : (
            fields.map(field => (
              <div key={field.id} style={{ marginBottom: 14 }}>
                <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: textColor, marginBottom: 5 }}>
                  {field.label}
                  {field.required && <span style={{ color: '#ef4444', marginLeft: 2 }}>*</span>}
                </label>
                {renderField(field)}
              </div>
            ))
          )}
          <button
            style={{
              width: '100%',
              padding: '10px',
              background: primaryColor,
              color: 'white',
              border: 'none',
              borderRadius,
              fontFamily,
              fontSize: 13,
              fontWeight: 600,
              cursor: 'pointer',
              marginTop: 4
            }}
          >
            {submitButtonLabel || 'Submit'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default FormPreview;
