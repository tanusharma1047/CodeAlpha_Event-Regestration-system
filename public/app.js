const statusEl = document.getElementById('status');
const appContent = document.getElementById('app-content');
const userInfoEl = document.getElementById('user-info');
const eventListEl = document.getElementById('event-list');
const registrationListEl = document.getElementById('registration-list');
const eventDetailEl = document.getElementById('event-detail');
const detailContent = document.getElementById('detail-content');
const btnRegister = document.getElementById('btn-register');
const organizerPanel = document.getElementById('organizer-panel');
const btnRefresh = document.getElementById('btn-refresh');
const btnLogout = document.getElementById('btn-logout');

let currentUser = null;
let currentEvent = null;

const authToken = () => localStorage.getItem('eventToken');
const authHeaders = () => ({
  'Content-Type': 'application/json',
  Authorization: `Bearer ${authToken()}`,
});

const setStatus = (message, isError = false) => {
  statusEl.textContent = message;
  statusEl.style.color = isError ? '#dc2626' : '#0f766e';
};

const showApp = () => {
  appContent.classList.remove('hidden');
  document.querySelector('.auth-panel').classList.add('hidden');
};

const hideApp = () => {
  appContent.classList.add('hidden');
  document.querySelector('.auth-panel').classList.remove('hidden');
  eventDetailEl.classList.add('hidden');
  organizerPanel.classList.add('hidden');
};

const updateUserInfo = () => {
  if (!currentUser) return;
  userInfoEl.textContent = `${currentUser.name} (${currentUser.role})`;
  organizerPanel.classList.toggle('hidden', currentUser.role !== 'organizer');
};

const fetchCurrentUser = async () => {
  const token = authToken();
  if (!token) return false;

  const res = await fetch('/api/auth/me', { headers: authHeaders() });
  if (!res.ok) {
    localStorage.removeItem('eventToken');
    return false;
  }

  currentUser = await res.json();
  return true;
};

const refreshEvents = async () => {
  const res = await fetch('/api/events');
  const events = await res.json();
  eventListEl.innerHTML = events
    .map(
      (event) => `
      <li>
        <strong>${event.title}</strong><br />
        <small>${new Date(event.date).toLocaleString()}</small><br />
        <button class="item-button" data-id="${event._id}">View details</button>
      </li>`
    )
    .join('');

  eventListEl.querySelectorAll('button').forEach((button) => {
    button.addEventListener('click', () => showEventDetail(button.dataset.id, events));
  });
};

const refreshRegistrations = async () => {
  if (!currentUser) return;
  const res = await fetch('/api/registrations', { headers: authHeaders() });
  const regs = await res.json();
  registrationListEl.innerHTML = regs
    .map(
      (reg) => `
      <li>
        <strong>${reg.event.title}</strong> — ${reg.status}<br />
        <button class="item-button cancel-button" data-id="${reg._id}">Cancel registration</button>
      </li>`
    )
    .join('');

  registrationListEl.querySelectorAll('.cancel-button').forEach((button) => {
    button.addEventListener('click', () => cancelRegistration(button.dataset.id));
  });
};

const showEventDetail = (id, events) => {
  currentEvent = events.find((event) => event._id === id);
  detailContent.innerHTML = `
    <p><strong>${currentEvent.title}</strong></p>
    <p>${currentEvent.description}</p>
    <p><strong>Location:</strong> ${currentEvent.location}</p>
    <p><strong>Date:</strong> ${new Date(currentEvent.date).toLocaleString()}</p>
    <p><strong>Capacity:</strong> ${currentEvent.capacity}</p>
  `;
  eventDetailEl.classList.remove('hidden');
};

const registerForEvent = async () => {
  if (!currentEvent) return;
  const res = await fetch('/api/registrations', {
    method: 'POST',
    headers: authHeaders(),
    body: JSON.stringify({ eventId: currentEvent._id }),
  });

  if (!res.ok) {
    const error = await res.json();
    setStatus(error.message || 'Registration failed', true);
    return;
  }

  setStatus('Successfully registered for event');
  refreshRegistrations();
};

const cancelRegistration = async (id) => {
  const res = await fetch(`/api/registrations/${id}`, {
    method: 'DELETE',
    headers: authHeaders(),
  });

  if (!res.ok) {
    const error = await res.json();
    setStatus(error.message || 'Unable to cancel registration', true);
    return;
  }

  setStatus('Registration cancelled');
  refreshRegistrations();
};

const login = async (event) => {
  event.preventDefault();
  const email = document.getElementById('login-email').value.trim();
  const password = document.getElementById('login-password').value.trim();

  const res = await fetch('/api/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
  });

  if (!res.ok) {
    const error = await res.json();
    setStatus(error.message || 'Login failed', true);
    return;
  }

  const data = await res.json();
  localStorage.setItem('eventToken', data.token);
  currentUser = data.user;
  setStatus('Logged in successfully');
  showApp();
  updateUserInfo();
  refreshEvents();
  refreshRegistrations();
};

const register = async (event) => {
  event.preventDefault();
  const name = document.getElementById('register-name').value.trim();
  const email = document.getElementById('register-email').value.trim();
  const password = document.getElementById('register-password').value.trim();
  const role = document.getElementById('register-role').value;

  const res = await fetch('/api/auth/register', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name, email, password, role }),
  });

  if (!res.ok) {
    const error = await res.json();
    setStatus(error.message || 'Registration failed', true);
    return;
  }

  const data = await res.json();
  localStorage.setItem('eventToken', data.token);
  currentUser = data.user;
  setStatus('Account created and logged in');
  showApp();
  updateUserInfo();
  refreshEvents();
  refreshRegistrations();
};

const logout = () => {
  localStorage.removeItem('eventToken');
  currentUser = null;
  setStatus('Logged out');
  hideApp();
};

const createEvent = async (event) => {
  event.preventDefault();
  const title = document.getElementById('event-title').value.trim();
  const description = document.getElementById('event-description').value.trim();
  const location = document.getElementById('event-location').value.trim();
  const date = document.getElementById('event-date').value;
  const capacity = Number(document.getElementById('event-capacity').value);

  const res = await fetch('/api/events', {
    method: 'POST',
    headers: authHeaders(),
    body: JSON.stringify({ title, description, location, date, capacity }),
  });

  if (!res.ok) {
    const error = await res.json();
    setStatus(error.message || 'Unable to create event', true);
    return;
  }

  setStatus('Event created successfully');
  refreshEvents();
};

const init = async () => {
  document.getElementById('login-form').addEventListener('submit', login);
  document.getElementById('register-form').addEventListener('submit', register);
  btnRefresh.addEventListener('click', refreshEvents);
  btnLogout.addEventListener('click', logout);
  btnRegister.addEventListener('click', registerForEvent);
  document.getElementById('create-event-form').addEventListener('submit', createEvent);

  const hasUser = await fetchCurrentUser();
  if (hasUser) {
    showApp();
    updateUserInfo();
    refreshEvents();
    refreshRegistrations();
  } else {
    hideApp();
  }
};

init().catch((error) => setStatus('Initialization error', true));
