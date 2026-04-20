import random
from django.core.management.base import BaseCommand
from locations.models import Location

CITIES = [
    ("Mumbai", 19.0760, 72.8777),
    ("Delhi", 28.6139, 77.2090),
    ("Bangalore", 12.9716, 77.5946),
    ("Chennai", 13.0827, 80.2707),
    ("Hyderabad", 17.3850, 78.4867),
    ("Pune", 18.5204, 73.8567),
    ("Kolkata", 22.5726, 88.3639),
    ("Ahmedabad", 23.0225, 72.5714),
    ("Jaipur", 26.9124, 75.7873),
    ("Surat", 21.1702, 72.8311),
]

CATEGORIES = ['restaurant', 'hotel', 'hospital', 'school', 'park', 'shop', 'office', 'landmark']
STATUSES = ['active', 'active', 'active', 'inactive', 'pending']

NAMES = {
    'restaurant': ['Spice Garden', 'The Biryani House', 'Green Bowl', 'Masala Kitchen', 'The Curry Leaf', 'Urban Tadka', 'Street Bites', 'Royal Dine'],
    'hotel': ['Grand Palace', 'City Comfort', 'The Regency', 'Blue Sky Inn', 'Heritage Stay', 'Metro Suites', 'Sunrise Hotel', 'The Crown'],
    'hospital': ['Apollo Clinic', 'City Medical', 'LifeCare Center', 'MediPlus', 'Fortis Clinic', 'Care Hospital', 'Health First', 'Cure Well'],
    'school': ['Bright Future', 'DPS Branch', 'Kendriya Vidyalaya', 'Modern Academy', 'Oxford School', 'St. Mary\'s', 'Global Kids', 'Vision School'],
    'park': ['Central Park', 'Nehru Garden', 'Freedom Park', 'Rose Garden', 'Eco Park', 'Heritage Gardens', 'Riverside Walk', 'Kids Zone'],
    'shop': ['Big Bazaar', 'Fashion Street', 'Electronics Hub', 'Grocery Mart', 'Fashion Point', 'Daily Needs', 'Metro Mall', 'Style Zone'],
    'office': ['Tech Park', 'Business Hub', 'IT Complex', 'Corporate Tower', 'Innovation Center', 'Startup Hub', 'Commerce Center', 'Trade Plaza'],
    'landmark': ['Old Fort', 'Heritage Temple', 'Victory Column', 'City Gate', 'Museum Square', 'Clock Tower', 'Central Library', 'Art Gallery'],
}


class Command(BaseCommand):
    help = 'Seed database with 1000+ sample locations'

    def add_arguments(self, parser):
        parser.add_argument('--count', type=int, default=1200)

    def handle(self, *args, **options):
        count = options['count']
        Location.objects.all().delete()
        self.stdout.write(f'Seeding {count} locations...')

        locations = []
        for i in range(count):
            city_name, base_lat, base_lng = random.choice(CITIES)
            category = random.choice(CATEGORIES)
            name_list = NAMES[category]
            name = f"{random.choice(name_list)} {random.randint(1, 99)}"

            lat = base_lat + random.uniform(-0.15, 0.15)
            lng = base_lng + random.uniform(-0.15, 0.15)

            locations.append(Location(
                name=name,
                description=f"A {category} located in {city_name}. Serving the community since {random.randint(1990, 2023)}.",
                latitude=round(lat, 6),
                longitude=round(lng, 6),
                category=category,
                status=random.choice(STATUSES),
                address=f"{random.randint(1, 999)}, {random.choice(['MG Road', 'Ring Road', 'Main Street', 'Park Avenue', 'Lake View'])}",
                city=city_name,
                country='India',
                rating=round(random.uniform(1.0, 5.0), 1),
            ))

        Location.objects.bulk_create(locations, batch_size=200)
        self.stdout.write(self.style.SUCCESS(f'Successfully seeded {count} locations!'))
