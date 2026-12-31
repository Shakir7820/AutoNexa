from django.contrib import admin
from django.urls import path
from rest_framework_simplejwt.views import TokenObtainPairView
from accounts.views import SignupView, MeView

urlpatterns = [
    path("admin/", admin.site.urls),
    path("api/signup/", SignupView.as_view()),
    path("api/login/", TokenObtainPairView.as_view()),
    path("api/me/", MeView.as_view()),
]