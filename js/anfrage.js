import { SUPABASE_URL, SUPABASE_ANON_KEY } from './config.js';

document.addEventListener('DOMContentLoaded', () => {
  const form = document.getElementById('shirt-request-form');
  const submitBtn = document.getElementById('submit-req-btn');
  const statusBox = document.getElementById('form-status');

  if (!form) return;

  let summaryBox = document.getElementById('saved-summary');
  if (!summaryBox && statusBox) {
    summaryBox = document.createElement('div');
    summaryBox.id = 'saved-summary';
    summaryBox.className = 'saved-summary';
    summaryBox.style.display = 'none';
    statusBox.insertAdjacentElement('afterend', summaryBox);
  }

  function escapeHtml(value) {
    return String(value)
      .replaceAll('&', '&amp;')
      .replaceAll('<', '&lt;')
      .replaceAll('>', '&gt;')
      .replaceAll('"', '&quot;')
      .replaceAll("'", '&#39;');
  }

  function renderSavedSummary(data) {
    if (!summaryBox) return;

    const rows = [
      ['Name', data.customer_name || '—'],
      ['Kontakt', data.contact_info || '—'],
      ['Lieferadresse', data.shipping_address || '—'],
      ['Motiv', data.design_motif || '—'],
      ['Größe', data.shirt_size || '—'],
      ['Notizen', data.notes || '—']
    ];

    const itemsHtml = rows
      .map(
        ([label, val]) =>
          `<div class="summary-row"><span class="summary-key">${escapeHtml(label)}:</span> <span class="summary-val">${escapeHtml(val)}</span></div>`
      )
      .join('');

    summaryBox.innerHTML = `
      <div class="summary-title">Gespeicherte Angaben</div>
      ${itemsHtml}
    `;
    summaryBox.style.display = 'block';
  }

  form.addEventListener('submit', async (event) => {
    event.preventDefault();

    const payload = {
      customer_name: document.getElementById('req-name').value.trim() || null,
      contact_info: document.getElementById('req-contact').value.trim() || null,
      shipping_address: document.getElementById('req-address').value.trim() || null,
      design_motif: document.getElementById('req-motif').value.trim() || null,
      shirt_size: document.getElementById('req-size').value || null,
      notes: document.getElementById('req-notes').value.trim() || null
    };

    submitBtn.disabled = true;
    submitBtn.textContent = 'Wird gespeichert...';
    statusBox.style.display = 'none';
    statusBox.classList.remove('error');
    if (summaryBox) summaryBox.style.display = 'none';

    try {
      const response = await fetch(`${SUPABASE_URL}/rest/v1/shirt_requests`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'apikey': SUPABASE_ANON_KEY,
          'Authorization': `Bearer ${SUPABASE_ANON_KEY}`,
          'Prefer': 'return=minimal'
        },
        body: JSON.stringify(payload)
      });

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }

      statusBox.textContent = '✓ Gespeichert! Deine Anfrage wurde erfolgreich übermittelt.';
      statusBox.style.display = 'block';
      renderSavedSummary(payload);
      statusBox.scrollIntoView({ behavior: 'smooth', block: 'nearest' });

      submitBtn.textContent = 'Gespeichert ✓';
      submitBtn.classList.add('copied');
      form.reset();

      setTimeout(() => {
        submitBtn.textContent = 'Anfrage speichern';
        submitBtn.classList.remove('copied');
      }, 3000);
    } catch (error) {
      console.error('Supabase Fehler:', error);
      statusBox.textContent = 'Fehler beim Speichern. Bitte kurz per WhatsApp schreiben.';
      statusBox.classList.add('error');
      statusBox.style.display = 'block';
      submitBtn.textContent = 'Anfrage speichern';
    } finally {
      submitBtn.disabled = false;
    }
  });
});
