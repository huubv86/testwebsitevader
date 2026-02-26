/* ============================================================
   app.js — Gastenboek logica (localStorage)
   ============================================================ */

const STORAGE_KEY = 'huub_guestbook_messages';

/* ── Laad berichten uit localStorage ───────────────────── */
function loadMessages() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
  } catch {
    return [];
  }
}

/* ── Sla berichten op in localStorage ──────────────────── */
function persistMessages(messages) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(messages));
}

/* ── Voeg een nieuw bericht toe ─────────────────────────── */
function saveMessage(name, text) {
  const messages = loadMessages();
  messages.unshift({
    id:   Date.now(),
    name: name.trim(),
    text: text.trim(),
    date: new Date().toLocaleDateString('nl-NL', {
      year: 'numeric', month: 'long', day: 'numeric'
    })
  });
  persistMessages(messages);
}

/* ── Verwijder een bericht op id ────────────────────────── */
function deleteMessage(id) {
  const messages = loadMessages().filter(m => m.id !== id);
  persistMessages(messages);
  renderMessages();
}

/* ── Bouw de HTML-kaartjes ──────────────────────────────── */
function renderMessages() {
  const container = document.getElementById('messages-list');
  if (!container) return;

  const messages = loadMessages();

  if (messages.length === 0) {
    container.innerHTML = `
      <p class="empty-state">
        Nog geen berichten — wees de eerste! 😊
      </p>`;
    return;
  }

  container.innerHTML = messages.map(m => `
    <article class="message-card">
      <button class="btn-delete" onclick="deleteMessage(${m.id})" title="Verwijder bericht">
        ✕ verwijder
      </button>
      <div class="card-name">${escapeHtml(m.name)}</div>
      <div class="card-date">${m.date}</div>
      <div class="card-text">${escapeHtml(m.text)}</div>
    </article>
  `).join('');
}

/* ── Toon de 3 meest recente berichten op de homepage ───── */
function renderPreview() {
  const container = document.getElementById('preview-list');
  if (!container) return;

  const messages = loadMessages().slice(0, 3);

  if (messages.length === 0) {
    container.innerHTML = `
      <p class="empty-state">
        Nog geen berichten in het gastenboek.<br>
        <a href="gastenboek.html">Schrijf als eerste iets!</a>
      </p>`;
    return;
  }

  container.innerHTML = messages.map(m => `
    <article class="card">
      <div class="card-name">${escapeHtml(m.name)}</div>
      <div class="card-date">${m.date}</div>
      <div class="card-text">${escapeHtml(m.text)}</div>
    </article>
  `).join('');
}

/* ── Verwerk het formulier ──────────────────────────────── */
function handleSubmit(e) {
  e.preventDefault();

  const nameInput  = document.getElementById('gb-name');
  const textInput  = document.getElementById('gb-text');
  const nameError  = document.getElementById('name-error');
  const textError  = document.getElementById('text-error');

  let valid = true;

  // Naam validatie
  if (!nameInput.value.trim()) {
    nameError.classList.add('visible');
    nameInput.focus();
    valid = false;
  } else {
    nameError.classList.remove('visible');
  }

  // Bericht validatie
  if (!textInput.value.trim()) {
    textError.classList.add('visible');
    if (valid) textInput.focus();
    valid = false;
  } else {
    textError.classList.remove('visible');
  }

  if (!valid) return;

  saveMessage(nameInput.value, textInput.value);
  nameInput.value = '';
  textInput.value = '';
  renderMessages();

  // Vriendelijk bevestigingsbericht
  showConfirmation();
}

/* ── Toon een korte bevestiging na versturen ────────────── */
function showConfirmation() {
  const existing = document.getElementById('gb-confirmation');
  if (existing) existing.remove();

  const msg = document.createElement('p');
  msg.id = 'gb-confirmation';
  msg.style.cssText = `
    color: #2d8a4e; font-weight: 600; margin-top: 0.75rem;
    padding: 0.6rem 0.9rem; background: #eafaf1;
    border-radius: 8px; border: 1px solid #a8e4bc;
    font-size: 0.9rem;
  `;
  msg.textContent = 'Bedankt! Je berichtje is verstuurd. 🎉';

  const form = document.getElementById('gb-form');
  if (form) form.after(msg);

  setTimeout(() => msg.remove(), 4000);
}

/* ── Hulpfunctie: HTML escapen (XSS-beveiliging) ────────── */
function escapeHtml(str) {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

/* ── Init ───────────────────────────────────────────────── */
document.addEventListener('DOMContentLoaded', () => {
  // Gastenboek-pagina
  const form = document.getElementById('gb-form');
  if (form) {
    form.addEventListener('submit', handleSubmit);
    renderMessages();
  }

  // Homepage preview
  renderPreview();
});
