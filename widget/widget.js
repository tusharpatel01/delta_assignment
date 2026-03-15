/**
 * FormFlow Embeddable Widget
 * Inject via: <script src="widget.js" data-form-id="FORM_ID" data-api-url="API_URL"></script>
 */
(function () {
  'use strict';

  // Find the script tag that loaded this widget
  var currentScript = document.currentScript || (function () {
    var scripts = document.getElementsByTagName('script');
    return scripts[scripts.length - 1];
  })();

  var formId = currentScript.getAttribute('data-form-id');
  var apiUrl = currentScript.getAttribute('data-api-url') || 'http://localhost:5000';

  if (!formId) {
    console.error('[FormFlow] Missing data-form-id attribute');
    return;
  }

  // ---- Styles (injected into Shadow DOM for isolation) ----
  var WIDGET_STYLES = `
    * { box-sizing: border-box; margin: 0; padding: 0; }
    @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap');

    .ff-trigger {
      position: fixed;
      width: 52px;
      height: 52px;
      border-radius: 50%;
      border: none;
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 22px;
      box-shadow: 0 4px 20px rgba(0,0,0,0.25);
      z-index: 999999;
      transition: transform 0.2s, box-shadow 0.2s;
    }
    .ff-trigger:hover { transform: scale(1.1); box-shadow: 0 6px 24px rgba(0,0,0,0.3); }

    .ff-widget {
      position: fixed;
      width: 360px;
      max-height: 85vh;
      border-radius: 16px;
      overflow: hidden;
      box-shadow: 0 16px 48px rgba(0,0,0,0.2), 0 0 0 1px rgba(0,0,0,0.05);
      z-index: 999998;
      display: flex;
      flex-direction: column;
      transition: opacity 0.25s, transform 0.25s;
    }
    .ff-widget.hidden { opacity: 0; pointer-events: none; transform: translateY(12px) scale(0.97); }
    .ff-widget.visible { opacity: 1; pointer-events: all; transform: none; }

    .ff-header {
      padding: 16px 20px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      flex-shrink: 0;
    }
    .ff-header-title { font-size: 15px; font-weight: 700; color: white; }
    .ff-close {
      background: rgba(255,255,255,0.2);
      border: none;
      color: white;
      width: 28px; height: 28px;
      border-radius: 50%;
      cursor: pointer;
      font-size: 14px;
      display: flex; align-items: center; justify-content: center;
      transition: background 0.15s;
    }
    .ff-close:hover { background: rgba(255,255,255,0.35); }

    .ff-body {
      flex: 1;
      overflow-y: auto;
      padding: 16px 20px;
    }
    .ff-body::-webkit-scrollbar { width: 4px; }
    .ff-body::-webkit-scrollbar-thumb { background: #d1d5db; border-radius: 2px; }

    .ff-field { margin-bottom: 14px; }
    .ff-label {
      display: block;
      font-size: 12px;
      font-weight: 600;
      margin-bottom: 5px;
      color: inherit;
    }
    .ff-required { color: #ef4444; margin-left: 2px; }
    .ff-input {
      width: 100%;
      padding: 9px 12px;
      border: 1.5px solid #e5e7eb;
      font-size: 13px;
      outline: none;
      font-family: inherit;
      transition: border-color 0.15s;
    }
    .ff-input:focus { border-color: var(--ff-primary, #6366f1); }
    textarea.ff-input { resize: vertical; min-height: 75px; }
    select.ff-input { cursor: pointer; background: white; }

    .ff-checkbox-group { display: flex; flex-direction: column; gap: 6px; }
    .ff-checkbox-item { display: flex; align-items: center; gap: 8px; cursor: pointer; font-size: 13px; }

    .ff-stars { display: flex; gap: 5px; }
    .ff-star {
      font-size: 28px;
      cursor: pointer;
      line-height: 1;
      transition: transform 0.1s;
      color: #d1d5db;
    }
    .ff-star.lit { color: #f59e0b; }
    .ff-star:hover { transform: scale(1.15); }

    .ff-nps { }
    .ff-nps-btns { display: flex; gap: 4px; flex-wrap: wrap; margin-bottom: 4px; }
    .ff-nps-btn {
      width: 30px; height: 30px;
      border: 1.5px solid #e5e7eb;
      background: white;
      border-radius: 6px;
      font-size: 12px;
      font-weight: 600;
      cursor: pointer;
      font-family: inherit;
      transition: all 0.1s;
      color: #374151;
    }
    .ff-nps-btn.selected { color: white; border-color: transparent; }
    .ff-nps-labels { display: flex; justify-content: space-between; font-size: 10px; color: #9ca3af; }

    .ff-submit {
      width: 100%;
      padding: 11px;
      border: none;
      font-size: 13px;
      font-weight: 700;
      cursor: pointer;
      color: white;
      margin-top: 4px;
      font-family: inherit;
      transition: opacity 0.15s, transform 0.1s;
    }
    .ff-submit:hover:not(:disabled) { opacity: 0.9; transform: translateY(-1px); }
    .ff-submit:disabled { opacity: 0.6; cursor: not-allowed; }

    .ff-thankyou {
      text-align: center;
      padding: 32px 20px;
    }
    .ff-thankyou-icon { font-size: 44px; margin-bottom: 12px; }
    .ff-thankyou-msg { font-size: 16px; font-weight: 700; margin-bottom: 6px; }
    .ff-thankyou-sub { font-size: 13px; color: #6b7280; }

    .ff-error { font-size: 11px; color: #ef4444; margin-top: 3px; }
    .ff-submit-error {
      font-size: 12px; color: #b91c1c;
      background: #fef2f2; border: 1px solid #fecaca;
      border-radius: 6px; padding: 8px 10px; margin-bottom: 8px;
    }

    .ff-inline { position: static !important; width: 100%; max-height: none; }
    .ff-inline.hidden { display: none; }
    .ff-inline.visible { display: flex; }
  `;

  // ---- Fetch form config ----
  fetch(apiUrl + '/api/public/forms/' + formId)
    .then(function (r) {
      if (!r.ok) throw new Error('Form not found');
      return r.json();
    })
    .then(function (form) {
      initWidget(form);
    })
    .catch(function (err) {
      console.error('[FormFlow] Failed to load form:', err.message);
    });

  function initWidget(form) {
    var appearance = form.appearance || {};
    var primaryColor = appearance.primaryColor || '#6366f1';
    var bgColor = appearance.backgroundColor || '#ffffff';
    var textColor = appearance.textColor || '#1f2937';
    var fontFamily = appearance.fontFamily || 'Inter, sans-serif';
    var borderRadius = appearance.borderRadius || '8px';
    var position = appearance.position || 'bottom-right';
    var isInline = position === 'inline';

    // ---- Build host element ----
    var host = document.createElement('div');
    host.id = 'formflow-widget-' + formId;

    if (isInline) {
      // Find placeholder if exists
      var placeholder = document.querySelector('[data-formflow-id="' + formId + '"]');
      if (placeholder) {
        placeholder.appendChild(host);
      } else {
        document.body.appendChild(host);
      }
    } else {
      document.body.appendChild(host);
    }

    // Attach Shadow DOM for style isolation
    var shadow = host.attachShadow({ mode: 'open' });

    // Inject styles
    var styleEl = document.createElement('style');
    styleEl.textContent = WIDGET_STYLES;
    shadow.appendChild(styleEl);

    // State
    var responses = {};
    var errors = {};
    var submitted = false;

    // ---- Build widget markup ----
    var widget = document.createElement('div');
    widget.className = 'ff-widget hidden';
    widget.style.cssText = [
      '--ff-primary:' + primaryColor,
      'background:' + bgColor,
      'color:' + textColor,
      'font-family:' + fontFamily,
    ].join(';');

    if (!isInline) {
      // Position widget
      var posStyles = {
        'bottom-right': 'bottom:76px;right:20px;',
        'bottom-left': 'bottom:76px;left:20px;',
        'center': 'top:50%;left:50%;transform:translate(-50%,-50%);'
      };
      widget.style.cssText += ';' + (posStyles[position] || posStyles['bottom-right']);
    } else {
      widget.classList.add('ff-inline');
    }

    // Header
    var header = document.createElement('div');
    header.className = 'ff-header';
    header.style.background = primaryColor;
    header.innerHTML = '<span class="ff-header-title">' + esc(appearance.formTitle || 'Feedback') + '</span>';

    if (!isInline) {
      var closeBtn = document.createElement('button');
      closeBtn.className = 'ff-close';
      closeBtn.innerHTML = '✕';
      closeBtn.addEventListener('click', function () { toggle(false); });
      header.appendChild(closeBtn);
    }

    widget.appendChild(header);

    // Body
    var body = document.createElement('div');
    body.className = 'ff-body';
    body.style.background = bgColor;

    renderForm(body, form, responses, errors, primaryColor, borderRadius, textColor);
    widget.appendChild(body);
    shadow.appendChild(widget);

    // Trigger button (floating)
    var triggerBtn;
    if (!isInline) {
      triggerBtn = document.createElement('button');
      triggerBtn.className = 'ff-trigger';
      triggerBtn.style.background = primaryColor;
      triggerBtn.style.cssText += ';' + (position === 'bottom-left' ? 'bottom:20px;left:20px;' : 'bottom:20px;right:20px;');
      triggerBtn.innerHTML = '💬';
      triggerBtn.title = appearance.formTitle || 'Feedback';
      triggerBtn.addEventListener('click', function () { toggle(true); });
      shadow.appendChild(triggerBtn);
    } else {
      // Show inline immediately
      widget.classList.remove('hidden');
      widget.classList.add('visible');
    }

    var isOpen = false;
    function toggle(open) {
      isOpen = open;
      if (open) {
        widget.classList.remove('hidden');
        widget.classList.add('visible');
        triggerBtn.innerHTML = '✕';
      } else {
        widget.classList.remove('visible');
        widget.classList.add('hidden');
        triggerBtn.innerHTML = '💬';
      }
    }

    // Handle form submit
    shadow.addEventListener('click', function (e) {
      if (e.target.classList.contains('ff-submit')) {
        handleSubmit(form, responses, body, appearance, primaryColor, borderRadius, textColor);
      }
    });
  }

  function renderForm(body, form, responses, errors, primaryColor, borderRadius, textColor) {
    body.innerHTML = '';

    var fields = form.fields || [];
    var submitErrDiv = document.createElement('div');
    submitErrDiv.id = 'ff-submit-err';
    body.appendChild(submitErrDiv);

    fields.forEach(function (field) {
      var group = document.createElement('div');
      group.className = 'ff-field';

      var label = document.createElement('label');
      label.className = 'ff-label';
      label.textContent = field.label;
      if (field.required) {
        var req = document.createElement('span');
        req.className = 'ff-required';
        req.textContent = '*';
        label.appendChild(req);
      }
      group.appendChild(label);

      var input = buildFieldInput(field, responses, primaryColor, borderRadius, textColor);
      group.appendChild(input);

      if (errors[field.id]) {
        var errDiv = document.createElement('div');
        errDiv.className = 'ff-error';
        errDiv.textContent = errors[field.id];
        group.appendChild(errDiv);
      }

      body.appendChild(group);
    });

    // Submit button
    var submitBtn = document.createElement('button');
    submitBtn.className = 'ff-submit';
    submitBtn.style.background = primaryColor;
    submitBtn.style.borderRadius = borderRadius;
    submitBtn.textContent = form.appearance?.submitButtonLabel || 'Submit';
    body.appendChild(submitBtn);
  }

  function buildFieldInput(field, responses, primaryColor, borderRadius, textColor) {
    var wrap = document.createElement('div');

    switch (field.type) {
      case 'text':
      case 'email': {
        var inp = document.createElement('input');
        inp.type = field.type;
        inp.className = 'ff-input';
        inp.style.borderRadius = borderRadius;
        inp.placeholder = field.placeholder || '';
        inp.value = responses[field.id] || '';
        inp.addEventListener('input', function () { responses[field.id] = inp.value; });
        wrap.appendChild(inp);
        break;
      }
      case 'textarea':
      case 'feedback': {
        var ta = document.createElement('textarea');
        ta.className = 'ff-input';
        ta.style.borderRadius = borderRadius;
        ta.placeholder = field.placeholder || '';
        ta.value = responses[field.id] || '';
        ta.addEventListener('input', function () { responses[field.id] = ta.value; });
        wrap.appendChild(ta);
        break;
      }
      case 'dropdown': {
        var sel = document.createElement('select');
        sel.className = 'ff-input';
        sel.style.borderRadius = borderRadius;
        var defOpt = document.createElement('option');
        defOpt.value = '';
        defOpt.textContent = 'Select an option';
        sel.appendChild(defOpt);
        (field.options || []).forEach(function (opt) {
          var o = document.createElement('option');
          o.value = opt;
          o.textContent = opt;
          if (responses[field.id] === opt) o.selected = true;
          sel.appendChild(o);
        });
        sel.addEventListener('change', function () { responses[field.id] = sel.value; });
        wrap.appendChild(sel);
        break;
      }
      case 'checkbox': {
        var cbGroup = document.createElement('div');
        cbGroup.className = 'ff-checkbox-group';
        if (!responses[field.id]) responses[field.id] = [];
        (field.options || []).forEach(function (opt) {
          var lbl = document.createElement('label');
          lbl.className = 'ff-checkbox-item';
          var cb = document.createElement('input');
          cb.type = 'checkbox';
          cb.value = opt;
          cb.checked = (responses[field.id] || []).includes(opt);
          cb.style.accentColor = primaryColor;
          cb.addEventListener('change', function () {
            var arr = responses[field.id] || [];
            if (cb.checked) arr = arr.concat([opt]);
            else arr = arr.filter(function (v) { return v !== opt; });
            responses[field.id] = arr;
          });
          lbl.appendChild(cb);
          lbl.appendChild(document.createTextNode(opt));
          cbGroup.appendChild(lbl);
        });
        wrap.appendChild(cbGroup);
        break;
      }
      case 'rating': {
        var starsDiv = document.createElement('div');
        starsDiv.className = 'ff-stars';
        var currentRating = responses[field.id] || 0;
        for (var i = 1; i <= 5; i++) {
          (function (n) {
            var star = document.createElement('span');
            star.className = 'ff-star' + (n <= currentRating ? ' lit' : '');
            star.textContent = '★';
            star.addEventListener('mouseenter', function () {
              starsDiv.querySelectorAll('.ff-star').forEach(function (s, idx) {
                s.classList.toggle('lit', idx < n);
              });
            });
            star.addEventListener('mouseleave', function () {
              starsDiv.querySelectorAll('.ff-star').forEach(function (s, idx) {
                s.classList.toggle('lit', idx < (responses[field.id] || 0));
              });
            });
            star.addEventListener('click', function () {
              responses[field.id] = n;
              starsDiv.querySelectorAll('.ff-star').forEach(function (s, idx) {
                s.classList.toggle('lit', idx < n);
              });
            });
            starsDiv.appendChild(star);
          })(i);
        }
        wrap.appendChild(starsDiv);
        break;
      }
      case 'nps': {
        var npsDiv = document.createElement('div');
        npsDiv.className = 'ff-nps';
        var btnsDiv = document.createElement('div');
        btnsDiv.className = 'ff-nps-btns';
        for (var j = 0; j <= 10; j++) {
          (function (score) {
            var btn = document.createElement('button');
            btn.className = 'ff-nps-btn' + (responses[field.id] === score ? ' selected' : '');
            if (responses[field.id] === score) btn.style.background = primaryColor;
            btn.textContent = score;
            btn.type = 'button';
            btn.addEventListener('click', function () {
              responses[field.id] = score;
              btnsDiv.querySelectorAll('.ff-nps-btn').forEach(function (b) {
                b.classList.remove('selected');
                b.style.background = '';
                b.style.color = '';
              });
              btn.classList.add('selected');
              btn.style.background = primaryColor;
              btn.style.color = 'white';
            });
            btnsDiv.appendChild(btn);
          })(j);
        }
        var labels = document.createElement('div');
        labels.className = 'ff-nps-labels';
        labels.innerHTML = '<span>Not likely</span><span>Very likely</span>';
        npsDiv.appendChild(btnsDiv);
        npsDiv.appendChild(labels);
        wrap.appendChild(npsDiv);
        break;
      }
      default: {
        var defInp = document.createElement('input');
        defInp.type = 'text';
        defInp.className = 'ff-input';
        defInp.style.borderRadius = borderRadius;
        defInp.value = responses[field.id] || '';
        defInp.addEventListener('input', function () { responses[field.id] = defInp.value; });
        wrap.appendChild(defInp);
      }
    }

    return wrap;
  }

  function handleSubmit(form, responses, body, appearance, primaryColor, borderRadius, textColor) {
    // Validate required fields
    var hasErrors = false;
    var newErrors = {};
    (form.fields || []).forEach(function (field) {
      if (field.required) {
        var val = responses[field.id];
        var empty = val == null || val === '' || (Array.isArray(val) && val.length === 0);
        if (empty) {
          newErrors[field.id] = 'This field is required';
          hasErrors = true;
        }
      }
    });

    if (hasErrors) {
      // Re-render with errors
      var errSection = body.querySelector('#ff-submit-err');
      if (errSection) {
        errSection.className = 'ff-submit-error';
        errSection.textContent = 'Please fill in all required fields.';
      }
      return;
    }

    // Disable submit button
    var submitBtn = body.querySelector('.ff-submit');
    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.textContent = 'Submitting...';
    }

    fetch(apiUrl + '/api/public/submissions/' + form._id, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        responses: responses,
        metadata: {
          pageUrl: window.location.href,
          referrer: document.referrer
        }
      })
    })
      .then(function (r) { return r.json(); })
      .then(function (data) {
        // Show thank you
        body.innerHTML = '<div class="ff-thankyou">' +
          '<div class="ff-thankyou-icon">🎉</div>' +
          '<div class="ff-thankyou-msg">' + esc(data.message || appearance.thankYouMessage || 'Thank you!') + '</div>' +
          '<div class="ff-thankyou-sub">Your response has been recorded.</div>' +
          '</div>';
      })
      .catch(function () {
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.textContent = form.appearance?.submitButtonLabel || 'Submit';
        }
        var errSection = body.querySelector('#ff-submit-err');
        if (errSection) {
          errSection.className = 'ff-submit-error';
          errSection.textContent = 'Submission failed. Please try again.';
        }
      });
  }

  function esc(str) {
    return String(str).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

})();
