from rest_framework import serializers
from .models import Location


class LocationSerializer(serializers.ModelSerializer):
    class Meta:
        model = Location
        fields = '__all__'


class LocationGeoJSONSerializer(serializers.ModelSerializer):
    """Returns data in GeoJSON Feature format"""

    def to_representation(self, instance):
        return {
            "type": "Feature",
            "geometry": {
                "type": "Point",
                "coordinates": [instance.longitude, instance.latitude]
            },
            "properties": {
                "id": instance.id,
                "name": instance.name,
                "description": instance.description,
                "category": instance.category,
                "status": instance.status,
                "address": instance.address,
                "city": instance.city,
                "country": instance.country,
                "rating": instance.rating,
                "created_at": str(instance.created_at),
            }
        }

    class Meta:
        model = Location
        fields = '__all__'
