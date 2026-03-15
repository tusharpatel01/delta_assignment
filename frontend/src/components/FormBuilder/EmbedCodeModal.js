import React, { useState } from 'react';

const EmbedCodeModal = ({ formId, onClose }) => {
  const [copied, setCopied] = useState(false);

  const baseUrl = window.location.origin;
  const embedCode = `<!-- FormFlow Widget -->
<script>
  (function() {
    var script = document.createElement('script');
    script.src = '${baseUrl}/widget/widget.js';
    script.setAttribute('data-form-id', '${formId}');
    script.setAttribute('data-api-url', '${baseUrl}');
    document.head.appendChild(script);
  })();
</script>`;

  const handleCopy = () => {
    navigator.clipboard.writeText(embedCode).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  };

  return (
    <div className="modal-overlay">
      <div className="modal" style={{maxWidth: 600}}>
        <div className="modal-header">
          <h3>Embed This Form</h3>
          <button className="modal-close" onClick={onClose}>✕</button>
        </div>
        <div className="modal-body">
          <p style={{fontSize:13, color:'var(--text-muted)', marginBottom:16}}>
            Copy and paste this code snippet into any webpage's HTML to embed the feedback widget.
          </p>
          <pre className="code-block">{embedCode}</pre>
          <div style={{marginTop:12, padding:'12px', background:'#fefce8', borderRadius:'var(--radius)', border:'1px solid #fef08a'}}>
            <p style={{fontSize:12, color:'#854d0e'}}>
              <strong>📌 Setup:</strong> Make sure your backend is running and the widget script is built.
              The widget loads the form config from your API and renders it on the target page.
            </p>
          </div>
        </div>
        <div className="modal-footer">
          <button className="btn btn-secondary" onClick={onClose}>Close</button>
          <button className={`btn ${copied ? 'btn-secondary' : 'btn-primary'}`} onClick={handleCopy}>
            {copied ? '✅ Copied!' : '📋 Copy Code'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default EmbedCodeModal;
