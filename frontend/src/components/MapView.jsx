import { useEffect, useRef, useCallback } from 'react';
import mapboxgl from 'mapbox-gl';
import { CATEGORY_COLORS, CATEGORY_ICONS, STATUS_COLORS, MAPBOX_TOKEN } from '../constants';

mapboxgl.accessToken = MAPBOX_TOKEN;

export default function MapView({ geojson, selected, onSelect, onMapClick, filters }) {
  const containerRef = useRef(null);
  const mapRef = useRef(null);
  const popupRef = useRef(null);
  const sourceLoaded = useRef(false);

  // Init map
  useEffect(() => {
    const map = new mapboxgl.Map({
      container: containerRef.current,
      style: 'mapbox://styles/mapbox/dark-v11',
      center: [78.9629, 20.5937],
      zoom: 4.5,
      antialias: true,
    });

    map.addControl(new mapboxgl.NavigationControl(), 'top-right');
    map.addControl(new mapboxgl.ScaleControl(), 'bottom-right');
    map.addControl(new mapboxgl.FullscreenControl(), 'top-right');

    popupRef.current = new mapboxgl.Popup({ closeButton: true, maxWidth: '280px' });

    map.on('load', () => {
      // Add empty source
      map.addSource('locations', {
        type: 'geojson',
        data: { type: 'FeatureCollection', features: [] },
        cluster: true,
        clusterMaxZoom: 12,
        clusterRadius: 50,
      });

      // Cluster circles
      map.addLayer({
        id: 'clusters',
        type: 'circle',
        source: 'locations',
        filter: ['has', 'point_count'],
        paint: {
          'circle-color': [
            'step', ['get', 'point_count'],
            '#00d4ff', 10, '#7c3aed', 50, '#f59e0b'
          ],
          'circle-radius': ['step', ['get', 'point_count'], 18, 10, 26, 50, 34],
          'circle-opacity': 0.85,
          'circle-stroke-width': 2,
          'circle-stroke-color': '#0a0e1a',
        },
      });

      // Cluster count label
      map.addLayer({
        id: 'cluster-count',
        type: 'symbol',
        source: 'locations',
        filter: ['has', 'point_count'],
        layout: {
          'text-field': '{point_count_abbreviated}',
          'text-font': ['DIN Offc Pro Medium', 'Arial Unicode MS Bold'],
          'text-size': 13,
        },
        paint: { 'text-color': '#0a0e1a' },
      });

      // Individual points
      map.addLayer({
        id: 'unclustered-point',
        type: 'circle',
        source: 'locations',
        filter: ['!', ['has', 'point_count']],
        paint: {
          'circle-color': [
            'match', ['get', 'category'],
            'restaurant', CATEGORY_COLORS.restaurant,
            'hotel', CATEGORY_COLORS.hotel,
            'hospital', CATEGORY_COLORS.hospital,
            'school', CATEGORY_COLORS.school,
            'park', CATEGORY_COLORS.park,
            'shop', CATEGORY_COLORS.shop,
            'office', CATEGORY_COLORS.office,
            'landmark', CATEGORY_COLORS.landmark,
            '#64748b'
          ],
          'circle-radius': ['interpolate', ['linear'], ['zoom'], 8, 5, 14, 10],
          'circle-stroke-width': 1.5,
          'circle-stroke-color': '#0a0e1a',
          'circle-opacity': [
            'match', ['get', 'status'],
            'active', 1, 'pending', 0.7, 0.4
          ],
        },
      });

      // Expand cluster on click
      map.on('click', 'clusters', (e) => {
        const features = map.queryRenderedFeatures(e.point, { layers: ['clusters'] });
        const clusterId = features[0].properties.cluster_id;
        map.getSource('locations').getClusterExpansionZoom(clusterId, (err, zoom) => {
          if (err) return;
          map.easeTo({ center: features[0].geometry.coordinates, zoom });
        });
      });

      // Point click → popup + callback
      map.on('click', 'unclustered-point', (e) => {
        const props = e.features[0].properties;
        const coords = e.features[0].geometry.coordinates.slice();
        const color = CATEGORY_COLORS[props.category] || '#64748b';
        const statusColor = STATUS_COLORS[props.status] || '#64748b';

        const html = `
          <div style="padding:14px 16px; font-family:'DM Sans',sans-serif; color:#e2e8f0;">
            <div style="display:flex;align-items:center;gap:8px;margin-bottom:8px;">
              <div style="width:10px;height:10px;border-radius:50%;background:${color};flex-shrink:0"></div>
              <strong style="font-size:14px;color:#f1f5f9">${props.name}</strong>
            </div>
            <div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:8px;">
              <span style="background:${color}22;color:${color};border:1px solid ${color}44;border-radius:4px;padding:2px 8px;font-size:11px;">
                ${CATEGORY_ICONS[props.category] || ''} ${props.category}
              </span>
              <span style="background:${statusColor}22;color:${statusColor};border:1px solid ${statusColor}44;border-radius:4px;padding:2px 8px;font-size:11px;">
                ${props.status}
              </span>
            </div>
            ${props.city ? `<div style="font-size:12px;color:#94a3b8;margin-bottom:4px;">📍 ${props.city}, ${props.country}</div>` : ''}
            ${props.address ? `<div style="font-size:12px;color:#64748b;margin-bottom:4px;">${props.address}</div>` : ''}
            ${props.description ? `<div style="font-size:12px;color:#64748b;margin-bottom:6px;">${props.description}</div>` : ''}
            <div style="display:flex;align-items:center;gap:4px;font-size:12px;color:#f59e0b;font-family:'Space Mono',monospace;">
              ★ ${parseFloat(props.rating || 0).toFixed(1)}
            </div>
          </div>`;

        popupRef.current.setLngLat(coords).setHTML(html).addTo(map);
        onSelect(props);
      });

      // Double-click on empty map → add location
      map.on('dblclick', (e) => {
        const features = map.queryRenderedFeatures(e.point, { layers: ['unclustered-point', 'clusters'] });
        if (!features.length) onMapClick(e.lngLat);
      });

      // Cursors
      map.on('mouseenter', 'clusters', () => (map.getCanvas().style.cursor = 'pointer'));
      map.on('mouseleave', 'clusters', () => (map.getCanvas().style.cursor = ''));
      map.on('mouseenter', 'unclustered-point', () => (map.getCanvas().style.cursor = 'pointer'));
      map.on('mouseleave', 'unclustered-point', () => (map.getCanvas().style.cursor = ''));

      sourceLoaded.current = true;
      mapRef.current = map;
    });

    mapRef.current = map;
    return () => map.remove();
  }, []);

  // Update GeoJSON source
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !geojson) return;
    const tryUpdate = () => {
      const src = map.getSource('locations');
      if (src) src.setData(geojson);
      else setTimeout(tryUpdate, 200);
    };
    tryUpdate();
  }, [geojson]);

  // Fly to selected
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !selected) return;
    const lng = selected.longitude ?? selected.properties?.longitude;
    const lat = selected.latitude ?? selected.properties?.latitude;
    if (lng && lat) {
      map.flyTo({ center: [parseFloat(lng), parseFloat(lat)], zoom: 14, speed: 1.4 });
    }
  }, [selected]);

  return (
    <div style={{ position: 'relative', width: '100%', height: '100%' }}>
      <div ref={containerRef} style={{ width: '100%', height: '100%' }} />
      <div style={styles.legend}>
        <p style={styles.legendTitle}>Categories</p>
        {Object.entries(CATEGORY_COLORS).map(([cat, color]) => (
          <div key={cat} style={styles.legendItem}>
            <span style={{ ...styles.legendDot, background: color }} />
            <span style={styles.legendLabel}>{CATEGORY_ICONS[cat]} {cat}</span>
          </div>
        ))}
      </div>
      <div style={styles.hint}>Double-click map to add location</div>
    </div>
  );
}

const styles = {
  legend: {
    position: 'absolute', bottom: 40, left: 16,
    background: 'rgba(10,14,26,0.92)', border: '1px solid #1e2d45',
    borderRadius: 10, padding: '10px 12px',
    backdropFilter: 'blur(8px)',
  },
  legendTitle: { fontSize: 10, color: '#64748b', textTransform: 'uppercase', letterSpacing: 1, marginBottom: 6 },
  legendItem: { display: 'flex', alignItems: 'center', gap: 6, marginBottom: 3 },
  legendDot: { width: 8, height: 8, borderRadius: '50%', flexShrink: 0 },
  legendLabel: { fontSize: 11, color: '#94a3b8' },
  hint: {
    position: 'absolute', bottom: 10, left: '50%', transform: 'translateX(-50%)',
    background: 'rgba(10,14,26,0.8)', border: '1px solid #1e2d45',
    borderRadius: 20, padding: '4px 14px', fontSize: 11, color: '#64748b',
    backdropFilter: 'blur(4px)', pointerEvents: 'none',
  },
};
