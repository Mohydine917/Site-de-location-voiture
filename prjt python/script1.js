const container = document.getElementById('container');
const registerBtn = document.getElementById('register');
const loginBtn = document.getElementById('login');

if (registerBtn && loginBtn) {
  registerBtn.addEventListener('click', () => {
    container.classList.add('active');
  });
  loginBtn.addEventListener('click', () => {
    container.classList.remove('active');
  });
}

const BACKEND_URL = 'http://127.0.0.1:8000';

// Registration (Backend only)
const signupForm = document.querySelector('.sign-up form');
if (signupForm) {
  signupForm.addEventListener('submit', function(e) {
    e.preventDefault();
    const name = signupForm.querySelector('input[placeholder="Name"]').value;
    const email = signupForm.querySelector('input[placeholder="Email"]').value;
    const password = signupForm.querySelector('input[placeholder="Password"]').value;
    fetch(`${BACKEND_URL}/api/auth/users/`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username: name, email, password })
    })
    .then(res => res.json())
    .then(data => {
      if (data.id) {
        container.classList.remove('right-panel-active');
      } else {
        alert('Registration error. Please try again.');
      }
    });
  });
}

// Login (Backend only)
const signinForm = document.querySelector('.sign-in form');
if (signinForm) {
  signinForm.addEventListener('submit', function(e) {
    e.preventDefault();
    const username = signinForm.querySelector('input[placeholder="Username"]').value;
    const password = signinForm.querySelector('input[placeholder="Password"]').value;
    fetch(`${BACKEND_URL}/api/auth/jwt/create/`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, password })
    })
    .then(res => res.json())
    .then(data => {
      if (data.access && data.refresh) {
        localStorage.setItem('access', data.access);
        localStorage.setItem('refresh', data.refresh);
        window.location.href = 'index.html';
      } else {
        alert('Login error. Please check your username and password.');
      }
    });
  });
}

// Logout function
function logoutUser() {
  localStorage.removeItem('access');
  localStorage.removeItem('refresh');
  window.location.href = 'signin-up.html';
}

// Add a logout button dynamically (or add to your HTML)
function addLogoutButton() {
  if (!document.getElementById('logout-btn')) {
    const btn = document.createElement('button');
    btn.id = 'logout-btn';
    btn.textContent = 'Logout';
    btn.style = 'position:fixed;top:10px;right:10px;z-index:1000;';
    btn.onclick = logoutUser;
    document.body.appendChild(btn);
  }
}

// Show/hide UI based on login state
function updateAuthUI() {
  const isLoggedIn = !!localStorage.getItem('access');
  if (isLoggedIn) {
    addLogoutButton();
    if (container) container.style.display = 'none';
    showBookingHistory();
  } else {
    const btn = document.getElementById('logout-btn');
    if (btn) btn.remove();
    if (container) container.style.display = '';
  }
}

// Fetch and display booking history
function showBookingHistory() {
  const token = localStorage.getItem('access');
  if (!token) return;
  fetch(`${BACKEND_URL}/api/bookings/history/`, {
    headers: { 'Authorization': 'Bearer ' + token }
  })
  .then(res => res.json())
  .then(data => {
    let html = '<h2>Your Booking History</h2>';
    if (data.length === 0) {
      html += '<p>No bookings found.</p>';
    } else {
      html += '<ul>';
      data.forEach(b => {
        html += `<li>${b.start_date} to ${b.return_date} - ${b.location} - Vehicle ID: ${b.vehicle} - Total: ${b.total_price} DH</li>`;
      });
      html += '</ul>';
    }
    let historyDiv = document.getElementById('booking-history');
    if (!historyDiv) {
      historyDiv = document.createElement('div');
      historyDiv.id = 'booking-history';
      document.body.appendChild(historyDiv);
    }
    historyDiv.innerHTML = html;
  });
}

// Call on page load
updateAuthUI();
