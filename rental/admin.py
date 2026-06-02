from django.contrib import admin
from .models import Vehicle, Booking

@admin.register(Vehicle)
class VehicleAdmin(admin.ModelAdmin):
    # Liste des colonnes affichées dans l'admin
    list_display = ('brand', 'model', 'price_per_day', 'is_available')
    # Ajoute une barre de recherche
    search_fields = ('brand', 'model')

@admin.register(Booking)
class BookingAdmin(admin.ModelAdmin):
    list_display = ('user', 'vehicle', 'start_date', 'end_date')
    # Ajoute un filtre sur le côté
    list_filter = ('start_date', 'vehicle')