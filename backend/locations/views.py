from rest_framework import viewsets, filters
from rest_framework.decorators import action
from rest_framework.response import Response
from django.db.models import Avg, Count, Q
from .models import Location
from .serializers import LocationSerializer, LocationGeoJSONSerializer


class LocationViewSet(viewsets.ModelViewSet):
    queryset = Location.objects.all()
    serializer_class = LocationSerializer
    filter_backends = [filters.SearchFilter, filters.OrderingFilter]
    search_fields = ['name', 'city', 'address', 'description']
    ordering_fields = ['name', 'rating', 'created_at', 'category']
    ordering = ['-created_at']

    def get_queryset(self):
        queryset = Location.objects.all()

        # Filter by category
        category = self.request.query_params.get('category')
        if category:
            queryset = queryset.filter(category=category)

        # Filter by status
        status = self.request.query_params.get('status')
        if status:
            queryset = queryset.filter(status=status)

        # Filter by city
        city = self.request.query_params.get('city')
        if city:
            queryset = queryset.filter(city__icontains=city)

        # Filter by min rating
        min_rating = self.request.query_params.get('min_rating')
        if min_rating:
            queryset = queryset.filter(rating__gte=float(min_rating))

        # Bounding box filter: ?bbox=minLng,minLat,maxLng,maxLat
        bbox = self.request.query_params.get('bbox')
        if bbox:
            try:
                min_lng, min_lat, max_lng, max_lat = map(float, bbox.split(','))
                queryset = queryset.filter(
                    longitude__gte=min_lng,
                    longitude__lte=max_lng,
                    latitude__gte=min_lat,
                    latitude__lte=max_lat,
                )
            except (ValueError, TypeError):
                pass

        return queryset

    @action(detail=False, methods=['get'])
    def geojson(self, request):
        """Return all locations as a GeoJSON FeatureCollection"""
        queryset = self.get_queryset()
        serializer = LocationGeoJSONSerializer(queryset, many=True)
        return Response({
            "type": "FeatureCollection",
            "features": serializer.data,
            "total": queryset.count(),
        })

    @action(detail=False, methods=['get'])
    def stats(self, request):
        """Return summary statistics"""
        qs = Location.objects.all()
        by_category = list(
            qs.values('category').annotate(count=Count('id'), avg_rating=Avg('rating'))
        )
        by_status = list(
            qs.values('status').annotate(count=Count('id'))
        )
        return Response({
            "total": qs.count(),
            "active": qs.filter(status='active').count(),
            "avg_rating": round(qs.aggregate(avg=Avg('rating'))['avg'] or 0, 2),
            "by_category": by_category,
            "by_status": by_status,
        })
