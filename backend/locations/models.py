from django.db import models


CATEGORY_CHOICES = [
    ('restaurant', 'Restaurant'),
    ('hotel', 'Hotel'),
    ('hospital', 'Hospital'),
    ('school', 'School'),
    ('park', 'Park'),
    ('shop', 'Shop'),
    ('office', 'Office'),
    ('landmark', 'Landmark'),
]

STATUS_CHOICES = [
    ('active', 'Active'),
    ('inactive', 'Inactive'),
    ('pending', 'Pending'),
]


class Location(models.Model):
    name = models.CharField(max_length=200)
    description = models.TextField(blank=True)
    latitude = models.FloatField()
    longitude = models.FloatField()
    category = models.CharField(max_length=50, choices=CATEGORY_CHOICES, default='landmark')
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='active')
    address = models.CharField(max_length=300, blank=True)
    city = models.CharField(max_length=100, blank=True)
    country = models.CharField(max_length=100, default='India')
    rating = models.FloatField(default=0.0)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['-created_at']

    def __str__(self):
        return f"{self.name} ({self.category})"
