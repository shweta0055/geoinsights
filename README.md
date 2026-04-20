# GeoInsights – Interactive Map Dashboard

A full-stack web app: React + Mapbox GL JS frontend, Django REST API backend.
Pre-loaded with 1,200 locations across Indian cities.

---

## Prerequisites
- Python 3.10+
- Node.js 18+
- npm

---

## Step 1 — Clone / Unzip the Project

```
unzip geoinsights.zip
cd geoinsights
```

---

## Step 2 — Backend Setup

```bash
cd backend

# Create virtual environment
python -m venv venv

# Activate (Mac/Linux)
source venv/bin/activate

# Activate (Windows)
venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Run migrations
python manage.py migrate

# Seed 1200 sample locations
python manage.py seed_data

# Start the API server
python manage.py runserver
```

Backend runs at: http://localhost:8000

### API Endpoints
| Endpoint | Description |
|---|---|
| GET /api/locations/ | List locations (paginated, filterable) |
| GET /api/locations/geojson/ | All locations as GeoJSON FeatureCollection |
| GET /api/locations/stats/ | Category/status statistics |
| POST /api/locations/ | Create a location |
| PUT /api/locations/:id/ | Update a location |
| DELETE /api/locations/:id/ | Delete a location |

**Query params supported**: `search`, `category`, `status`, `min_rating`, `city`, `bbox`

---

## Step 3 — Frontend Setup

Open a **new terminal**:

```bash
cd frontend

# Install dependencies
npm install

# Start dev server
npm run dev
```

Frontend runs at: http://localhost:5173

---

## Step 4 — Open the App

Go to http://localhost:5173 in your browser.

---

## Features
- **Map**: Mapbox GL JS dark-mode map with marker clustering
- **Filters**: Category chips, status filter, rating slider, search bar
- **GeoJSON**: All data served as GeoJSON from the API
- **Stats Panel**: Category breakdown bar chart, status counts
- **Add Location**: Double-click anywhere on the map
- **Performance**: 1000+ points with clustering (smooth at any zoom)
- **Sidebar**: Collapsible with location list + fly-to on click

---

## Switching to PostgreSQL (Optional)

In `backend/geoinsights_api/settings.py`, replace the DATABASES block:

```python
DATABASES = {
    'default': {
        'ENGINE': 'django.db.backends.postgresql',
        'NAME': 'geoinsights',
        'USER': 'postgres',
        'PASSWORD': 'yourpassword',
        'HOST': 'localhost',
        'PORT': '5432',
    }
}
```

Then: `pip install psycopg2-binary` and re-run migrations.

---

## Project Structure

```
geoinsights/
├── backend/
│   ├── geoinsights_api/       # Django project settings + URLs
│   ├── locations/             # App: models, views, serializers
│   │   └── management/commands/seed_data.py
│   ├── requirements.txt
│   └── manage.py
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── MapView.jsx        # Mapbox GL map
│   │   │   ├── FilterPanel.jsx    # Search + filters
│   │   │   ├── LocationList.jsx   # Sidebar list
│   │   │   ├── StatsPanel.jsx     # Stats dashboard
│   │   │   └── AddLocationModal.jsx
│   │   ├── App.jsx
│   │   ├── api.js             # Axios API calls
│   │   └── constants.js       # Colors, icons, categories
│   └── package.json
└── README.md
```
