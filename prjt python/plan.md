# Backend Plan for Car Rental Project (Django)

## 1. Project Setup
- Create a new Django project and app (e.g., `rental`).
- Set up a virtual environment and requirements file.

## 2. Database Models
- **User**: Use Django's built-in User model for authentication.
- **Vehicle**
  - id (AutoField)
  - brand
  - model
  - type (Luxury, Regular, etc.)
  - price_per_day
  - image (URL or ImageField)
- **Booking**
  - id (AutoField)
  - user (ForeignKey to User, nullable for guest bookings)
  - vehicle (ForeignKey)
  - location
  - start_date
  - return_date
  - total_price
  - status (active, cancelled, completed)
  - created_at

## 3. APIs (Django REST Framework)
- **Vehicles**
  - List all vehicles
  - Add/edit/delete vehicle (admin only)
- **Bookings**
  - Create booking (user/guest)
  - List bookings (user: own bookings, admin: all bookings)
  - Booking details
  - Cancel booking
- **Authentication**
  - User registration/login/logout
  - Admin login

## 4. Admin Dashboard
- Use Django admin for full management.
- Optionally, create custom API endpoints for dashboard stats (total vehicles, active bookings, revenue).

## 5. Frontend Integration
- Replace all `localStorage` and mock data with real API calls.
- Use AJAX/fetch to interact with Django backend for:
  - Vehicle listing
  - Booking creation
  - Admin actions

## 6. Payment Integration
- For now, mock payment processing (store payment info, but do not process real payments).
- Optionally, integrate with a payment gateway in the future.

## 7. Deployment
- Prepare for deployment (settings, static files, allowed hosts).
- Deploy to a platform (Heroku, PythonAnywhere, etc.).

## Next Steps
1. Initialize Django project and app.
2. Create models for Vehicle and Booking.
3. Set up Django REST Framework and create serializers/views for API endpoints.
4. Set up authentication (user and admin).
5. Test API endpoints with Postman or similar.
6. Update frontend to use backend APIs.
7. Document API endpoints and usage in the plan.md. 