const grid = document.querySelector('#profileGrid');
const count = document.querySelector('#profileCount');
const dialog = document.querySelector('#profileDialog');
const form = document.querySelector('#profileForm');
const dialogTitle = document.querySelector('#dialogTitle');
const dialogEyebrow = document.querySelector('#dialogEyebrow');
const saveButton = document.querySelector('#saveButton');
const formError = document.querySelector('#formError');
let editingId = null;

const initials = (name) => name.split(/\s+/).map((part) => part[0]).join('').slice(0, 2).toUpperCase();

async function api(path, options = {}) {
  const response = await fetch(path, {
    ...options,
    headers: { 'Content-Type': 'application/json', ...(options.headers || {}) },
  });
  if (!response.ok) {
    const body = await response.json().catch(() => ({}));
    throw new Error(body.message || 'Something went wrong');
  }
  if (response.status === 204) return null;
  return response.json();
}

function card(profile, index) {
  const article = document.createElement('article');
  article.className = 'profile-card';
  article.style.animationDelay = `${index * 70}ms`;
  article.innerHTML = `
    <div class="avatar">${initials(profile.name)}</div>
    <h3></h3>
    <p></p>
    <div class="card-actions">
      <button type="button" data-action="edit">Edit profile</button>
      <button type="button" data-action="delete">Delete</button>
    </div>`;
  article.querySelector('h3').textContent = profile.name;
  article.querySelector('p').textContent = profile.description;
  article.querySelector('[data-action="edit"]').addEventListener('click', () => openEdit(profile));
  article.querySelector('[data-action="delete"]').addEventListener('click', () => removeProfile(profile));
  return article;
}

async function loadProfiles() {
  try {
    const profiles = await api('/profiles');
    grid.replaceChildren(...profiles.map(card));
    count.textContent = `${profiles.length} ${profiles.length === 1 ? 'profile' : 'profiles'}`;
  } catch (error) {
    grid.innerHTML = '<div class="loading">Could not load profiles.</div>';
  }
}

function openCreate() {
  editingId = null;
  form.reset();
  formError.textContent = '';
  dialogEyebrow.textContent = 'New match';
  dialogTitle.textContent = 'Create profile';
  saveButton.textContent = 'Create profile';
  dialog.showModal();
  form.elements.name.focus();
}

function openEdit(profile) {
  editingId = profile.id;
  form.reset();
  form.elements.name.value = profile.name;
  form.elements.description.value = profile.description;
  formError.textContent = '';
  dialogEyebrow.textContent = 'Profile settings';
  dialogTitle.textContent = 'Edit profile';
  saveButton.textContent = 'Save changes';
  dialog.showModal();
}

async function removeProfile(profile) {
  if (!confirm(`Delete ${profile.name}'s profile?`)) return;
  try {
    await api(`/profiles/${profile.id}`, { method: 'DELETE' });
    showToast('Profile deleted');
    loadProfiles();
  } catch (error) {
    showToast(error.message);
  }
}

form.addEventListener('submit', async (event) => {
  event.preventDefault();
  formError.textContent = '';
  saveButton.disabled = true;
  const values = Object.fromEntries(new FormData(form));
  try {
    await api(editingId ? `/profiles/${editingId}` : '/profiles', {
      method: editingId ? 'PUT' : 'POST',
      body: JSON.stringify(values),
    });
    dialog.close();
    showToast(editingId ? 'Profile updated' : 'Profile created');
    loadProfiles();
  } catch (error) {
    formError.textContent = error.message;
  } finally {
    saveButton.disabled = false;
  }
});

function showToast(message) {
  const toast = document.querySelector('#toast');
  toast.textContent = message;
  toast.classList.add('show');
  clearTimeout(showToast.timer);
  showToast.timer = setTimeout(() => toast.classList.remove('show'), 2600);
}

document.querySelector('#createButton').addEventListener('click', openCreate);
document.querySelector('#closeDialog').addEventListener('click', () => dialog.close());
document.querySelector('#cancelDialog').addEventListener('click', () => dialog.close());
document.querySelector('#themeButton').addEventListener('click', () => {
  document.body.classList.toggle('dark');
  localStorage.setItem('devmatch-theme', document.body.classList.contains('dark') ? 'dark' : 'light');
});

if (localStorage.getItem('devmatch-theme') === 'dark') document.body.classList.add('dark');
loadProfiles();
