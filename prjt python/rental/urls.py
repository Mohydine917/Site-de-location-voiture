from django.urls import path
from . import views

urlpatterns = [
    path('vehicles/', views.VehicleListCreateView.as_view(), name='vehicle-list-create'),
    path('vehicles/<int:pk>/', views.VehicleRetrieveUpdateDestroyView.as_view(), name='vehicle-detail'),
    path('bookings/', views.BookingListCreateView.as_view(), name='booking-list-create'),
    path('bookings/<int:pk>/', views.BookingRetrieveUpdateDestroyView.as_view(), name='booking-detail'),
    path('bookings/history/', views.BookingHistoryView.as_view(), name='booking-history'),
    path('admin/analytics/', views.admin_analytics, name='admin-analytics'),
] 