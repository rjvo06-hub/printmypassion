import { SUPABASE_URL, SUPABASE_ANON_KEY } from './config.js';

document.addEventListener('DOMContentLoaded', () => {
  const form = document.getElementById('shirt-request-form');
  const submitBtn = document.getElementById('submit-req-btn');
  const statusBox = document.getElementById('form-status');

  if (!form || !submitBtn || !statusBox) return;

  let pendingPayload = null;

  const previewBox = document.createElement('div');
  previewBox.id = 'request-preview';
  previewBox.className = 'saved-summary';
  previewBox.style.display = 'none';

  const confirmActions = document.createElement('div');
  confirmActions.id = 'confirm-actions';
  confirmActions.className = 'confirm-actions';
  confirmActions.style.display = 'none';

  const confirmBtn = document.createElement('button');
  confirmBtn.id = 'confirm-save-btn';
  confirmBtn.type = 'button';
  confirmBtn.className = 'btn-primary';
  confirmBtn.textContent = 'Anfrage bestätigen';

  const editBtn = document.createElement('button');
  editBtn.id = 'edit-request-btn';
  editBtn.type = 'button';
  editBtn.className = 'btn-secondary-outline';
  editBtn.textContent = 'Bearbeiten';

  confirmActions.appendChild(confirmBtn);
  confirmActions.appendChild(editBtn);

  submitBtn.insertAdjacentElement('afterend', previewBox);
  previewBox.insertAdjacentElement('afterend', confirmActions);

  function escapeHtml(value) {
    return String(value)
      .replaceAll('&', '&amp;')
      .replaceAll('<', '&lt;')
      .replaceAll('>', '&gt;')
      .replaceAll('"', '&quot;')
      .replaceAll("'", '&#39;');
  }

  function readFormPayload() {
    return {
      design_motif: document.getElementById('req-motif').value.trim() || null,
      shirt_size: document.getElementById('req-size').value || null,
      customer_name: document.getElementById('req-name').value.trim() || null,
      contact_info: document.getElementById('req-contact').value.trim() || null,
      shipping_address: document.getElementById('req-address').value.trim() || null,
      notes: document.getElementById('req-notes').value.trim() || null
    };
  }

  function renderPreview(data, titleText, introText) {
    const rows = [
      ['Motiv / Modell', data.design_motif || '—'],
      ['Größe', data.shirt_size || '—'],
      ['Name', data.customer_name || '—'],
      ['Kontakt', data.contact_info || '—'],
      ['Lieferadresse', data.shipping_address || '—'],
      ['Notizen', data.notes || '—']
    ];

    const itemsHtml = rows
      .map(
        ([label, val]) =>
          `<div class="summary-row"><span class="summary-key">${escapeHtml(label)}:</span> <span class="summary-val">${escapeHtml(val)}</span></div>`
      )
      .join('');

    previewBox.innerHTML = `
      <div class="summary-title">${escapeHtml(titleText)}</div>
      ${introText ? `<p class="summary-intro">${escapeHtml(introText)}</p>` : ''}
      ${itemsHtml}
    `;
    previewBox.style.display = 'block';
  }

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    statusBox.style.display = 'none';
    statusBox.classList.remove('error');

    pendingPayload = readFormPayload();
    renderPreview(
      pendingPayload,
      'Angaben prüfen',
      'Bitte prüfe deine Daten und klicke auf „Anfrage bestätigen“, um sie zu speichern.'
    );

    confirmActions.style.display = 'flex';
    previewBox.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  });

  editBtn.addEventListener('click', () => {
    confirmActions.style.display = 'none';
    statusBox.style.display = 'none';
    document.getElementById('req-motif')?.focus();
  });

  confirmBtn.addEventListener('click', async () => {
    if (!pendingPayload) return;

    confirmBtn.disabled = true;
    editBtn.disabled = true;
    submitBtn.disabled = true;
    confirmBtn.textContent = 'Wird gespeichert...';
    statusBox.style.display = 'none';
    statusBox.classList.remove('error');

    try {
      const response = await fetch(`${SUPABASE_URL}/rest/v1/shirt_requests`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'apikey': SUPABASE_ANON_KEY,
          'Authorization': `Bearer ${SUPABASE_ANON_KEY}`,
          'Prefer': 'return=minimal'
        },
        body: JSON.stringify(pendingPayload)
      });

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }

      statusBox.textContent = '✓ Gespeichert! Deine Anfrage wurde bestätigt und gespeichert.';
      statusBox.style.display = 'block';
      renderPreview(
        pendingPayload,
        'Bestätigte & gespeicherte Angaben',
        null
      );

      confirmActions.style.display = 'none';
      confirmBtn.textContent = 'Anfrage bestätigen ✓';
      confirmBtn.classList.add('copied');
      form.reset();
      pendingPayload = null;
      statusBox.scrollIntoView({ behavior: 'smooth', block: 'nearest' });

      setTimeout(() => {
        confirmBtn.textContent = 'Anfrage bestätigen';
        confirmBtn.classList.remove('copied');
      }, 3000);
    } catch (error) {
      console.error('Supabase Fehler:', error);
      statusBox.textContent = 'Fehler beim Speichern. Bitte kurz per WhatsApp schreiben.';
      statusBox.classList.add('error');
      statusBox.style.display = 'block';
      confirmBtn.textContent = 'Anfrage bestätigen';
    } finally {
      confirmBtn.disabled = false;
      editBtn.disabled = false;
      submitBtn.disabled = false;
    }
  });
});
