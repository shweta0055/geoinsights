import { Search, X, SlidersHorizontal } from 'lucide-react';
import { CATEGORIES, CATEGORY_COLORS, CATEGORY_ICONS } from '../constants';

export default function FilterPanel({ filters, setFilters, total }) {
  const update = (key, val) => setFilters(f => ({ ...f, [key]: val }));
  const clear = () => setFilters({ search: '', category: '', status: '', min_rating: '' });
  const hasFilters = filters.search || filters.category || filters.status || filters.min_rating;

  return (
    <div style={styles.wrap}>
      <div style={styles.header}>
        <div style={styles.headerLeft}>
          <SlidersHorizontal size={14} color="#00d4ff" />
          <span style={styles.title}>Filters</span>
        </div>
        <div style={styles.headerRight}>
          <span style={styles.count}>{total} results</span>
          {hasFilters && (
            <button style={styles.clearBtn} onClick={clear}>
              <X size={12} /> clear
            </button>
          )}
        </div>
      </div>

      {/* Search */}
      <div style={styles.searchWrap}>
        <Search size={14} style={styles.searchIcon} />
        <input
          style={styles.searchInput}
          placeholder="Search name, city, address..."
          value={filters.search}
          onChange={e => update('search', e.target.value)}
        />
        {filters.search && (
          <button style={styles.clearX} onClick={() => update('search', '')}>
            <X size={12} />
          </button>
        )}
      </div>

      {/* Category chips */}
      <div style={styles.chipSection}>
        <p style={styles.label}>Category</p>
        <div style={styles.chips}>
          {CATEGORIES.map(cat => (
            <button
              key={cat}
              style={{
                ...styles.chip,
                background: filters.category === cat ? CATEGORY_COLORS[cat] + '33' : 'transparent',
                borderColor: filters.category === cat ? CATEGORY_COLORS[cat] : '#1e2d45',
                color: filters.category === cat ? CATEGORY_COLORS[cat] : '#64748b',
              }}
              onClick={() => update('category', filters.category === cat ? '' : cat)}
            >
              {CATEGORY_ICONS[cat]} {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Status */}
      <div style={styles.chipSection}>
        <p style={styles.label}>Status</p>
        <div style={styles.chips}>
          {['active', 'inactive', 'pending'].map(s => {
            const c = s === 'active' ? '#10b981' : s === 'inactive' ? '#ef4444' : '#f59e0b';
            return (
              <button
                key={s}
                style={{
                  ...styles.chip,
                  background: filters.status === s ? c + '22' : 'transparent',
                  borderColor: filters.status === s ? c : '#1e2d45',
                  color: filters.status === s ? c : '#64748b',
                }}
                onClick={() => update('status', filters.status === s ? '' : s)}
              >
                <span style={{ width: 6, height: 6, borderRadius: '50%', background: c, display: 'inline-block' }} />
                {s}
              </button>
            );
          })}
        </div>
      </div>

      {/* Min rating */}
      <div style={styles.chipSection}>
        <p style={styles.label}>Min Rating: <strong style={{ color: '#f59e0b' }}>{filters.min_rating || 'Any'}</strong></p>
        <input
          type="range" min="0" max="5" step="0.5"
          value={filters.min_rating || 0}
          onChange={e => update('min_rating', e.target.value === '0' ? '' : e.target.value)}
          style={styles.slider}
        />
        <div style={styles.sliderLabels}>
          {[0,1,2,3,4,5].map(n => <span key={n}>{n}★</span>)}
        </div>
      </div>
    </div>
  );
}

const styles = {
  wrap: { padding: '4px 16px 12px' },
  header: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  headerLeft: { display: 'flex', alignItems: 'center', gap: 6 },
  title: { fontSize: 12, textTransform: 'uppercase', letterSpacing: 1, color: '#94a3b8', fontWeight: 600 },
  headerRight: { display: 'flex', alignItems: 'center', gap: 8 },
  count: { fontSize: 11, color: '#64748b', fontFamily: "'Space Mono', monospace" },
  clearBtn: {
    display: 'flex', alignItems: 'center', gap: 3,
    background: '#ef444422', border: '1px solid #ef444433',
    color: '#ef4444', borderRadius: 4, padding: '2px 8px', fontSize: 11, cursor: 'pointer',
  },
  searchWrap: { position: 'relative', marginBottom: 14 },
  searchIcon: { position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', color: '#64748b' },
  searchInput: {
    width: '100%', background: '#0f1929', border: '1px solid #1e2d45',
    borderRadius: 8, padding: '8px 32px 8px 32px', color: '#e2e8f0',
    fontSize: 13, outline: 'none', fontFamily: 'inherit',
    transition: 'border-color 0.2s',
  },
  clearX: {
    position: 'absolute', right: 8, top: '50%', transform: 'translateY(-50%)',
    background: 'none', border: 'none', color: '#64748b', cursor: 'pointer', padding: 4,
  },
  chipSection: { marginBottom: 14 },
  label: { fontSize: 11, color: '#64748b', textTransform: 'uppercase', letterSpacing: 1, marginBottom: 6 },
  chips: { display: 'flex', flexWrap: 'wrap', gap: 6 },
  chip: {
    border: '1px solid', borderRadius: 20, padding: '4px 10px',
    fontSize: 11, cursor: 'pointer', transition: 'all 0.15s',
    display: 'flex', alignItems: 'center', gap: 4, fontFamily: 'inherit',
  },
  slider: { width: '100%', accentColor: '#f59e0b', cursor: 'pointer', marginTop: 4 },
  sliderLabels: {
    display: 'flex', justifyContent: 'space-between',
    fontSize: 10, color: '#64748b', marginTop: 2,
  },
};
