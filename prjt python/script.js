//menu
let menu= document.querySelector('.menu-icon');
let navbar = document.querySelector('.navbar')
menu.onclick = () =>{
    menu.classList.toggle("move");
    navbar.classList.toggle("open-menu");

};
window.onscroll=()=>{
    menu.classList.remove("move");
    navbar.classList.remove("open-menu");
}

// Fetch and render vehicles dynamically from Django API
function renderVehicles(vehicles) {
    const trendingContent = document.querySelector('.trending-content');
    trendingContent.innerHTML = '';
    vehicles.forEach(vehicle => {
        trendingContent.innerHTML += `
          <div class="trend-box vehicle-card" 
               data-id="${vehicle.id}" 
               data-brand="${vehicle.brand}" 
               data-model="${vehicle.model}" 
               data-type="${vehicle.type}" 
               data-price="${vehicle.price_per_day}" 
               data-image="${vehicle.image}">
            <h4>${vehicle.type}</h4>
            <img src="${vehicle.image}" alt="${vehicle.brand} ${vehicle.model}">
            <h3>${vehicle.brand} ${vehicle.model}</h3>
            <p>A partir de ${vehicle.price_per_day} DH/J</p>
            <button class="rent-btn">Rent Now</button>
          </div>
        `;
    });
    // Add event listeners to rent buttons
    document.querySelectorAll('.rent-btn').forEach(btn => {
        btn.addEventListener('click', function() {
            const card = this.closest('.vehicle-card');
            const vehicleId = card.getAttribute('data-id');
            sessionStorage.setItem('selectedVehicleId', vehicleId);
            window.location.href = 'checkout.html';
        });
    });
}

const BACKEND_URL = 'http://127.0.0.1:8000';

// Helper: Fetch current user from backend using JWT
function fetchCurrentUser() {
    const token = localStorage.getItem('access');
    if (!token) return Promise.resolve(null);
    return fetch(`${BACKEND_URL}/api/auth/users/me/`, {
        headers: { 'Authorization': `Bearer ${token}` }
    })
    .then(res => res.ok ? res.json() : null)
    .catch(() => null);
}

// Update navbar with backend user info
function updateNavbarUserStatus() {
    const navIcons = document.querySelector('.nav-icons');
    if (!navIcons) return;
    let userStatus = document.querySelector('.user-status');
    if (!userStatus) {
        userStatus = document.createElement('span');
        userStatus.className = 'user-status';
        navIcons.insertBefore(userStatus, navIcons.firstChild);
    }
    fetchCurrentUser().then(user => {
        if (user && user.username) {
            userStatus.innerHTML = `👤 ${user.username} <button id="logout-btn" style="margin-left:10px;">Logout</button>`;
            document.getElementById('logout-btn').onclick = function() {
                localStorage.removeItem('access');
                localStorage.removeItem('refresh');
                window.location.href = 'signin-up.html';
            };
        } else {
            userStatus.innerHTML = '<a href="signin-up.html"><i class="bx bx-user"></i></a>';
        }
    });
}

document.addEventListener('DOMContentLoaded', function() {
    updateNavbarUserStatus();
    // Fetch vehicles from API
    fetch(`${BACKEND_URL}/api/vehicles/`)
        .then(response => response.json())
        .then(vehicles => {
            renderVehicles(vehicles);
        });

    // Set today as minimum date for start date
    const today = new Date().toISOString().split('T')[0];
    const startDateInput = document.getElementById('start-date');
    const returnDateInput = document.getElementById('return-date');
    
    if (startDateInput && returnDateInput) {
        startDateInput.min = today;
        startDateInput.value = today;
        
        // Set start date + 1 day as minimum for return date
        const tomorrow = new Date();
        tomorrow.setDate(tomorrow.getDate() + 1);
        const tomorrowFormatted = tomorrow.toISOString().split('T')[0];
        returnDateInput.min = tomorrowFormatted;
        returnDateInput.value = tomorrowFormatted;
        
        // Update return date min value when start date changes
        startDateInput.addEventListener('change', function() {
            const selectedDate = new Date(this.value);
            selectedDate.setDate(selectedDate.getDate() + 1);
            const newMin = selectedDate.toISOString().split('T')[0];
            returnDateInput.min = newMin;
            
            // If current return date is before new minimum, update it
            if (returnDateInput.value < newMin) {
                returnDateInput.value = newMin;
            }
        });
    }
    
    // Search form handling
    const searchForm = document.getElementById('search-form');
    const searchBtn = document.getElementById('search-btn');
    
    if (searchBtn && searchForm) {
        searchBtn.addEventListener('click', function() {
            const locationInput = document.getElementById('location-input');
            const startDate = document.getElementById('start-date');
            const returnDate = document.getElementById('return-date');
            
            if (!locationInput.value) {
                alert('Please enter a location');
                return;
            }
            
            if (!startDate.value) {
                alert('Please select a start date');
                return;
            }
            
            if (!returnDate.value) {
                alert('Please select a return date');
                return;
            }
            
            // Scroll to vehicle section
            document.getElementById('trending').scrollIntoView({ behavior: 'smooth' });
        });
    }
});