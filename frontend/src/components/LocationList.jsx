import { useState } from 'react';
import { MapPin, Star, ChevronRight } from 'lucide-react';
import { CATEGORY_COLORS, CATEGORY_ICONS, STATUS_COLORS } from '../constants';

export default function LocationList({ locations, selected, onSelect, loading }) {
  const [page, setPage] = useState(1);
  const PER_PAGE = 30;
  const paged = locations.slice(0, page * PER_PAGE);
  const hasMore = paged.length < locations.length;

  if (loading) return (
    <div style={styles.loading}>
      {[...Array(6)].map((_, i) => (
        <div key={i} style={{ ...styles.skeleton, opacity: 1 - i * 0.12 }} />
      ))}
    </div>
  );

  if (!locations.length) return (
    <div style={styles.empty}>
      <MapPin size={32} color="#1e2d45" />
      <p>No locations found</p>
      <span>Try adjusting your filters</span>
    </div>
  );

  return (
    <div style={styles.wrap}>
      {paged.map(loc => (
        <LocationCard
          key={loc.id}
          loc={loc}
          isSelected={selected?.id === loc.id}
          onClick={() => onSelect(loc)}
        />
      ))}
      {hasMore && (
        <button style={styles.loadMore} onClick={() => setPage(p => p + 1)}>
          Load more ({locations.length - paged.length} remaining)
        </button>
      )}
    </div>
  );
}

function LocationCard({ loc, isSelected, onClick }) {
  const color = CATEGORY_COLORS[loc.category] || '#64748b';
  return (
    <div
      style={{
        ...styles.card,
        borderColor: isSelected ? color + '88' : '#1e2d45',
        background: isSelected ? color + '11' : 'transparent',
      }}
      onClick={onClick}
    >
      <div style={{ ...styles.dot, background: color }} />
      <div style={styles.content}>
        <div style={styles.topRow}>
          <span style={styles.name}>{loc.name}</span>
          <ChevronRight size={12} color="#64748b" />
        </div>
        <div style={styles.meta}>
          <span style={{ ...styles.catBadge, color, borderColor: color + '44', background: color + '11' }}>
            {CATEGORY_ICONS[loc.category]} {loc.category}
          </span>
          <span style={{ ...styles.statusDot, background: STATUS_COLORS[loc.status] || '#64748b' }} />
          <span style={styles.city}>{loc.city}</span>
          <span style={styles.rating}>
            <Star size={10} fill="#f59e0b" stroke="none" />
            {loc.rating?.toFixed(1)}
          </span>
        </div>
      </div>
    </div>
  );
}

const styles = {
  wrap: { overflowY: 'auto', height: '100%', padding: '0 8px 16px' },
  loading: { padding: '8px 16px', display: 'flex', flexDirection: 'column', gap: 8 },
  skeleton: {
    height: 58, borderRadius: 8, background: 'linear-gradient(90deg, #111827 0%, #1a2235 50%, #111827 100%)',
    backgroundSize: '200% 100%', animation: 'shimmer 1.4s infinite',
  },
  empty: {
    display: 'flex', flexDirection: 'column', alignItems: 'center',
    justifyContent: 'center', height: 200, gap: 8, color: '#64748b',
  },
  card: {
    display: 'flex', alignItems: 'center', gap: 10,
    padding: '10px 12px', borderRadius: 8, border: '1px solid',
    cursor: 'pointer', transition: 'all 0.15s', marginBottom: 4,
  },
  dot: { width: 8, height: 8, borderRadius: '50%', flexShrink: 0 },
  content: { flex: 1, minWidth: 0 },
  topRow: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 },
  name: { fontSize: 13, fontWeight: 500, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', maxWidth: 200 },
  meta: { display: 'flex', alignItems: 'center', gap: 6 },
  catBadge: {
    fontSize: 10, border: '1px solid', borderRadius: 4,
    padding: '1px 6px', display: 'flex', alignItems: 'center', gap: 3,
  },
  statusDot: { width: 5, height: 5, borderRadius: '50%' },
  city: { fontSize: 11, color: '#64748b' },
  rating: {
    display: 'flex', alignItems: 'center', gap: 2,
    fontSize: 11, color: '#f59e0b', marginLeft: 'auto',
    fontFamily: "'Space Mono', monospace",
  },
  loadMore: {
    width: '100%', padding: '10px', background: '#0f1929',
    border: '1px dashed #1e2d45', borderRadius: 8, color: '#64748b',
    fontSize: 12, cursor: 'pointer', marginTop: 4,
  },
};
