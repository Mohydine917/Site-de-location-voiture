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

  // Get booking ID from localStorage
  const bookingId = localStorage.getItem('lastBookingId');
  const token = localStorage.getItem('access');
  const BACKEND_URL = 'http://127.0.0.1:8000';

  if (!bookingId || !token) {
    document.querySelector('.confirmation-container').innerHTML = `
      <div class="confirmation-card">
        <div class="confirmation-content" style="padding: 40px 20px; text-align: center;">
          <h2>No Order Found</h2>
          <p>We couldn't find any order information.</p>
          <a href="index.html" class="return-home" style="margin-top: 20px; display: inline-block;">Return to Home</a>
        </div>
      </div>
    `;
    return;
  }

  // Fetch booking details from backend
  fetch(`${BACKEND_URL}/api/bookings/${bookingId}/`, {
    headers: { 'Authorization': `Bearer ${token}` }
  })
    .then(res => res.ok ? res.json() : null)
    .then(orderDetails => {
      if (!orderDetails) {
        document.querySelector('.confirmation-container').innerHTML = `
          <div class="confirmation-card">
            <div class="confirmation-content" style="padding: 40px 20px; text-align: center;">
              <h2>No Order Found</h2>
              <p>We couldn't find any order information.</p>
              <a href="index.html" class="return-home" style="margin-top: 20px; display: inline-block;">Return to Home</a>
            </div>
          </div>
        `;
        return;
      }
      // Fill in confirmation details
      document.getElementById('order-id').textContent = orderDetails.id;
      // Fetch vehicle details for image and name
      fetch(`${BACKEND_URL}/api/vehicles/${orderDetails.vehicle}/`)
        .then(res => res.ok ? res.json() : null)
        .then(vehicle => {
          const vehicleImage = document.getElementById('vehicle-image');
          if (vehicleImage && vehicle && vehicle.image) {
            vehicleImage.innerHTML = `
              <img src="${vehicle.image}" alt="${vehicle.brand} ${vehicle.model}" style="max-width: 100%; height: auto;">
            `;
          }
          document.getElementById('vehicle-name').textContent = vehicle ? `${vehicle.brand} ${vehicle.model}` : '';
          document.getElementById('vehicle-type').textContent = vehicle ? vehicle.type : '';
        });
      // Booking details
      document.getElementById('pickup-date').textContent = orderDetails.start_date;
      document.getElementById('return-date').textContent = orderDetails.return_date;
      // Calculate duration
      const start = new Date(orderDetails.start_date);
      const end = new Date(orderDetails.return_date);
      const days = Math.ceil((end - start) / (1000 * 60 * 60 * 24)) || 1;
      document.getElementById('duration').textContent = `${days} day${days !== 1 ? 's' : ''}`;
      document.getElementById('location').textContent = orderDetails.location;
      document.getElementById('total-price').textContent = `${orderDetails.total_price} DH`;
      // Customer details (if available)
      // If you want to show the logged-in user's info, fetch /api/auth/users/me/
      fetch(`${BACKEND_URL}/api/auth/users/me/`, {
        headers: { 'Authorization': `Bearer ${token}` }
      })
        .then(res => res.ok ? res.json() : null)
        .then(user => {
          document.getElementById('customer-name').textContent = user ? user.username : '';
          document.getElementById('customer-email').textContent = user ? user.email : '';
          document.getElementById('customer-phone').textContent = '';
          document.getElementById('customer-address').textContent = '';
          document.getElementById('email-address').textContent = user ? user.email : '';
        });
    });
});
