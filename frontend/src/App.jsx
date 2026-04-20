import { useState, useEffect, useCallback, useRef } from 'react';
import { Toaster } from 'react-hot-toast';
import { Map, List, BarChart2, Plus, RefreshCw, Menu, X } from 'lucide-react';
import MapView from './components/MapView';
import FilterPanel from './components/FilterPanel';
import LocationList from './components/LocationList';
import StatsPanel from './components/StatsPanel';
import AddLocationModal from './components/AddLocationModal';
import { api } from './api';

const TABS = [
  { id: 'list', label: 'Locations', icon: List },
  { id: 'stats', label: 'Stats', icon: BarChart2 },
];

export default function App() {
  const [geojson, setGeojson] = useState(null);
  const [locations, setLocations] = useState([]);
  const [total, setTotal] = useState(0);
  const [selected, setSelected] = useState(null);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState('list');
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [addCoords, setAddCoords] = useState(null);
  const [filters, setFilters] = useState({ search: '', category: '', status: '', min_rating: '' });
  const debounceRef = useRef(null);

  const fetchData = useCallback(async (f) => {
    setLoading(true);
    try {
      const params = {};
      if (f.search) params.search = f.search;
      if (f.category) params.category = f.category;
      if (f.status) params.status = f.status;
      if (f.min_rating) params.min_rating = f.min_rating;
      params.page_size = 2000;

      const [geoRes, listRes] = await Promise.all([
        api.getGeoJSON(params),
        api.getLocations({ ...params, page_size: 200 }),
      ]);
      setGeojson(geoRes.data);
      setTotal(geoRes.data.total || 0);
      setLocations(listRes.data.results || listRes.data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => fetchData(filters), 350);
    return () => clearTimeout(debounceRef.current);
  }, [filters, fetchData]);

  return (
    <div style={styles.root}>
      <Toaster position="top-right" toastOptions={{
        style: { background: '#111827', color: '#e2e8f0', border: '1px solid #1e2d45' }
      }} />

      <header style={styles.header}>
        <div style={styles.headerLeft}>
          <button style={styles.menuBtn} onClick={() => setSidebarOpen(o => !o)}>
            {sidebarOpen ? <X size={18} /> : <Menu size={18} />}
          </button>
          <div style={styles.logo}>
            <Map size={18} color="#00d4ff" />
            <span style={styles.logoText}>Geo<span style={{ color: '#00d4ff' }}>Insights</span></span>
          </div>
        </div>
        <div style={styles.headerRight}>
          <span style={styles.badge}>{total.toLocaleString()} locations</span>
          <button style={styles.refreshBtn} onClick={() => fetchData(filters)}>
            <RefreshCw size={14} />
          </button>
          <button style={styles.addBtn} onClick={() => setAddCoords({ lat: 20.5937, lng: 78.9629 })}>
            <Plus size={14} /> Add Location
          </button>
        </div>
      </header>

      <div style={styles.body}>
        <aside style={{ ...styles.sidebar, transform: sidebarOpen ? 'translateX(0)' : 'translateX(-100%)' }}>
          <div style={styles.tabs}>
            {TABS.map(t => (
              <button
                key={t.id}
                style={{ ...styles.tabBtn, ...(tab === t.id ? styles.tabActive : {}) }}
                onClick={() => setTab(t.id)}
              >
                <t.icon size={13} />
                {t.label}
              </button>
            ))}
          </div>

          {tab === 'list' && (
            <>
              <FilterPanel filters={filters} setFilters={setFilters} total={total} />
              <div style={styles.listWrap}>
                <LocationList locations={locations} selected={selected} onSelect={setSelected} loading={loading} />
              </div>
            </>
          )}

          {tab === 'stats' && <StatsPanel />}
        </aside>

        <main style={styles.main}>
          <MapView
            geojson={geojson}
            selected={selected}
            onSelect={setSelected}
            onMapClick={(lngLat) => setAddCoords({ lat: lngLat.lat, lng: lngLat.lng })}
            filters={filters}
          />
        </main>
      </div>

      {addCoords && (
        <AddLocationModal
          coords={addCoords}
          onClose={() => setAddCoords(null)}
          onSaved={() => fetchData(filters)}
        />
      )}
    </div>
  );
}

const styles = {
  root: { display: 'flex', flexDirection: 'column', height: '100vh', background: '#0a0e1a', overflow: 'hidden' },
  header: {
    display: 'flex', alignItems: 'center', justifyContent: 'space-between',
    padding: '0 16px', height: 52, background: '#111827',
    borderBottom: '1px solid #1e2d45', flexShrink: 0, zIndex: 10,
  },
  headerLeft: { display: 'flex', alignItems: 'center', gap: 12 },
  menuBtn: { background: 'none', border: 'none', color: '#64748b', cursor: 'pointer', padding: 6, borderRadius: 6, display: 'flex', alignItems: 'center' },
  logo: { display: 'flex', alignItems: 'center', gap: 6 },
  logoText: { fontFamily: "'Space Mono', monospace", fontSize: 16, fontWeight: 700, color: '#e2e8f0' },
  headerRight: { display: 'flex', alignItems: 'center', gap: 8 },
  badge: { fontFamily: "'Space Mono', monospace", fontSize: 11, color: '#00d4ff', background: '#00d4ff11', border: '1px solid #00d4ff22', borderRadius: 20, padding: '3px 10px' },
  refreshBtn: { background: 'none', border: '1px solid #1e2d45', borderRadius: 6, color: '#64748b', cursor: 'pointer', padding: '5px 8px', display: 'flex', alignItems: 'center' },
  addBtn: { background: '#00d4ff18', border: '1px solid #00d4ff40', borderRadius: 8, color: '#00d4ff', padding: '6px 14px', fontSize: 12, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 5, fontFamily: 'inherit', fontWeight: 600 },
  body: { display: 'flex', flex: 1, overflow: 'hidden', position: 'relative' },
  sidebar: { width: 360, background: '#111827', borderRight: '1px solid #1e2d45', display: 'flex', flexDirection: 'column', transition: 'transform 0.25s ease', flexShrink: 0, zIndex: 5, overflow: 'hidden' },
  tabs: { display: 'flex', borderBottom: '1px solid #1e2d45', padding: '0 12px', gap: 4 },
  tabBtn: { display: 'flex', alignItems: 'center', gap: 5, padding: '10px 14px', background: 'none', border: 'none', color: '#64748b', fontSize: 12, cursor: 'pointer', borderBottom: '2px solid transparent', fontFamily: 'inherit', transition: 'all 0.15s' },
  tabActive: { color: '#00d4ff', borderBottomColor: '#00d4ff' },
  listWrap: { flex: 1, overflow: 'hidden', display: 'flex', flexDirection: 'column' },
  main: { flex: 1, position: 'relative', overflow: 'hidden' },
};
