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

  // Get order details from localStorage
  const orderDetails = JSON.parse(localStorage.getItem('currentOrder'));
  
  // If no order details, show error or redirect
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
  
  // Format dates for display
  const formatDate = (date) => {
    return new Date(date).toLocaleDateString();
  };
  
  // Fill in confirmation details
  document.getElementById('order-id').textContent = orderDetails.orderId;
  
  // Vehicle details - Fix the image display issue
  const vehicleImage = document.getElementById('vehicle-image');
  if (vehicleImage && orderDetails.booking.vehicleImage) {
    // Use the image path directly
    vehicleImage.innerHTML = `
      <img src="${orderDetails.booking.vehicleImage}" alt="${orderDetails.booking.vehicleBrand} ${orderDetails.booking.vehicleModel}" style="max-width: 100%; height: auto;">
    `;
    
    // Debug the image path
    console.log("Vehicle image path:", orderDetails.booking.vehicleImage);
  }

  document.getElementById('vehicle-name').textContent = `${orderDetails.booking.vehicleBrand} ${orderDetails.booking.vehicleModel}`;
  document.getElementById('vehicle-type').textContent = orderDetails.booking.vehicleType;

  // Booking details
  document.getElementById('pickup-date').textContent = formatDate(orderDetails.booking.startDate);
  document.getElementById('return-date').textContent = formatDate(orderDetails.booking.returnDate);
  document.getElementById('duration').textContent = `${orderDetails.days} day${orderDetails.days !== 1 ? 's' : ''}`;
  document.getElementById('location').textContent = orderDetails.booking.location;
  document.getElementById('total-price').textContent = `${orderDetails.totalPrice} DH`;

  // Customer details
  document.getElementById('customer-name').textContent = `${orderDetails.customer.firstName} ${orderDetails.customer.lastName}`;
  document.getElementById('customer-email').textContent = orderDetails.customer.email;
  document.getElementById('customer-phone').textContent = orderDetails.customer.phone;
  document.getElementById('customer-address').textContent = `${orderDetails.customer.address}, ${orderDetails.customer.city}, ${orderDetails.customer.zipCode}`;

  // Email confirmation
  document.getElementById('email-address').textContent = orderDetails.customer.email;
});
