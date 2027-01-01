
from django.conf import settings
from django.db import models


class Profile(models.Model):
    user = models.OneToOneField(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="profile"
    )
    garage_name = models.CharField(max_length=150)
    mobile = models.CharField(max_length=10, unique=True)

    def __str__(self):
        return self.garage_name


class Customer(models.Model):
    profile = models.ForeignKey(
        Profile,
        on_delete=models.CASCADE,
        related_name="customers"
    )
    name = models.CharField(max_length=150)
    mobile = models.CharField(max_length=15)
    email = models.EmailField(blank=True)
    address = models.TextField()

    def __str__(self):
        return self.name


class Vehicle(models.Model):
    customer = models.ForeignKey(
        Customer,
        on_delete=models.CASCADE,
        related_name="vehicles"
    )
    vehicle_type = models.CharField(max_length=50)
    registration_number = models.CharField(max_length=30)
    brand = models.CharField(max_length=100)
    model = models.CharField(max_length=100)
    fuel_type = models.CharField(max_length=30, blank=True)
    manufacturing_year = models.PositiveIntegerField(
        null=True,
        blank=True
    )

    def __str__(self):
        return self.registration_number
