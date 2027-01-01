
from django.contrib import admin
from django.urls import path
from rest_framework_simplejwt.views import TokenObtainPairView

from accounts.views import (
    SignupView,
    MeView,
    CustomerListCreateAPIView,
    CustomerDetailAPIView,
    AddCustomerVehicleAPIView,
    DeleteCustomerVehicleAPIView,
)

urlpatterns = [
    path("admin/", admin.site.urls),

    # Signup API
    path("api/signup/", SignupView.as_view()),

    # Login API
    path("api/login/", TokenObtainPairView.as_view()),

    # User Profile API
    path("api/me/", MeView.as_view()),

    # Customer List and Create API
    path(
        "api/customers/",
        CustomerListCreateAPIView.as_view(),
        name="customers"
    ),

    # Customer Details API
    path(
        "api/customers/<int:customer_id>/",
        CustomerDetailAPIView.as_view(),
        name="customer-detail"
    ),

    # Add Vehicle API
    path(
        "api/customers/<int:customer_id>/vehicles/",
        AddCustomerVehicleAPIView.as_view(),
        name="add-customer-vehicle"
    ),

    # Delete Vehicle API
    path(
        "api/vehicles/<int:vehicle_id>/",
        DeleteCustomerVehicleAPIView.as_view(),
        name="delete-customer-vehicle"
    ),
]
