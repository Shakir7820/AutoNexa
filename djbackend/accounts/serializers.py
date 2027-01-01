
from rest_framework import serializers
from .models import Customer, Vehicle


class VehicleSerializer(serializers.ModelSerializer):

    class Meta:
        model = Vehicle
        fields = [
            "id",
            "vehicle_type",
            "registration_number",
            "brand",
            "model",
            "fuel_type",
            "manufacturing_year",
        ]


class CustomerSerializer(serializers.ModelSerializer):

    vehicles = VehicleSerializer(many=True)

    class Meta:
        model = Customer
        fields = [
            "id",
            "name",
            "mobile",
            "email",
            "address",
            "vehicles",
        ]

    def validate_vehicles(self, value):
        if not value:
            raise serializers.ValidationError(
                "At least one vehicle is required."
            )
        return value

    def create(self, validated_data):

        vehicles_data = validated_data.pop("vehicles")

        customer = Customer.objects.create(**validated_data)

        for vehicle_data in vehicles_data:
            Vehicle.objects.create(
                customer=customer,
                **vehicle_data
            )

        return customer
