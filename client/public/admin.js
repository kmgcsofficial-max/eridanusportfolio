const status = document.querySelector('#status');
const loginPanel = document.querySelector('#login-panel');
const inboxPanel = document.querySelector('#inbox-panel');
const loginForm = document.querySelector('#login-form');
const loginButton = document.querySelector('#login-button');
const logoutButton = document.querySelector('#logout');
const list = document.querySelector('#list');

async function request(path, options = {}) {
  const response = await fetch(path, {
    credentials: 'same-origin',
    cache: 'no-store',
    ...options,
    headers: { ...(options.headers || {}) }
  });
  const body = response.status === 204 ? {} : await response.json().catch(() => ({}));
  if (!response.ok) throw Object.assign(new Error(body.message || 'The request failed.'), { status: response.status });
  return body;
}

function showLogin(message = '') {
  loginPanel.hidden = false;
  inboxPanel.hidden = true;
  logoutButton.hidden = true;
  status.textContent = message;
}

function addField(article, label, value) {
  const row = document.createElement('p');
  const name = document.createElement('strong');
  name.textContent = `${label}: `;
  const text = document.createElement('span');
  text.textContent = value || 'Not provided';
  row.append(name, text);
  article.append(row);
}

function renderEnquiries(enquiries) {
  list.replaceChildren();
  if (!enquiries.length) {
    const empty = document.createElement('p');
    empty.textContent = 'No enquiries have been received yet.';
    list.append(empty);
    return;
  }
  for (const enquiry of enquiries) {
    const card = document.createElement('article');
    const title = document.createElement('h2');
    title.textContent = enquiry.subject || 'Enquiry';
    card.append(title);
    addField(card, 'Received', enquiry.createdAt ? new Date(enquiry.createdAt).toLocaleString() : 'Date unavailable');
    addField(card, 'Name', enquiry.fullName);
    addField(card, 'Email', enquiry.email);
    addField(card, 'Phone', enquiry.phone);
    addField(card, 'Organisation', enquiry.organization);
    addField(card, 'Service', enquiry.service);
    addField(card, 'Budget', enquiry.budget);
    addField(card, 'Message', enquiry.description);
    list.append(card);
  }
}

async function showInbox() {
  const result = await request('/api/admin/enquiries');
  renderEnquiries(result.enquiries);
  loginPanel.hidden = true;
  inboxPanel.hidden = false;
  logoutButton.hidden = false;
  status.textContent = '';
}

loginForm.addEventListener('submit', async event => {
  event.preventDefault();
  loginButton.disabled = true;
  status.textContent = '';
  const values = Object.fromEntries(new FormData(loginForm));
  try {
    await request('/api/admin/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(values)
    });
    loginForm.reset();
    await showInbox();
  } catch (error) {
    status.textContent = error.message;
  } finally {
    loginButton.disabled = false;
  }
});

logoutButton.addEventListener('click', async () => {
  try {
    await request('/api/admin/logout', { method: 'POST' });
    showLogin('You have signed out.');
  } catch (error) {
    status.textContent = error.message;
  }
});

request('/api/admin/session')
  .then(result => result.authenticated ? showInbox() : showLogin())
  .catch(error => showLogin(error.message));
