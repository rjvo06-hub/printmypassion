import { SUPABASE_URL, SUPABASE_ANON_KEY } from './config.js';

const ACCESS_PASSWORD = 'Lissandra.11';

document.addEventListener('DOMContentLoaded', () => {
  const gateSection = document.getElementById('gate-section');
  const gateForm = document.getElementById('gate-form');
  const passwordInput = document.getElementById('access-password');
  const unlockBtn = document.getElementById('unlock-btn');
  const requestsSection = document.getElementById('requests-section');
  const requestsList = document.getElementById('requests-list');
  const requestsCount = document.getElementById('requests-count');
  const refreshBtn = document.getElementById('refresh-btn');
  const lockBtn = document.getElementById('lock-btn');
  const statusBox = document.getElementById('list-status');

  let isUnlocked = false;

  function escapeHtml(value) {
    return String(value)
      .replaceAll('&', '&amp;')
      .replaceAll('<', '&lt;')
      .replaceAll('>', '&gt;')
      .replaceAll('"', '&quot;')
      .replaceAll("'", '&#39;');
  }

  function showStatus(message, isError = false) {
    statusBox.textContent = message;
    statusBox.classList.toggle('error', isError);
    statusBox.style.display = 'block';
  }

  function hideStatus() {
    statusBox.style.display = 'none';
    statusBox.classList.remove('error');
  }

  function formatDate(isoString) {
    if (!isoString) return '—';
    const date = new Date(isoString);
    return date.toLocaleString('de-DE', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  }

  async function deleteRequest(id, buttonEl) {
    if (!id) {
      showStatus('No se encontró el ID del registro.', true);
      return;
    }

    const confirmed = window.confirm('¿Eliminar este registro de la base de datos?');
    if (!confirmed) return;

    hideStatus();
    if (buttonEl) {
      buttonEl.disabled = true;
      buttonEl.textContent = 'Eliminando...';
    }

    try {
      const response = await fetch(
        `${SUPABASE_URL}/rest/v1/shirt_requests?id=eq.${encodeURIComponent(id)}`,
        {
          method: 'DELETE',
          headers: {
            'apikey': SUPABASE_ANON_KEY,
            'Authorization': `Bearer ${SUPABASE_ANON_KEY}`,
            'Prefer': 'return=minimal'
          }
        }
      );

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }

      showStatus('✓ Registro eliminado.');
      await loadRequests();
    } catch (error) {
      console.error('Fehler beim Löschen:', error);
      showStatus('No se pudo eliminar el registro en Supabase.', true);
      if (buttonEl) {
        buttonEl.disabled = false;
        buttonEl.textContent = 'Eliminar';
      }
    }
  }

  function renderRequests(items) {
    requestsCount.textContent = `${items.length} ${items.length === 1 ? 'Eintrag' : 'Einträge'}`;

    if (!items.length) {
      requestsList.innerHTML = '<div class="data-box"><div class="field-value">Noch keine Anfragen gespeichert.</div></div>';
      return;
    }

    requestsList.innerHTML = items
      .map((item) => `
        <article class="saved-summary">
          <div class="summary-title" style="display: flex; justify-content: space-between; align-items: center; gap: 8px;">
            <span>${escapeHtml(formatDate(item.created_at))} · ${escapeHtml(item.status || 'neu')}</span>
            <button
              type="button"
              class="mini-copy delete-req-btn"
              data-id="${escapeHtml(item.id)}"
            >
              Eliminar
            </button>
          </div>
          <div class="summary-row"><span class="summary-key">Name:</span> <span class="summary-val">${escapeHtml(item.customer_name || '—')}</span></div>
          <div class="summary-row"><span class="summary-key">Kontakt:</span> <span class="summary-val">${escapeHtml(item.contact_info || '—')}</span></div>
          <div class="summary-row"><span class="summary-key">Lieferadresse:</span> <span class="summary-val">${escapeHtml(item.shipping_address || '—')}</span></div>
          <div class="summary-row"><span class="summary-key">Motiv:</span> <span class="summary-val">${escapeHtml(item.design_motif || '—')}</span></div>
          <div class="summary-row"><span class="summary-key">Größe:</span> <span class="summary-val">${escapeHtml(item.shirt_size || '—')}</span></div>
          <div class="summary-row"><span class="summary-key">Notizen:</span> <span class="summary-val">${escapeHtml(item.notes || '—')}</span></div>
        </article>
      `)
      .join('');

    requestsList.querySelectorAll('.delete-req-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        deleteRequest(btn.dataset.id, btn);
      });
    });
  }

  async function loadRequests() {
    if (!isUnlocked) return;

    hideStatus();
    refreshBtn.disabled = true;
    refreshBtn.textContent = 'Lädt...';

    try {
      const response = await fetch(
        `${SUPABASE_URL}/rest/v1/shirt_requests?select=*&order=created_at.desc`,
        {
          headers: {
            'apikey': SUPABASE_ANON_KEY,
            'Authorization': `Bearer ${SUPABASE_ANON_KEY}`
          }
        }
      );

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }

      const data = await response.json();
      gateSection.style.display = 'none';
      requestsSection.style.display = 'block';
      renderRequests(data);
    } catch (error) {
      console.error('Fehler beim Abrufen der Anfragen:', error);
      showStatus('Fehler beim Laden aus Supabase. Prüfe die SELECT-Policy für anon.', true);
    } finally {
      refreshBtn.disabled = false;
      refreshBtn.textContent = 'Aktualisieren ↻';
    }
  }

  gateForm.addEventListener('submit', async (event) => {
    event.preventDefault();
    hideStatus();

    const enteredPassword = passwordInput.value;

    if (enteredPassword !== ACCESS_PASSWORD) {
      showStatus('Falsches Passwort. Bitte erneut versuchen.', true);
      passwordInput.focus();
      return;
    }

    isUnlocked = true;
    unlockBtn.disabled = true;
    unlockBtn.textContent = 'Wird geladen...';
    gateForm.reset();

    await loadRequests();

    unlockBtn.disabled = false;
    unlockBtn.textContent = 'Anfragen anzeigen';
  });

  refreshBtn.addEventListener('click', loadRequests);

  lockBtn.addEventListener('click', () => {
    isUnlocked = false;
    requestsList.innerHTML = '';
    requestsSection.style.display = 'none';
    gateSection.style.display = 'block';
    hideStatus();
  });
});
