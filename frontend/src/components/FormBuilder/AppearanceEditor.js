import React from 'react';
import './AppearanceEditor.css';

const FONTS = [
  'Inter, sans-serif',
  'Plus Jakarta Sans, sans-serif',
  'Roboto, sans-serif',
  'Poppins, sans-serif',
  'DM Sans, sans-serif',
  'Georgia, serif',
  'Merriweather, serif',
];

const POSITIONS = [
  { value: 'bottom-right', label: 'Bottom Right' },
  { value: 'bottom-left', label: 'Bottom Left' },
  { value: 'center', label: 'Center Popup' },
  { value: 'inline', label: 'Inline Embed' },
];

const AppearanceEditor = ({ appearance, onChange }) => {
  const update = (key, val) => onChange(prev => ({ ...prev, [key]: val }));

  return (
    <div className="appearance-editor">
      <div className="form-group">
        <label className="form-label">Form Title</label>
        <input
          className="form-control"
          value={appearance.formTitle}
          onChange={e => update('formTitle', e.target.value)}
          placeholder="Feedback"
        />
      </div>

      <div className="form-group">
        <label className="form-label">Submit Button Label</label>
        <input
          className="form-control"
          value={appearance.submitButtonLabel}
          onChange={e => update('submitButtonLabel', e.target.value)}
          placeholder="Submit"
        />
      </div>

      <div className="form-group">
        <label className="form-label">Thank You Message</label>
        <input
          className="form-control"
          value={appearance.thankYouMessage}
          onChange={e => update('thankYouMessage', e.target.value)}
          placeholder="Thank you for your feedback!"
        />
      </div>

      <div className="color-row">
        <div className="form-group">
          <label className="form-label">Primary Color</label>
          <div className="color-input-wrap">
            <input type="color" className="color-swatch" value={appearance.primaryColor} onChange={e => update('primaryColor', e.target.value)} />
            <input className="form-control" value={appearance.primaryColor} onChange={e => update('primaryColor', e.target.value)} />
          </div>
        </div>
        <div className="form-group">
          <label className="form-label">Background</label>
          <div className="color-input-wrap">
            <input type="color" className="color-swatch" value={appearance.backgroundColor} onChange={e => update('backgroundColor', e.target.value)} />
            <input className="form-control" value={appearance.backgroundColor} onChange={e => update('backgroundColor', e.target.value)} />
          </div>
        </div>
      </div>

      <div className="form-group">
        <label className="form-label">Text Color</label>
        <div className="color-input-wrap">
          <input type="color" className="color-swatch" value={appearance.textColor} onChange={e => update('textColor', e.target.value)} />
          <input className="form-control" value={appearance.textColor} onChange={e => update('textColor', e.target.value)} />
        </div>
      </div>

      <div className="form-group">
        <label className="form-label">Font Family</label>
        <select className="form-control" value={appearance.fontFamily} onChange={e => update('fontFamily', e.target.value)}>
          {FONTS.map(f => <option key={f} value={f}>{f.split(',')[0]}</option>)}
        </select>
      </div>

      <div className="form-group">
        <label className="form-label">Border Radius</label>
        <select className="form-control" value={appearance.borderRadius} onChange={e => update('borderRadius', e.target.value)}>
          <option value="0px">Square (0px)</option>
          <option value="4px">Slight (4px)</option>
          <option value="8px">Rounded (8px)</option>
          <option value="12px">More Rounded (12px)</option>
          <option value="20px">Pill (20px)</option>
        </select>
      </div>

      <div className="form-group">
        <label className="form-label">Widget Position</label>
        <div className="position-grid">
          {POSITIONS.map(p => (
            <button
              key={p.value}
              className={`position-btn ${appearance.position === p.value ? 'active' : ''}`}
              onClick={() => update('position', p.value)}
            >
              {p.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};

export default AppearanceEditor;
