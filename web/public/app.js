// -----------------------------------------------------------------------------
// Client API - fetch con gestione errori e rendering sicuro
// -----------------------------------------------------------------------------
const API_BASE = 'http://its-api.traefik.me';

const $ = (id) => document.getElementById(id);

async function checkHealth() {
  const el = $('api-status');
  try {
    const res = await fetch(`${API_BASE}/health`, { cache: 'no-store' });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    el.textContent = `OK - DB: ${data.db}`;
    el.className = 'status ok';
  } catch (err) {
    el.textContent = `KO - ${err.message}`;
    el.className = 'status err';
  }
}

async function loadItems() {
  const ul = $('items-list');
  try {
    const res = await fetch(`${API_BASE}/api/items`);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const items = await res.json();
    ul.replaceChildren();
    if (items.length === 0) {
      const li = document.createElement('li');
      li.textContent = '(nessun item)';
      ul.appendChild(li);
      return;
    }
    for (const it of items) {
      const li = document.createElement('li');
      // textContent -> nessun rischio XSS
      li.textContent = `#${it.id} - ${it.name}`;
      ul.appendChild(li);
    }
  } catch (err) {
    ul.textContent = `Errore: ${err.message}`;
  }
}

async function addItem(ev) {
  ev.preventDefault();
  const input = $('new-item-name');
  const name = input.value.trim();
  if (!name) return;
  try {
    const res = await fetch(`${API_BASE}/api/items`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name }),
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    input.value = '';
    await loadItems();
  } catch (err) {
    alert(`Errore: ${err.message}`);
  }
}

$('new-item-form').addEventListener('submit', addItem);

checkHealth();
loadItems();
