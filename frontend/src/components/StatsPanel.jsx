import { useEffect, useState } from 'react';
import { BarChart2, MapPin, Star, Activity } from 'lucide-react';
import { api } from '../api';
import { CATEGORY_COLORS, CATEGORY_ICONS } from '../constants';

export default function StatsPanel() {
  const [stats, setStats] = useState(null);

  useEffect(() => {
    api.getStats().then(r => setStats(r.data)).catch(() => {});
  }, []);

  if (!stats) return (
    <div style={styles.loading}>
      <span style={styles.dot} />Loading stats...
    </div>
  );

  return (
    <div style={styles.wrap}>
      <div style={styles.cards}>
        <StatCard icon={<MapPin size={16} />} label="Total" value={stats.total} color="#00d4ff" />
        <StatCard icon={<Activity size={16} />} label="Active" value={stats.active} color="#10b981" />
        <StatCard icon={<Star size={16} />} label="Avg Rating" value={stats.avg_rating} color="#f59e0b" />
        <StatCard icon={<BarChart2 size={16} />} label="Types" value={stats.by_category?.length} color="#7c3aed" />
      </div>

      <div style={styles.section}>
        <p style={styles.sectionTitle}>By Category</p>
        {stats.by_category?.sort((a,b) => b.count - a.count).map(c => (
          <div key={c.category} style={styles.barRow}>
            <span style={styles.catLabel}>
              {CATEGORY_ICONS[c.category]} {c.category}
            </span>
            <div style={styles.barTrack}>
              <div style={{
                ...styles.barFill,
                width: `${(c.count / stats.total) * 100}%`,
                background: CATEGORY_COLORS[c.category] || '#64748b',
              }} />
            </div>
            <span style={styles.barCount}>{c.count}</span>
          </div>
        ))}
      </div>

      <div style={styles.section}>
        <p style={styles.sectionTitle}>By Status</p>
        <div style={styles.statusRow}>
          {stats.by_status?.map(s => (
            <div key={s.status} style={{
              ...styles.statusBadge,
              background: s.status === 'active' ? '#10b98122' : s.status === 'inactive' ? '#ef444422' : '#f59e0b22',
              color: s.status === 'active' ? '#10b981' : s.status === 'inactive' ? '#ef4444' : '#f59e0b',
              borderColor: s.status === 'active' ? '#10b98144' : s.status === 'inactive' ? '#ef444444' : '#f59e0b44',
            }}>
              {s.status} <strong>{s.count}</strong>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function StatCard({ icon, label, value, color }) {
  return (
    <div style={{ ...styles.card, borderColor: color + '33' }}>
      <div style={{ ...styles.cardIcon, color }}>{icon}</div>
      <div style={styles.cardVal} className="mono">{value ?? '–'}</div>
      <div style={styles.cardLabel}>{label}</div>
    </div>
  );
}

const styles = {
  wrap: { padding: '12px 16px 4px' },
  loading: { padding: '16px', color: '#64748b', display: 'flex', alignItems: 'center', gap: 8, fontSize: 13 },
  dot: { width: 6, height: 6, borderRadius: '50%', background: '#00d4ff', display: 'inline-block' },
  cards: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, marginBottom: 16 },
  card: {
    background: '#0f1929',
    border: '1px solid',
    borderRadius: 10,
    padding: '10px 12px',
    display: 'flex',
    flexDirection: 'column',
    gap: 2,
  },
  cardIcon: { marginBottom: 4 },
  cardVal: { fontSize: 22, fontWeight: 700, fontFamily: "'Space Mono', monospace", letterSpacing: -1 },
  cardLabel: { fontSize: 11, color: '#64748b', textTransform: 'uppercase', letterSpacing: 1 },
  section: { marginBottom: 16 },
  sectionTitle: { fontSize: 11, color: '#64748b', textTransform: 'uppercase', letterSpacing: 1, marginBottom: 8 },
  barRow: { display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6 },
  catLabel: { fontSize: 12, width: 100, flexShrink: 0, color: '#94a3b8' },
  barTrack: { flex: 1, height: 6, background: '#1e2d45', borderRadius: 3, overflow: 'hidden' },
  barFill: { height: '100%', borderRadius: 3, transition: 'width 0.6s ease' },
  barCount: { fontSize: 12, color: '#64748b', width: 36, textAlign: 'right', fontFamily: "'Space Mono', monospace" },
  statusRow: { display: 'flex', gap: 8, flexWrap: 'wrap' },
  statusBadge: {
    border: '1px solid',
    borderRadius: 20,
    padding: '4px 12px',
    fontSize: 12,
    display: 'flex',
    gap: 6,
    alignItems: 'center',
  },
};
