import { useState } from 'react';
import { X, MapPin } from 'lucide-react';
import { api } from '../api';
import { CATEGORIES } from '../constants';
import toast from 'react-hot-toast';

export default function AddLocationModal({ coords, onClose, onSaved }) {
  const [form, setForm] = useState({
    name: '', description: '', category: 'landmark', status: 'active',
    address: '', city: '', country: 'India', rating: 3.0,
    latitude: coords?.lat?.toFixed(6) || '',
    longitude: coords?.lng?.toFixed(6) || '',
  });
  const [saving, setSaving] = useState(false);

  const update = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const submit = async () => {
    if (!form.name || !form.latitude || !form.longitude) {
      toast.error('Name, latitude and longitude are required');
      return;
    }
    setSaving(true);
    try {
      await api.createLocation({ ...form, latitude: parseFloat(form.latitude), longitude: parseFloat(form.longitude) });
      toast.success('Location added!');
      onSaved();
      onClose();
    } catch {
      toast.error('Failed to save location');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div style={styles.overlay} onClick={onClose}>
      <div style={styles.modal} onClick={e => e.stopPropagation()}>
        <div style={styles.header}>
          <div style={styles.headerLeft}>
            <MapPin size={16} color="#00d4ff" />
            <h3 style={styles.title}>Add Location</h3>
          </div>
          <button style={styles.closeBtn} onClick={onClose}><X size={16} /></button>
        </div>

        <div style={styles.body}>
          <Row label="Name *">
            <input style={styles.input} value={form.name} onChange={e => update('name', e.target.value)} placeholder="Location name" />
          </Row>
          <Row label="Description">
            <textarea style={{ ...styles.input, height: 72, resize: 'none' }} value={form.description} onChange={e => update('description', e.target.value)} placeholder="Brief description" />
          </Row>
          <div style={styles.twoCol}>
            <Row label="Latitude *">
              <input style={styles.input} value={form.latitude} onChange={e => update('latitude', e.target.value)} placeholder="28.6139" />
            </Row>
            <Row label="Longitude *">
              <input style={styles.input} value={form.longitude} onChange={e => update('longitude', e.target.value)} placeholder="77.2090" />
            </Row>
          </div>
          <div style={styles.twoCol}>
            <Row label="Category">
              <select style={styles.input} value={form.category} onChange={e => update('category', e.target.value)}>
                {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
            </Row>
            <Row label="Status">
              <select style={styles.input} value={form.status} onChange={e => update('status', e.target.value)}>
                {['active','inactive','pending'].map(s => <option key={s} value={s}>{s}</option>)}
              </select>
            </Row>
          </div>
          <div style={styles.twoCol}>
            <Row label="City">
              <input style={styles.input} value={form.city} onChange={e => update('city', e.target.value)} placeholder="Mumbai" />
            </Row>
            <Row label="Rating">
              <input style={styles.input} type="number" min="0" max="5" step="0.1" value={form.rating} onChange={e => update('rating', e.target.value)} />
            </Row>
          </div>
          <Row label="Address">
            <input style={styles.input} value={form.address} onChange={e => update('address', e.target.value)} placeholder="Street address" />
          </Row>
        </div>

        <div style={styles.footer}>
          <button style={styles.cancelBtn} onClick={onClose}>Cancel</button>
          <button style={{ ...styles.saveBtn, opacity: saving ? 0.6 : 1 }} onClick={submit} disabled={saving}>
            {saving ? 'Saving...' : 'Save Location'}
          </button>
        </div>
      </div>
    </div>
  );
}

function Row({ label, children }) {
  return (
    <div style={{ marginBottom: 10 }}>
      <label style={{ fontSize: 11, color: '#64748b', textTransform: 'uppercase', letterSpacing: 1, display: 'block', marginBottom: 4 }}>{label}</label>
      {children}
    </div>
  );
}

const styles = {
  overlay: {
    position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.7)',
    display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000,
    backdropFilter: 'blur(4px)',
  },
  modal: {
    background: '#111827', border: '1px solid #1e2d45', borderRadius: 14,
    width: 480, maxWidth: '95vw', maxHeight: '90vh', display: 'flex', flexDirection: 'column',
    boxShadow: '0 40px 100px rgba(0,0,0,0.6)',
  },
  header: {
    display: 'flex', justifyContent: 'space-between', alignItems: 'center',
    padding: '16px 20px', borderBottom: '1px solid #1e2d45',
  },
  headerLeft: { display: 'flex', alignItems: 'center', gap: 8 },
  title: { fontSize: 15, fontWeight: 600, color: '#e2e8f0' },
  closeBtn: { background: 'none', border: 'none', color: '#64748b', cursor: 'pointer', padding: 4 },
  body: { padding: '16px 20px', overflowY: 'auto' },
  twoCol: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 },
  input: {
    width: '100%', background: '#0a0e1a', border: '1px solid #1e2d45',
    borderRadius: 8, padding: '8px 10px', color: '#e2e8f0', fontSize: 13,
    outline: 'none', fontFamily: 'inherit',
  },
  footer: {
    padding: '12px 20px', borderTop: '1px solid #1e2d45',
    display: 'flex', justifyContent: 'flex-end', gap: 8,
  },
  cancelBtn: {
    background: 'transparent', border: '1px solid #1e2d45', borderRadius: 8,
    color: '#64748b', padding: '8px 16px', fontSize: 13, cursor: 'pointer', fontFamily: 'inherit',
  },
  saveBtn: {
    background: '#00d4ff22', border: '1px solid #00d4ff44', borderRadius: 8,
    color: '#00d4ff', padding: '8px 20px', fontSize: 13, cursor: 'pointer', fontFamily: 'inherit',
    fontWeight: 600,
  },
};
