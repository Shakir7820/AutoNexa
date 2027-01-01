
from django.contrib.auth.models import User
from django.contrib.auth.password_validation import validate_password
from django.db import transaction

from rest_framework import serializers, generics, status
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated

from .models import Profile, Customer, Vehicle
from .serializers import CustomerSerializer, VehicleSerializer


# =====================================
# SIGNUP SERIALIZER
# =====================================

class SignupSerializer(serializers.Serializer):

    full_name = serializers.CharField(max_length=150)
    garage_name = serializers.CharField(max_length=150)
    email = serializers.EmailField(max_length=150)

    mobile = serializers.RegexField(r"^[6-9]\d{9}$")

    password = serializers.CharField(
        write_only=True,
        validators=[validate_password]
    )

    def validate_email(self, value):
        value = value.lower()

        if User.objects.filter(username=value).exists():
            raise serializers.ValidationError(
                "Email already registered hai"
            )

        return value

    def validate_mobile(self, value):
        if Profile.objects.filter(mobile=value).exists():
            raise serializers.ValidationError(
                "Mobile number already registered hai"
            )

        return value

    @transaction.atomic
    def create(self, data):

        user = User.objects.create_user(
            username=data["email"],
            email=data["email"],
            password=data["password"],
            first_name=data["full_name"],
        )

        Profile.objects.create(
            user=user,
            garage_name=data["garage_name"],
            mobile=data["mobile"]
        )

        return user

    def to_representation(self, user):
        return {
            "full_name": user.first_name,
            "email": user.email
        }


# =====================================
# SIGNUP API
# =====================================

class SignupView(generics.CreateAPIView):
    serializer_class = SignupSerializer


# =====================================
# USER PROFILE API
# =====================================

class MeView(APIView):

    permission_classes = [IsAuthenticated]

    def get(self, request):

        profile = Profile.objects.filter(
            user=request.user
        ).first()

        return Response({
            "full_name": request.user.first_name,
            "garage_name": profile.garage_name if profile else "",
        })


# =====================================
# CUSTOMER LIST AND CREATE API
# =====================================

class CustomerListCreateAPIView(APIView):

    permission_classes = [IsAuthenticated]

    # GET: Logged-in garage customers
    def get(self, request):

        profile = Profile.objects.filter(
            user=request.user
        ).first()

        if not profile:
            return Response(
                {"error": "Garage profile not found."},
                status=status.HTTP_400_BAD_REQUEST
            )

        customers = Customer.objects.filter(
            profile=profile
        ).prefetch_related("vehicles")

        serializer = CustomerSerializer(
            customers,
            many=True
        )

        return Response(serializer.data)

    # POST: Save customer and multiple vehicles
    @transaction.atomic
    def post(self, request):

        profile = Profile.objects.filter(
            user=request.user
        ).first()

        if not profile:
            return Response(
                {"error": "Garage profile not found."},
                status=status.HTTP_400_BAD_REQUEST
            )

        serializer = CustomerSerializer(
            data=request.data
        )

        if serializer.is_valid():

            serializer.save(profile=profile)

            return Response(
                serializer.data,
                status=status.HTTP_201_CREATED
            )

        return Response(
            serializer.errors,
            status=status.HTTP_400_BAD_REQUEST
        )


# =====================================
# CUSTOMER DETAILS API
# =====================================

class CustomerDetailAPIView(APIView):

    permission_classes = [IsAuthenticated]

    def get(self, request, customer_id):

        profile = Profile.objects.filter(
            user=request.user
        ).first()

        if not profile:
            return Response(
                {"error": "Garage profile not found."},
                status=status.HTTP_400_BAD_REQUEST
            )

        customer = Customer.objects.filter(
            id=customer_id,
            profile=profile
        ).prefetch_related("vehicles").first()

        if not customer:
            return Response(
                {"error": "Customer not found."},
                status=status.HTTP_404_NOT_FOUND
            )

        serializer = CustomerSerializer(customer)

        return Response(serializer.data)


# =====================================
# ADD VEHICLE API
# =====================================

class AddCustomerVehicleAPIView(APIView):

    permission_classes = [IsAuthenticated]

    @transaction.atomic
    def post(self, request, customer_id):

        profile = Profile.objects.filter(
            user=request.user
        ).first()

        if not profile:
            return Response(
                {"error": "Garage profile not found."},
                status=status.HTTP_400_BAD_REQUEST
            )

        customer = Customer.objects.filter(
            id=customer_id,
            profile=profile
        ).first()

        if not customer:
            return Response(
                {"error": "Customer not found."},
                status=status.HTTP_404_NOT_FOUND
            )

        serializer = VehicleSerializer(
            data=request.data
        )

        if serializer.is_valid():

            vehicle = serializer.save(customer=customer)

            return Response(
                VehicleSerializer(vehicle).data,
                status=status.HTTP_201_CREATED
            )

        return Response(
            serializer.errors,
            status=status.HTTP_400_BAD_REQUEST
        )


# =====================================
# DELETE VEHICLE API
# =====================================

class DeleteCustomerVehicleAPIView(APIView):

    permission_classes = [IsAuthenticated]

    @transaction.atomic
    def delete(self, request, vehicle_id):

        profile = Profile.objects.filter(
            user=request.user
        ).first()

        if not profile:
            return Response(
                {"error": "Garage profile not found."},
                status=status.HTTP_400_BAD_REQUEST
            )

        vehicle = Vehicle.objects.filter(
            id=vehicle_id,
            customer__profile=profile
        ).first()

        if not vehicle:
            return Response(
                {"error": "Vehicle not found."},
                status=status.HTTP_404_NOT_FOUND
            )

        vehicle.delete()

        return Response(
            {"message": "Vehicle deleted successfully."},
            status=status.HTTP_200_OK
        )
