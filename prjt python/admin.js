document.addEventListener('DOMContentLoaded', function() {
  // Menu toggle functionality
  let menu = document.querySelector('.menu-icon');
  let navbar = document.querySelector('.navbar');
  
  if (menu) {
    menu.onclick = () => {
      menu.classList.toggle("move");
      navbar.classList.toggle("open-menu");
    };
  }
  
  // Admin credentials - in a real application, this should be server-side
  const adminCredentials = {
    username: 'admin',
    password: 'admin123'
  };
  
  // DOM elements
  const loginContainer = document.getElementById('login-container');
  const loginForm = document.getElementById('login-form');
  const loginError = document.getElementById('login-error');
  const adminDashboard = document.getElementById('admin-dashboard');
  const adminName = document.getElementById('admin-name');
  const logoutBtn = document.getElementById('admin-logout');
  
  const totalVehiclesElement = document.getElementById('total-vehicles');
  const activeBookingsElement = document.getElementById('active-bookings');
  const totalRevenueElement = document.getElementById('total-revenue');
  
  const bookingsTableBody = document.getElementById('bookings-table-body');
  const vehiclesTableBody = document.getElementById('vehicles-table-body');
  const refreshBookingsBtn = document.getElementById('refresh-bookings');
  
  const addVehicleBtn = document.getElementById('add-vehicle-btn');
  const vehicleModal = document.getElementById('vehicle-modal');
  const bookingDetailsModal = document.getElementById('booking-details-modal');
  const vehicleForm = document.getElementById('vehicle-form');
  const modalTitle = document.getElementById('modal-title');
  
  // Check if the user is logged in
  checkLoginStatus();
  
  // Login form submission
  if (loginForm) {
    loginForm.addEventListener('submit', function(e) {
      e.preventDefault();
      const username = document.getElementById('username').value;
      const password = document.getElementById('password').value;
      fetch('http://127.0.0.1:8000/api/auth/jwt/create/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password })
      })
      .then(res => res.json())
      .then(data => {
        if (data.access && data.refresh) {
          localStorage.setItem('access', data.access);
          localStorage.setItem('refresh', data.refresh);
          localStorage.setItem('adminLoggedIn', 'true');
          localStorage.setItem('adminName', username);
          showDashboard();
        } else {
          loginError.textContent = 'Invalid username or password';
        }
      })
      .catch(() => {
        loginError.textContent = 'Login error. Please try again.';
      });
    });
  }
  
  // Logout functionality
  if (logoutBtn) {
    logoutBtn.addEventListener('click', function(e) {
      e.preventDefault();
      
      // Clear login status
      localStorage.removeItem('adminLoggedIn');
      localStorage.removeItem('adminName');
      
      // Show login form
      showLoginForm();
    });
  }
  
  // Refresh bookings button
  if (refreshBookingsBtn) {
    refreshBookingsBtn.addEventListener('click', loadBookings);
  }
  
  // Add vehicle button
  if (addVehicleBtn) {
    addVehicleBtn.addEventListener('click', function() {
      openVehicleModal();
    });
  }
  
  // Vehicle form submission
  if (vehicleForm) {
    vehicleForm.addEventListener('submit', function(e) {
      e.preventDefault();
      
      const vehicleId = document.getElementById('vehicle-id').value;
      const brand = document.getElementById('vehicle-brand').value;
      const model = document.getElementById('vehicle-model').value;
      const type = document.getElementById('vehicle-type').value;
      const price = document.getElementById('vehicle-price').value;
      const image = document.getElementById('vehicle-image').value;
      
      // Get existing vehicles
      const vehicles = JSON.parse(localStorage.getItem('adminVehicles') || '[]');
      
      if (vehicleId) {
        // Update existing vehicle
        const index = vehicles.findIndex(v => v.id === parseInt(vehicleId));
        if (index !== -1) {
          vehicles[index] = {
            id: parseInt(vehicleId),
            brand,
            model,
            type,
            price: parseInt(price),
            image
          };
        }
      } else {
        // Add new vehicle
        const newVehicle = {
          id: vehicles.length > 0 ? Math.max(...vehicles.map(v => v.id)) + 1 : 1,
          brand,
          model,
          type,
          price: parseInt(price),
          image
        };
        vehicles.push(newVehicle);
      }
      
      // Save to localStorage
      localStorage.setItem('adminVehicles', JSON.stringify(vehicles));
      
      // Close modal and refresh vehicles table
      closeVehicleModal();
      loadVehicles();
      updateStats();
    });
  }
  
  // Close modals
  document.querySelectorAll('.close-modal, .cancel-btn').forEach(function(el) {
    el.addEventListener('click', function() {
      closeVehicleModal();
      closeBookingDetailsModal();
    });
  });
  
  // Initialize the dashboard if logged in
  function checkLoginStatus() {
    const isLoggedIn = localStorage.getItem('adminLoggedIn') === 'true';
    
    if (isLoggedIn) {
      showDashboard();
    } else {
      showLoginForm();
    }
  }
  
  function showLoginForm() {
    loginContainer.classList.remove('hidden');
    adminDashboard.classList.add('hidden');
    loginError.textContent = '';
    
    // Reset form fields
    if (loginForm) {
      loginForm.reset();
    }
  }
  
  function showDashboard() {
    loginContainer.classList.add('hidden');
    adminDashboard.classList.remove('hidden');
    
    // Set admin name
    const name = localStorage.getItem('adminName');
    if (adminName && name) {
      adminName.textContent = name;
    }
    
    // Initialize dashboard data
    initializeDashboard();
    fetchAdminAnalytics();
  }
  
  function initializeDashboard() {
    // Initialize vehicle data if not exists
    if (!localStorage.getItem('adminVehicles')) {
      // Get vehicles from the trending section on the main page
      const initialVehicles = [
        { id: 1, brand: "Lexus", model: "LFA", type: "Luxury", price: 8000, image: "/8.png" },
        { id: 2, brand: "Mercedes", model: "AMG GT", type: "Luxury", price: 3000, image: "/3.png" },
        { id: 3, brand: "Mercedes", model: "4MATIC", type: "Luxury", price: 4500, image: "/2.png" },
        { id: 4, brand: "BMW", model: "X5 M", type: "Luxury", price: 2800, image: "/4.png" },
        { id: 5, brand: "Jeep", model: "WRANGLER", type: "Luxury", price: 4200, image: "/1.png" },
        { id: 6, brand: "AUDI", model: "RS Q8", type: "Luxury", price: 5000, image: "/7.png" },
        { id: 7, brand: "Alfa Romeo", model: "STELVIO", type: "Luxury", price: 1900, image: "/6.png" },
        { id: 8, brand: "Renault", model: "CLIO 5", type: "Regular", price: 500, image: "/9.png" },
        { id: 9, brand: "Renault", model: "CLIO 4", type: "Regular", price: 450, image: "/10.png" },
        { id: 10, brand: "Skoda", model: "OCTAVIA", type: "Regular", price: 700, image: "/11.png" },
        { id: 11, brand: "Dacia", model: "Sandero", type: "Regular", price: 500, image: "/12.png" }
      ];
      localStorage.setItem('adminVehicles', JSON.stringify(initialVehicles));
    }
    
    loadVehicles();
    loadBookings();
    updateStats();
  }
  
  function loadVehicles() {
    if (!vehiclesTableBody) return;
    const token = localStorage.getItem('access');
    fetch('http://127.0.0.1:8000/api/vehicles/', {
      headers: { 'Authorization': `Bearer ${token}` }
    })
      .then(res => res.json())
      .then(vehicles => {
        vehiclesTableBody.innerHTML = '';
        if (!Array.isArray(vehicles) || vehicles.length === 0) {
          vehiclesTableBody.innerHTML = `
            <tr class="empty-table">
              <td colspan="7">No vehicles found</td>
            </tr>
          `;
          return;
        }
        vehicles.forEach(function(vehicle) {
          const row = document.createElement('tr');
          row.innerHTML = `
            <td>${vehicle.id}</td>
            <td><img src="${vehicle.image}" alt="${vehicle.brand} ${vehicle.model}" class="table-vehicle-img"></td>
            <td>${vehicle.brand}</td>
            <td>${vehicle.model}</td>
            <td>${vehicle.type}</td>
            <td>${vehicle.price_per_day} DH</td>
            <td>
              <div class="action-buttons">
                <button class="action-btn edit-btn" data-id="${vehicle.id}" title="Edit">
                  <i class='bx bx-edit'></i>
                </button>
                <button class="action-btn delete-btn" data-id="${vehicle.id}" title="Delete">
                  <i class='bx bx-trash'></i>
                </button>
              </div>
            </td>
          `;
          vehiclesTableBody.appendChild(row);
        });
        addVehicleActionListeners();
      });
  }
  
  function loadBookings() {
    if (!bookingsTableBody) return;
    const token = localStorage.getItem('access');
    fetch('http://127.0.0.1:8000/api/bookings/', {
      headers: { 'Authorization': `Bearer ${token}` }
    })
      .then(res => res.json())
      .then(bookings => {
        bookingsTableBody.innerHTML = '';
        if (!Array.isArray(bookings) || bookings.length === 0) {
          bookingsTableBody.innerHTML = `
            <tr class="empty-table">
              <td colspan="8">No bookings found</td>
            </tr>
          `;
          return;
        }
        const formatDate = (dateString) => {
          return new Date(dateString).toLocaleDateString();
        };
        bookings.forEach(function(booking) {
          // Determine status
          let status = booking.status === 'completed' ? 'Completed' : 'Active';
          const statusClass = status === 'Completed' ? 'status-completed' : 'status-active';
          const row = document.createElement('tr');
          row.innerHTML = `
            <td>${booking.id}</td>
            <td>${booking.user || ''}</td>
            <td>${booking.vehicle && booking.vehicle.brand ? booking.vehicle.brand + ' ' + booking.vehicle.model : ''}</td>
            <td>${Math.ceil((new Date(booking.return_date) - new Date(booking.start_date)) / (1000 * 60 * 60 * 24))} days</td>
            <td>${formatDate(booking.start_date)}</td>
            <td>${booking.total_price} DH</td>
            <td><span class="status-badge ${statusClass}">${status}</span></td>
            <td>
              <div class="action-buttons">
                <button class="action-btn view-btn" data-id="${booking.id}" title="View Details">
                  <i class='bx bx-detail'></i>
                </button>
              </div>
            </td>
          `;
          bookingsTableBody.appendChild(row);
        });
        addBookingActionListeners();
      });
  }
  
  function updateStats() {
    // Get vehicles and orders
    const vehicles = JSON.parse(localStorage.getItem('adminVehicles') || '[]');
    const orders = JSON.parse(localStorage.getItem('orders') || '[]');
    
    // Calculate active bookings
    const today = new Date();
    const activeBookings = orders.filter(order => {
      const returnDate = new Date(order.booking.returnDate);
      return returnDate >= today;
    }).length;
    
    // Calculate total revenue
    const totalRevenue = orders.reduce((sum, order) => sum + order.totalPrice, 0);
    
    // Update stats in the DOM
    if (totalVehiclesElement) {
      totalVehiclesElement.textContent = vehicles.length;
    }
    
    if (activeBookingsElement) {
      activeBookingsElement.textContent = activeBookings;
    }
    
    if (totalRevenueElement) {
      totalRevenueElement.textContent = `${totalRevenue} DH`;
    }
  }
  
  function addVehicleActionListeners() {
    // Edit buttons
    document.querySelectorAll('.edit-btn').forEach(function(btn) {
      btn.addEventListener('click', function() {
        const vehicleId = this.getAttribute('data-id');
        editVehicle(vehicleId);
      });
    });
    
    // Delete buttons
    document.querySelectorAll('.delete-btn').forEach(function(btn) {
      btn.addEventListener('click', function() {
        const vehicleId = this.getAttribute('data-id');
        deleteVehicle(vehicleId);
      });
    });
  }
  
  function addBookingActionListeners() {
    // View buttons
    document.querySelectorAll('.view-btn').forEach(function(btn) {
      btn.addEventListener('click', function() {
        const orderId = this.getAttribute('data-id');
        viewBookingDetails(orderId);
      });
    });
  }
  
  function openVehicleModal(vehicle = null) {
    // Reset the form
    vehicleForm.reset();
    document.getElementById('vehicle-id').value = '';
    
    if (vehicle) {
      // Edit mode
      modalTitle.textContent = 'Edit Vehicle';
      document.getElementById('vehicle-id').value = vehicle.id;
      document.getElementById('vehicle-brand').value = vehicle.brand;
      document.getElementById('vehicle-model').value = vehicle.model;
      document.getElementById('vehicle-type').value = vehicle.type;
      document.getElementById('vehicle-price').value = vehicle.price;
      document.getElementById('vehicle-image').value = vehicle.image;
    } else {
      // Add mode
      modalTitle.textContent = 'Add New Vehicle';
    }
    
    // Show modal
    vehicleModal.style.display = 'block';
  }
  
  function closeVehicleModal() {
    vehicleModal.style.display = 'none';
  }
  
  function openBookingDetailsModal(bookingDetails) {
    const bookingDetailsContent = document.getElementById('booking-details-content');
    
    if (!bookingDetailsContent || !bookingDetails) return;
    
    const formatDate = (dateString) => {
      return new Date(dateString).toLocaleDateString();
    };
    
    // Populate booking details
    bookingDetailsContent.innerHTML = `
      <div class="details-grid">
        <div class="booking-detail-section">
          <h3>Order Information</h3>
          <div class="detail-item">
            <span class="detail-label">Order ID:</span>
            <span class="detail-value">${bookingDetails.orderId}</span>
          </div>
          <div class="detail-item">
            <span class="detail-label">Order Date:</span>
            <span class="detail-value">${formatDate(bookingDetails.orderDate)}</span>
          </div>
          <div class="detail-item">
            <span class="detail-label">Total Price:</span>
            <span class="detail-value">${bookingDetails.totalPrice} DH</span>
          </div>
        </div>
        
        <div class="booking-detail-section">
          <h3>Vehicle Information</h3>
          <div class="detail-item">
            <span class="detail-label">Vehicle:</span>
            <span class="detail-value">${bookingDetails.booking.vehicleBrand} ${bookingDetails.booking.vehicleModel}</span>
          </div>
          <div class="detail-item">
            <span class="detail-label">Type:</span>
            <span class="detail-value">${bookingDetails.booking.vehicleType}</span>
          </div>
          <div class="detail-item">
            <span class="detail-label">Price per Day:</span>
            <span class="detail-value">${bookingDetails.booking.vehiclePrice} DH</span>
          </div>
        </div>
      </div>
      
      <div class="details-grid">
        <div class="booking-detail-section">
          <h3>Booking Details</h3>
          <div class="detail-item">
            <span class="detail-label">Pickup Date:</span>
            <span class="detail-value">${formatDate(bookingDetails.booking.startDate)}</span>
          </div>
          <div class="detail-item">
            <span class="detail-label">Return Date:</span>
            <span class="detail-value">${formatDate(bookingDetails.booking.returnDate)}</span>
          </div>
          <div class="detail-item">
            <span class="detail-label">Duration:</span>
            <span class="detail-value">${bookingDetails.days} day${bookingDetails.days !== 1 ? 's' : ''}</span>
          </div>
          <div class="detail-item">
            <span class="detail-label">Location:</span>
            <span class="detail-value">${bookingDetails.booking.location}</span>
          </div>
        </div>
        
        <div class="booking-detail-section">
          <h3>Customer Information</h3>
          <div class="detail-item">
            <span class="detail-label">Name:</span>
            <span class="detail-value">${bookingDetails.customer.firstName} ${bookingDetails.customer.lastName}</span>
          </div>
          <div class="detail-item">
            <span class="detail-label">Email:</span>
            <span class="detail-value">${bookingDetails.customer.email}</span>
          </div>
          <div class="detail-item">
            <span class="detail-label">Phone:</span>
            <span class="detail-value">${bookingDetails.customer.phone}</span>
          </div>
          <div class="detail-item">
            <span class="detail-label">Address:</span>
            <span class="detail-value">${bookingDetails.customer.address}, ${bookingDetails.customer.city}, ${bookingDetails.customer.zipCode}</span>
          </div>
        </div>
      </div>
    `;
    
    // Show modal
    bookingDetailsModal.style.display = 'block';
  }
  
  function closeBookingDetailsModal() {
    bookingDetailsModal.style.display = 'none';
  }
  
  function editVehicle(vehicleId) {
    // Get vehicles from localStorage
    const vehicles = JSON.parse(localStorage.getItem('adminVehicles') || '[]');
    
    // Find the vehicle
    const vehicle = vehicles.find(v => v.id === parseInt(vehicleId));
    
    if (vehicle) {
      openVehicleModal(vehicle);
    }
  }
  
  function deleteVehicle(vehicleId) {
    // Confirm deletion
    if (!confirm('Are you sure you want to delete this vehicle?')) {
      return;
    }
    
    // Get vehicles from localStorage
    const vehicles = JSON.parse(localStorage.getItem('adminVehicles') || '[]');
    
    // Filter out the vehicle to delete
    const updatedVehicles = vehicles.filter(v => v.id !== parseInt(vehicleId));
    
    // Save back to localStorage
    localStorage.setItem('adminVehicles', JSON.stringify(updatedVehicles));
    
    // Refresh the vehicles table
    loadVehicles();
    updateStats();
  }
  
  function viewBookingDetails(orderId) {
    // Get orders from localStorage
    const orders = JSON.parse(localStorage.getItem('orders') || '[]');
    
    // Find the order
    const order = orders.find(o => o.orderId === orderId);
    
    if (order) {
      openBookingDetailsModal(order);
    }
  }
  
  let mostRentedChartInstance = null;
  function renderMostRentedChart(data) {
    const ctx = document.getElementById('mostRentedChart').getContext('2d');
    const labels = data.most_rented_vehicles.map(v => v.brand + ' ' + v.model);
    const counts = data.most_rented_vehicles.map(v => v.rent_count);
    if (mostRentedChartInstance) {
      mostRentedChartInstance.destroy();
    }
    mostRentedChartInstance = new Chart(ctx, {
      type: 'bar',
      data: {
        labels: labels,
        datasets: [{
          label: 'Most Rented Vehicles',
          data: counts,
          backgroundColor: 'rgba(54, 162, 235, 0.6)'
        }]
      },
      options: {
        responsive: true,
        plugins: { legend: { display: false } },
        scales: { y: { beginAtZero: true, precision: 0 } }
      }
    });
  }

  function fetchAdminAnalytics() {
    const token = localStorage.getItem('access');
    fetch('http://127.0.0.1:8000/api/admin/analytics/', {
      headers: { 'Authorization': `Bearer ${token}` }
    })
    .then(res => res.json())
    .then(data => {
      document.getElementById('total-revenue').textContent = data.total_revenue + ' DH';
      document.getElementById('total-bookings').textContent = data.total_bookings;
      document.getElementById('active-bookings').textContent = data.active_bookings;
      const mostRentedList = document.getElementById('most-rented-list');
      mostRentedList.innerHTML = '';
      data.most_rented_vehicles.forEach(v => {
        mostRentedList.innerHTML += `<li>${v.brand} ${v.model} (${v.rent_count} bookings)</li>`;
      });
      renderMostRentedChart(data);
    });
  }

  // Add admin logout button functionality
  window.onscroll = ()=>{
    menu.classList.remove("move");
    navbar.classList.remove("open-menu");
  };
});
