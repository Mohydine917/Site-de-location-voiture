from django.db import models
from django.contrib.auth.models import User

# Create your models here.

class Vehicle(models.Model):
    TYPE_CHOICES = [
        ('Luxury', 'Luxury'),
        ('Regular', 'Regular'),
        ('SUV', 'SUV'),
        ('Sports', 'Sports'),
    ]
    brand = models.CharField(max_length=100)
    model = models.CharField(max_length=100)
    type = models.CharField(max_length=20, choices=TYPE_CHOICES)
    price_per_day = models.DecimalField(max_digits=10, decimal_places=2)
    image = models.URLField(blank=True)  # Or use ImageField if you want to handle uploads

    def __str__(self):
        return f"{self.brand} {self.model} ({self.type})"

class Booking(models.Model):
    STATUS_CHOICES = [
        ('active', 'Active'),
        ('cancelled', 'Cancelled'),
        ('completed', 'Completed'),
    ]
    user = models.ForeignKey(User, on_delete=models.SET_NULL, null=True, blank=True)
    vehicle = models.ForeignKey(Vehicle, on_delete=models.CASCADE)
    location = models.CharField(max_length=255)
    start_date = models.DateField()
    return_date = models.DateField()
    total_price = models.DecimalField(max_digits=10, decimal_places=2)
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='active')
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"Booking #{self.id} - {self.vehicle} ({self.status})"
