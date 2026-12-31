from django.contrib.auth.models import User
from django.contrib.auth.password_validation import validate_password
from django.db import transaction
from rest_framework import serializers, generics
from .models import Profile


class SignupSerializer(serializers.Serializer):
    full_name = serializers.CharField(max_length=150)
    garage_name = serializers.CharField(max_length=150)
    email = serializers.EmailField(max_length=150)
    mobile = serializers.RegexField(r"^[6-9]\d{9}$")
    password = serializers.CharField(write_only=True, validators=[validate_password])

    def validate_email(self, value):
        value = value.lower()
        if User.objects.filter(username=value).exists():
            raise serializers.ValidationError("Email already registered hai")
        return value

    def validate_mobile(self, value):
        if Profile.objects.filter(mobile=value).exists():
            raise serializers.ValidationError("Mobile number already registered hai")
        return value

    @transaction.atomic
    def create(self, data):
        user = User.objects.create_user(
            username=data["email"], email=data["email"],
            password=data["password"], first_name=data["full_name"],
        )
        Profile.objects.create(
            user=user, garage_name=data["garage_name"], mobile=data["mobile"]
        )
        return user

    def to_representation(self, user):
        return {"full_name": user.first_name, "email": user.email}


class SignupView(generics.CreateAPIView):
    serializer_class = SignupSerializer

from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated


class MeView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        profile = Profile.objects.filter(user=request.user).first()
        return Response({
            "full_name": request.user.first_name,
            "garage_name": profile.garage_name if profile else "",
        })   