/* ===========================================================
   ContactHub - Assignment 9 (Route Academy)
   CRUD + Search + Favorites + Emergency + Validation + LocalStorage
   =========================================================== */

/* ---------- 1) State & constants ---------- */
const STORAGE_KEY = 'contacts';
let contacts = [];          // all contacts (array of objects)
let editingId = null;       // null = add mode, otherwise the id being edited
let avatarData = '';        // base64 of the chosen photo (small, so it fits LocalStorage)

// Validation rules
const nameRegex  = /^[a-zA-Z\u0600-\u06FF\s]{2,50}$/;
const phoneRegex = /^(\+20|0020|20)?0?1[0125][0-9]{8}$/;
const emailRegex = /^[a-zA-Z0-9._%+\-]+@[a-zA-Z0-9.\-]+\.[a-zA-Z]{2,}$/;

// Colours for the letter avatars
const avatarColors = [
  'linear-gradient(135deg,#3b82f6,#2563eb)',
  'linear-gradient(135deg,#8b5cf6,#9333ea)',
  'linear-gradient(135deg,#10b981,#0d9488)',
  'linear-gradient(135deg,#f43f5e,#ec4899)',
  'linear-gradient(135deg,#f59e0b,#ea580c)',
  'linear-gradient(135deg,#06b6d4,#2563eb)',
  'linear-gradient(135deg,#6366f1,#8b5cf6)',
  'linear-gradient(135deg,#d946ef,#ec4899)'
];

/* ---------- 2) DOM elements ---------- */
const $ = (id) => document.getElementById(id);
const modal = $('contactModal');
const form = $('contactForm');
const searchInput = $('searchInput');

/* ---------- 3) LocalStorage ---------- */
function saveContacts() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(contacts));
}
function loadContacts() {
  const saved = localStorage.getItem(STORAGE_KEY);
  contacts = saved ? JSON.parse(saved) : [];
}

/* ---------- 4) Helpers ---------- */
// Prevents HTML injection when we print user text with innerHTML
function esc(text) {
  const d = document.createElement('div');
  d.textContent = text == null ? '' : String(text);
  return d.innerHTML.replace(/"/g, '&quot;');
}
function initials(name) {
  const parts = name.trim().split(/\s+/);
  if (parts.length >= 2) return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  return parts[0][0].toUpperCase();
}
function findContact(id) {
  return contacts.find((c) => c.id === id);
}
function avatarHTML(c, small) {
  const cls = 'avatar' + (small ? ' small' : '');
  if (c.avatar) return `<img class="${cls}" src="${c.avatar}" alt="${esc(c.name)}">`;
  const bg = avatarColors[c.name.length % avatarColors.length];
  return `<div class="${cls}" style="background:${bg}">${esc(initials(c.name))}</div>`;
}

/* ---------- 5) Rendering ---------- */
function getVisibleContacts() {
  const q = searchInput.value.trim().toLowerCase();
  if (!q) return contacts;
  return contacts.filter((c) =>
    c.name.toLowerCase().includes(q) ||
    c.phone.includes(q) ||
    c.email.toLowerCase().includes(q)
  );
}

function contactCardHTML(c) {
  const group = c.group ? `<span class="tag ${esc(c.group)}">${esc(c.group)}</span>` : '';
  const emgTag = c.isEmergency ? `<span class="tag emg"><i class="fa-solid fa-heart-pulse"></i> Emergency</span>` : '';
  const tags = group || emgTag ? `<div class="tags">${group}${emgTag}</div>` : '';
  const email = c.email ? `<div class="row"><div class="mini mail"><i class="fa-solid fa-envelope"></i></div><span>${esc(c.email)}</span></div>` : '';
  const address = c.address ? `<div class="row"><div class="mini loc"><i class="fa-solid fa-location-dot"></i></div><span>${esc(c.address)}</span></div>` : '';
  const notes = c.notes ? `<p class="notes">${esc(c.notes)}</p>` : '';
  const favDot = c.isFavorite ? `<div class="badge-dot fav"><i class="fa-solid fa-star"></i></div>` : '';
  const emgDot = c.isEmergency ? `<div class="badge-dot emg"><i class="fa-solid fa-heart-pulse"></i></div>` : '';
  const mailBtn = c.email ? `<a class="act mail" href="mailto:${esc(c.email)}" title="Email"><i class="fa-solid fa-envelope"></i></a>` : '';

  return `
  <article class="card">
    <div class="card-body">
      <div class="card-top">
        <div class="avatar-wrap">${avatarHTML(c)}${emgDot}${favDot}</div>
        <div class="card-info">
          <h3 class="card-name">${esc(c.name)}</h3>
          <div class="row"><div class="mini phone"><i class="fa-solid fa-phone"></i></div><span>${esc(c.phone)}</span></div>
        </div>
      </div>
      ${email}${address}${tags}${notes}
    </div>
    <div class="card-foot">
      <div class="actions">
        <a class="act call" href="tel:${esc(c.phone)}" title="Call"><i class="fa-solid fa-phone"></i></a>
        ${mailBtn}
      </div>
      <div class="actions">
        <button class="act fav ${c.isFavorite ? 'on' : ''}" data-action="fav" data-id="${c.id}" title="Favorite">
          <i class="${c.isFavorite ? 'fa-solid' : 'fa-regular'} fa-star"></i>
        </button>
        <button class="act emg ${c.isEmergency ? 'on' : ''}" data-action="emg" data-id="${c.id}" title="Emergency">
          <i class="${c.isEmergency ? 'fa-solid fa-heart-pulse' : 'fa-regular fa-heart'}"></i>
        </button>
        <button class="act edit" data-action="edit" data-id="${c.id}" title="Edit"><i class="fa-solid fa-pen"></i></button>
        <button class="act del" data-action="delete" data-id="${c.id}" title="Delete"><i class="fa-solid fa-trash"></i></button>
      </div>
    </div>
  </article>`;
}

function renderContacts() {
  const list = getVisibleContacts();
  const grid = $('contactsGrid');
  if (list.length === 0) {
    grid.innerHTML = `
      <div class="empty">
        <div class="empty-icon"><i class="fa-solid fa-address-book"></i></div>
        <p>No contacts found</p>
        <p>Click "Add Contact" to get started</p>
      </div>`;
    return;
  }
  grid.innerHTML = list.map(contactCardHTML).join('');
}

function sideItemHTML(c, type) {
  return `
  <div class="side-item ${type}">
    ${avatarHTML(c, true)}
    <div class="info"><h4>${esc(c.name)}</h4><p>${esc(c.phone)}</p></div>
    <a class="side-call" href="tel:${esc(c.phone)}" title="Call"><i class="fa-solid fa-phone"></i></a>
  </div>`;
}

function renderSidebar() {
  const favs = contacts.filter((c) => c.isFavorite);
  const emgs = contacts.filter((c) => c.isEmergency);
  $('favList').innerHTML = favs.length
    ? favs.map((c) => sideItemHTML(c, 'f')).join('')
    : '<div class="side-empty">No favorites yet</div>';
  $('emgList').innerHTML = emgs.length
    ? emgs.map((c) => sideItemHTML(c, 'e')).join('')
    : '<div class="side-empty">No emergency contacts</div>';
}

function renderStats() {
  $('totalCount').textContent = contacts.length;
  $('favCount').textContent = contacts.filter((c) => c.isFavorite).length;
  $('emgCount').textContent = contacts.filter((c) => c.isEmergency).length;
  $('subtitle').textContent = `Manage and organize your ${contacts.length} contact${contacts.length === 1 ? '' : 's'}`;
}

function renderAll() {
  renderContacts();
  renderSidebar();
  renderStats();
}

/* ---------- 6) Modal (add / edit) ---------- */
function resetErrors() {
  ['Name', 'Phone', 'Email'].forEach((f) => {
    $(f.toLowerCase() + 'Error').classList.add('hidden');
    $('contact' + f).classList.remove('invalid');
  });
}
function setAvatarPreview(src) {
  $('avatarPreview').innerHTML = src
    ? `<img src="${src}" alt="Avatar">`
    : '<i class="fa-solid fa-user"></i>';
}
function openModal(contact) {
  resetErrors();
  form.reset();
  avatarData = '';
  editingId = null;
  setAvatarPreview('');
  $('modalTitle').textContent = 'Add New Contact';

  if (contact) {               // edit mode: fill the form
    editingId = contact.id;
    avatarData = contact.avatar || '';
    $('modalTitle').textContent = 'Edit Contact';
    $('contactName').value = contact.name;
    $('contactPhone').value = contact.phone;
    $('contactEmail').value = contact.email;
    $('contactAddress').value = contact.address;
    $('contactGroup').value = contact.group;
    $('contactNotes').value = contact.notes;
    $('contactFavorite').checked = contact.isFavorite;
    $('contactEmergency').checked = contact.isEmergency;
    setAvatarPreview(avatarData);
  }
  modal.classList.remove('hidden');
  $('contactName').focus();
}
function closeModal() {
  modal.classList.add('hidden');
  form.reset();
  editingId = null;
  avatarData = '';
}

// Photo: read the file, shrink it to 200px, store as base64
function handleAvatar(e) {
  const file = e.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = () => {
    const img = new Image();
    img.onload = () => {
      const size = 200;
      const canvas = document.createElement('canvas');
      canvas.width = canvas.height = size;
      const ctx = canvas.getContext('2d');
      const min = Math.min(img.width, img.height);
      ctx.drawImage(img, (img.width - min) / 2, (img.height - min) / 2, min, min, 0, 0, size, size);
      avatarData = canvas.toDataURL('image/jpeg', 0.8);
      setAvatarPreview(avatarData);
    };
    img.src = reader.result;
  };
  reader.readAsDataURL(file);
}

/* ---------- 7) Validation ---------- */
function validateField(inputId, errorId, regex) {
  const input = $(inputId);
  const v = input.value.trim();
  const ok = v === '' ? true : regex.test(v);   // empty = no error message yet
  $(errorId).classList.toggle('hidden', ok);
  input.classList.toggle('invalid', !ok);
  return ok;
}

function showError(title, text, focusId) {
  Swal.fire({ icon: 'error', title, text, confirmButtonColor: '#7c3aed' });
  if (focusId) $(focusId).focus();
}

/* ---------- 8) Add / Update ---------- */
function handleSubmit(e) {
  e.preventDefault();
  const name = $('contactName').value.trim();
  const phone = $('contactPhone').value.trim();
  const email = $('contactEmail').value.trim();

  // Validation BEFORE saving
  if (!name) return showError('Missing Name', 'Please enter a name for the contact!', 'contactName');
  if (!nameRegex.test(name)) return showError('Invalid Name', 'Name should contain only letters and spaces (2-50 characters)', 'contactName');
  if (!phone) return showError('Missing Phone', 'Please enter a phone number!', 'contactPhone');
  if (!phoneRegex.test(phone)) return showError('Invalid Phone', 'Please enter a valid Egyptian phone number (e.g., 01012345678 or +201012345678)', 'contactPhone');
  if (email && !emailRegex.test(email)) return showError('Invalid Email', 'Please enter a valid email address (e.g., name@example.com)', 'contactEmail');

  // Do not allow the same phone number twice
  const duplicate = contacts.find((c) => c.phone === phone && c.id !== editingId);
  if (duplicate) return showError('Duplicate Phone', `This number already belongs to ${duplicate.name}.`, 'contactPhone');

  const data = {
    name, phone, email,
    address: $('contactAddress').value.trim(),
    notes: $('contactNotes').value.trim(),
    group: $('contactGroup').value,
    avatar: avatarData,
    isFavorite: $('contactFavorite').checked,
    isEmergency: $('contactEmergency').checked
  };

  const wasEditing = editingId !== null;
  if (wasEditing) {
    Object.assign(findContact(editingId), data);       // UPDATE
  } else {
    contacts.push({ id: 'c_' + Date.now(), ...data, createdAt: new Date().toISOString() }); // ADD
  }

  try {
    saveContacts();
  } catch (err) {
    showError('Storage Full', 'Could not save. Try a smaller photo.');
    return;
  }
  renderAll();
  closeModal();
  Swal.fire({
    icon: 'success',
    title: wasEditing ? 'Updated!' : 'Added!',
    text: wasEditing ? 'Contact has been updated successfully.' : 'Contact has been added successfully.',
    timer: 1800,
    showConfirmButton: false
  });
}

/* ---------- 9) Delete (with confirmation) ---------- */
function deleteContact(id) {
  const c = findContact(id);
  if (!c) return;
  Swal.fire({
    title: 'Delete Contact?',
    text: `Are you sure you want to delete ${c.name}? This action cannot be undone.`,
    icon: 'warning',
    showCancelButton: true,
    confirmButtonColor: '#dc2626',
    cancelButtonColor: '#6b7280',
    confirmButtonText: 'Yes, delete it!',
    cancelButtonText: 'Cancel'
  }).then((result) => {
    if (!result.isConfirmed) return;            // user pressed Cancel
    contacts = contacts.filter((x) => x.id !== id);
    saveContacts();
    renderAll();
    Swal.fire({ icon: 'success', title: 'Deleted!', text: 'Contact has been deleted.', timer: 1500, showConfirmButton: false });
  });
}

/* ---------- 10) Favorites / Emergency toggles ---------- */
function toggleFlag(id, flag) {
  const c = findContact(id);
  if (!c) return;
  c[flag] = !c[flag];
  saveContacts();
  renderAll();
}

/* ---------- 11) Events ---------- */
// one listener for all card buttons (event delegation)
$('contactsGrid').addEventListener('click', (e) => {
  const btn = e.target.closest('button[data-action]');
  if (!btn) return;
  const id = btn.dataset.id;
  switch (btn.dataset.action) {
    case 'fav':    toggleFlag(id, 'isFavorite'); break;
    case 'emg':    toggleFlag(id, 'isEmergency'); break;
    case 'edit':   openModal(findContact(id)); break;
    case 'delete': deleteContact(id); break;
  }
});

$('addContactBtn').addEventListener('click', () => openModal(null));
$('closeModalBtn').addEventListener('click', closeModal);
$('cancelModalBtn').addEventListener('click', closeModal);
$('modalBackdrop').addEventListener('click', closeModal);
document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !modal.classList.contains('hidden') && !Swal.isVisible()) closeModal(); });
form.addEventListener('submit', handleSubmit);
$('avatarInput').addEventListener('change', handleAvatar);
searchInput.addEventListener('input', renderContacts);

// live validation messages while typing
$('contactName').addEventListener('input', () => validateField('contactName', 'nameError', nameRegex));
$('contactPhone').addEventListener('input', () => validateField('contactPhone', 'phoneError', phoneRegex));
$('contactEmail').addEventListener('input', () => validateField('contactEmail', 'emailError', emailRegex));

/* ---------- 12) Start ---------- */
loadContacts();
renderAll();
