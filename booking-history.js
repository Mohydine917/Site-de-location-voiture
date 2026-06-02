document.addEventListener('DOMContentLoaded', function() {
  const BACKEND_URL = 'http://127.0.0.1:8000';
  const bookingsTableBody = document.getElementById('bookings-table-body');
  const messageDiv = document.getElementById('message');
  const logoutBtn = document.getElementById('logout-btn');

  // Logout functionality
  if (logoutBtn) {
    logoutBtn.addEventListener('click', function(e) {
      e.preventDefault();
      localStorage.removeItem('access');
      localStorage.removeItem('refresh');
      window.location.href = 'signin-up.html';
    });
  }

  // Helper: Check if JWT access token is expired
  function isTokenExpired(token) {
    if (!token) return true;
    try {
      const payload = JSON.parse(atob(token.split('.')[1]));
      return payload.exp * 1000 < Date.now();
    } catch (e) {
      return true;
    }
  }

  // Helper: Refresh access token using refresh token
  function refreshAccessToken() {
    const refresh = localStorage.getItem('refresh');
    if (!refresh) return Promise.reject('No refresh token');
    return fetch(`${BACKEND_URL}/api/auth/jwt/refresh/`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ refresh })
    })
      .then(res => res.ok ? res.json() : Promise.reject('Refresh failed'))
      .then(data => {
        if (data.access) {
          localStorage.setItem('access', data.access);
          return data.access;
        } else {
          throw new Error('No access token in refresh response');
        }
      });
  }

  let allBookings = [];

  function renderBookings(bookings) {
    bookingsTableBody.innerHTML = '';
    if (!Array.isArray(bookings) || bookings.length === 0) {
      messageDiv.textContent = 'No bookings found.';
      return;
    }
    messageDiv.textContent = '';
    bookings.forEach(booking => {
      const row = document.createElement('tr');
      row.innerHTML = `
        <td>${booking.id}</td>
        <td>${booking.vehicle_brand ? booking.vehicle_brand : (booking.vehicle && booking.vehicle.brand ? booking.vehicle.brand + ' ' + booking.vehicle.model : 'N/A')}</td>
        <td>${booking.start_date}</td>
        <td>${booking.return_date}</td>
        <td>${booking.location}</td>
        <td>${booking.total_price} DH</td>
        <td>${booking.status ? booking.status : '-'}</td>
      `;
      row.addEventListener('click', () => showBookingDetailModal(booking));
      bookingsTableBody.appendChild(row);
    });
  }

  function fetchBookings(token) {
    fetch(`${BACKEND_URL}/api/bookings/`, {
      headers: {
        'Authorization': `Bearer ${token}`
      }
    })
    .then(res => {
      if (res.status === 401 || res.status === 403) throw new Error('Unauthorized');
      return res.json();
    })
    .then(bookings => {
      allBookings = bookings;
      renderBookings(bookings);
    })
    .catch(err => {
      if (err.message === 'Unauthorized') {
        localStorage.removeItem('access');
        localStorage.removeItem('refresh');
        window.location.href = 'signin-up.html';
      } else {
        messageDiv.textContent = 'Failed to load bookings.';
      }
    });
  }

  function showBookingDetailModal(booking) {
    const modal = document.getElementById('booking-detail-modal');
    const content = document.getElementById('booking-detail-content');
    content.innerHTML = `
      <p><strong>Booking ID:</strong> ${booking.id}</p>
      <p><strong>Vehicle:</strong> ${booking.vehicle_brand ? booking.vehicle_brand : (booking.vehicle && booking.vehicle.brand ? booking.vehicle.brand + ' ' + booking.vehicle.model : 'N/A')}</p>
      <p><strong>Pickup Date:</strong> ${booking.start_date}</p>
      <p><strong>Return Date:</strong> ${booking.return_date}</p>
      <p><strong>Location:</strong> ${booking.location}</p>
      <p><strong>Total Price:</strong> ${booking.total_price} DH</p>
      <p><strong>Status:</strong> ${booking.status ? booking.status : '-'}</p>
      <p><strong>Created:</strong> ${booking.created_at ? booking.created_at : '-'}</p>
      <p><strong>Updated:</strong> ${booking.updated_at ? booking.updated_at : '-'}</p>
    `;
    modal.style.display = 'block';
  }

  document.getElementById('close-detail-modal').onclick = function() {
    document.getElementById('booking-detail-modal').style.display = 'none';
  };

  window.onclick = function(event) {
    const modal = document.getElementById('booking-detail-modal');
    if (event.target === modal) {
      modal.style.display = 'none';
    }
  };

  function applyFilter() {
    const startDate = document.getElementById('filter-start-date').value;
    const endDate = document.getElementById('filter-end-date').value;
    const status = document.getElementById('filter-status').value;
    let filtered = allBookings;
    if (startDate) {
      filtered = filtered.filter(b => b.start_date >= startDate);
    }
    if (endDate) {
      filtered = filtered.filter(b => b.return_date <= endDate);
    }
    if (status) {
      filtered = filtered.filter(b => (b.status || '').toLowerCase() === status);
    }
    renderBookings(filtered);
  }
  document.getElementById('apply-filter-btn').onclick = applyFilter;

  // Main logic
  let token = localStorage.getItem('access');
  if (!token) {
    window.location.href = 'signin-up.html';
    return;
  }
  if (isTokenExpired(token)) {
    refreshAccessToken().then(newToken => {
      token = newToken;
      fetchBookings(token);
    }).catch(() => {
      localStorage.removeItem('access');
      localStorage.removeItem('refresh');
      window.location.href = 'signin-up.html';
    });
  } else {
    fetchBookings(token);
  }
}); 