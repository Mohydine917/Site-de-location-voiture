document.addEventListener('DOMContentLoaded', function() {
  // Menu toggle functionality from your main script
  let menu = document.querySelector('.menu-icon');
  let navbar = document.querySelector('.navbar')
  
  if (menu) {
    menu.onclick = () => {
      menu.classList.toggle("move");
      navbar.classList.toggle("open-menu");
    };
  }

  // Get selected vehicle ID from sessionStorage
  const vehicleId = sessionStorage.getItem('selectedVehicleId');
  if (!vehicleId) {
    // alert('No vehicle selected. Please select a vehicle first.');
    window.location.href = 'index.html';
    return;
  }

  const BACKEND_URL = 'http://127.0.0.1:8000';

  // Fetch vehicle details from backend
  fetch(`${BACKEND_URL}/api/vehicles/${vehicleId}/`)
    .then(res => res.json())
    .then(vehicle => {
      // Fill in order summary details
      const vehicleImageContainer = document.querySelector('.vehicle-image');
      if (vehicleImageContainer) {
        vehicleImageContainer.innerHTML = `
          <img src="${vehicle.image}" alt="${vehicle.brand} ${vehicle.model}">
        `;
      }
      document.getElementById('vehicle-name').textContent = `${vehicle.brand} ${vehicle.model}`;
      document.getElementById('vehicle-type').textContent = vehicle.type;
      document.getElementById('price-per-day').textContent = `${vehicle.price_per_day} DH`;

      // Set up date pickers and price calculation
      const pickupDateInput = document.getElementById('pickup-date-input');
      const returnDateInput = document.getElementById('return-date-input');
      const today = new Date().toISOString().split('T')[0];
      pickupDateInput.min = today;
      returnDateInput.min = today;
      pickupDateInput.value = today;
      const tomorrow = new Date();
      tomorrow.setDate(tomorrow.getDate() + 1);
      returnDateInput.value = tomorrow.toISOString().split('T')[0];

      function updateDaysAndPrice() {
        const newStartDate = new Date(pickupDateInput.value);
        const newReturnDate = new Date(returnDateInput.value);
        if (newReturnDate < newStartDate) {
          alert('Return date cannot be before pickup date');
          returnDateInput.value = pickupDateInput.value;
          newReturnDate.setTime(newStartDate.getTime());
        }
        const diffTime = Math.abs(newReturnDate.getTime() - newStartDate.getTime());
        const days = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) || 1;
        const totalPrice = vehicle.price_per_day * days;
        document.getElementById('duration').textContent = `${days} day${days !== 1 ? 's' : ''}`;
        document.getElementById('total-price').textContent = `${totalPrice} DH`;
        document.getElementById('button-total').textContent = `Pay ${totalPrice} DH`;
        document.getElementById('pickup-date').textContent = pickupDateInput.value;
        document.getElementById('return-date').textContent = returnDateInput.value;
        return { days, totalPrice };
      }
      updateDaysAndPrice();
      pickupDateInput.addEventListener('change', function() {
        returnDateInput.min = pickupDateInput.value;
        if (new Date(returnDateInput.value) < new Date(pickupDateInput.value)) {
          returnDateInput.value = pickupDateInput.value;
        }
        updateDaysAndPrice();
      });
      returnDateInput.addEventListener('change', updateDaysAndPrice);

      // Handle booking form submit
      const bookingForm = document.getElementById('checkout-form');
      if (bookingForm) {
        bookingForm.addEventListener('submit', function(e) {
          e.preventDefault();
          // Collect form data
          const location = document.getElementById('city').value;
          const start_date = pickupDateInput.value;
          const return_date = returnDateInput.value;
          const { totalPrice } = updateDaysAndPrice();
          // Prepare booking data
          const bookingData = {
            vehicle: vehicle.id,
            location,
            start_date,
            return_date,
            total_price: totalPrice
          };
          let token = localStorage.getItem('access');
          if (!token) {
            // alert('You must be logged in to book.');
            window.location.href = 'signin-up.html';
            return;
          }
          // Check if token is expired
          if (isTokenExpired(token)) {
            refreshAccessToken().then(newToken => {
              token = newToken;
              return makeBookingRequest(token, bookingData);
            }).catch(() => {
              // alert('Session expired. Please log in again.');
              localStorage.removeItem('access');
              localStorage.removeItem('refresh');
              window.location.href = 'signin-up.html';
            });
          } else {
            makeBookingRequest(token, bookingData);
          }
        });
      }
    });

  // Toast functionality
  const toast = document.getElementById('toast');
  const closeIcon = document.querySelector('.toast-close');
  
  function showToast() {
    toast.classList.add('active');
    
    // Auto close after 5 seconds
    setTimeout(() => {
      toast.classList.remove('active');
    }, 5000);
  }
  
  if (closeIcon) {
    closeIcon.addEventListener('click', () => {
      toast.classList.remove('active');
    });
  }
});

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
  return fetch('http://127.0.0.1:8000/api/auth/jwt/refresh/', {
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

function makeBookingRequest(token, bookingData) {
  fetch('http://127.0.0.1:8000/api/bookings/', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`
    },
    body: JSON.stringify(bookingData)
  })
  .then(res => {
    if (!res.ok) throw new Error('Booking failed');
    return res.json();
  })
  .then(data => {
    // Save booking ID for confirmation page
    localStorage.setItem('lastBookingId', data.id);
    // alert('Booking successful!');
    window.location.href = 'confirmation.html';
  })
  .catch(err => {
    // alert('Booking failed: ' + err.message);
    console.error('Booking failed:', err.message);
  });
}
