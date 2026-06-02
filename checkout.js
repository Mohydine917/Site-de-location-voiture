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

  // Get booking details from localStorage
  const bookingDetails = JSON.parse(localStorage.getItem('bookingDetails'));
  
  // If no booking details, redirect to home page
  if (!bookingDetails) {
    alert('No booking found. Please select a vehicle first.');
    window.location.href = 'index.html';
    return;
  }
  
  // Format dates for display
  const formatDate = (date) => {
    return new Date(date).toLocaleDateString();
  };

  // Set initial values from bookingDetails
  const startDate = new Date(bookingDetails.startDate);
  const returnDate = new Date(bookingDetails.returnDate);
  
  // Set initial values for date inputs
  const pickupDateInput = document.getElementById('pickup-date-input');
  const returnDateInput = document.getElementById('return-date-input');
  
  // Format date for input fields (YYYY-MM-DD)
  const formatDateForInput = (date) => {
    const d = new Date(date);
    let month = '' + (d.getMonth() + 1);
    let day = '' + d.getDate();
    const year = d.getFullYear();
    
    if (month.length < 2) month = '0' + month;
    if (day.length < 2) day = '0' + day;
    
    return [year, month, day].join('-');
  };
  
  // Set min date for inputs (today)
  const today = formatDateForInput(new Date());
  pickupDateInput.min = today;
  returnDateInput.min = today;
  
  // Set initial values
  pickupDateInput.value = formatDateForInput(startDate);
  returnDateInput.value = formatDateForInput(returnDate);
  
  // Update display values
  document.getElementById('pickup-date').textContent = formatDate(startDate);
  document.getElementById('return-date').textContent = formatDate(returnDate);
  
  // Function to calculate days and update prices
  function updateDaysAndPrice() {
    const newStartDate = new Date(pickupDateInput.value);
    const newReturnDate = new Date(returnDateInput.value);
    
    // Ensure return date is not before start date
    if (newReturnDate < newStartDate) {
      alert('Return date cannot be before pickup date');
      returnDateInput.value = pickupDateInput.value;
      newReturnDate.setTime(newStartDate.getTime());
    }
    
    const diffTime = Math.abs(newReturnDate.getTime() - newStartDate.getTime());
    const days = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) || 1;
    const totalPrice = bookingDetails.vehiclePrice * days;
    
    // Update display
    document.getElementById('duration').textContent = `${days} day${days !== 1 ? 's' : ''}`;
    document.getElementById('total-price').textContent = `${totalPrice} DH`;
    document.getElementById('button-total').textContent = `Pay ${totalPrice} DH`;
    document.getElementById('pickup-date').textContent = formatDate(newStartDate);
    document.getElementById('return-date').textContent = formatDate(newReturnDate);
    
    // Save updated dates to bookingDetails
    bookingDetails.startDate = newStartDate.toISOString();
    bookingDetails.returnDate = newReturnDate.toISOString();
    localStorage.setItem('bookingDetails', JSON.stringify(bookingDetails));
    
    return { days, totalPrice };
  }
  
  // Initial calculation
  const { days, totalPrice } = updateDaysAndPrice();
  
  // Add event listeners for date changes
  pickupDateInput.addEventListener('change', function() {
    // Set minimum return date to be the pickup date
    returnDateInput.min = pickupDateInput.value;
    // If return date is now before pickup date, update it
    if (new Date(returnDateInput.value) < new Date(pickupDateInput.value)) {
      returnDateInput.value = pickupDateInput.value;
    }
    updateDaysAndPrice();
  });
  
  returnDateInput.addEventListener('change', updateDaysAndPrice);
  
  // Fix the image path handling
  let imagePath = bookingDetails.vehicleImage;
  
  // If the path starts with '/', make sure it's relative to the current directory
  if (imagePath.startsWith('/')) {
    imagePath = imagePath.substring(1); // Remove the leading slash
  }
  
  // Fill in order summary details
  const vehicleImageContainer = document.querySelector('.vehicle-image');
  if (vehicleImageContainer) {
    vehicleImageContainer.innerHTML = `
      <img src="${imagePath}" alt="${bookingDetails.vehicleBrand} ${bookingDetails.vehicleModel}">
    `;
    
    // Debug the image path in checkout
    console.log("Vehicle image path in checkout:", imagePath);
  }
  
  // Fill in vehicle details
  document.getElementById('vehicle-name').textContent = `${bookingDetails.vehicleBrand} ${bookingDetails.vehicleModel}`;
  document.getElementById('vehicle-type').textContent = bookingDetails.vehicleType;
  document.getElementById('price-per-day').textContent = `${bookingDetails.vehiclePrice} DH`;
  
  // Form submission handler
  const form = document.getElementById('checkout-form');
  if (form) {
    form.addEventListener('submit', function(e) {
      e.preventDefault();
      
      // Collect form data
      const formData = {
        firstName: document.getElementById('firstName').value,
        lastName: document.getElementById('lastName').value,
        email: document.getElementById('email').value,
        phone: document.getElementById('phone').value,
        address: document.getElementById('address').value,
        city: document.getElementById('city').value,
        zipCode: document.getElementById('zipCode').value,
        cardName: document.getElementById('cardName').value,
        cardNumber: document.getElementById('cardNumber').value,
        expiryDate: document.getElementById('expiryDate').value,
        cvv: document.getElementById('cvv').value
      };
      
      // Get final calculation before order creation
      const final = updateDaysAndPrice();
      
      // Create order object
      const orderDetails = {
        booking: {
          ...bookingDetails,
          vehicleImage: imagePath // Use the fixed image path
        },
        customer: formData,
        totalPrice: final.totalPrice,
        days: final.days,
        orderDate: new Date().toISOString(),
        orderId: `ORD-${Math.floor(Math.random() * 1000000)}`
      };
      
      // Debug complete order details
      console.log("Complete order details:", orderDetails);
      
      // Save order in localStorage
      const orders = JSON.parse(localStorage.getItem('orders') || '[]');
      orders.push(orderDetails);
      localStorage.setItem('orders', JSON.stringify(orders));
      
      // Clear booking details
      localStorage.removeItem('bookingDetails');
      
      // Store current order for confirmation page
      localStorage.setItem('currentOrder', JSON.stringify(orderDetails));
      
      // Show success toast
      showToast();
      
      // Redirect to confirmation page after toast display
      setTimeout(() => {
        window.location.href = 'confirmation.html';
      }, 3000);
    });
  }
  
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
