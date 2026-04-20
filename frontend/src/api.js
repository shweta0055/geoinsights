import axios from 'axios';

const BASE = 'http://localhost:8000/api';

export const api = {
  getLocations: (params = {}) => axios.get(`${BASE}/locations/`, { params }),
  getGeoJSON: (params = {}) => axios.get(`${BASE}/locations/geojson/`, { params }),
  getStats: () => axios.get(`${BASE}/locations/stats/`),
  getLocation: (id) => axios.get(`${BASE}/locations/${id}/`),
  createLocation: (data) => axios.post(`${BASE}/locations/`, data),
  updateLocation: (id, data) => axios.put(`${BASE}/locations/${id}/`, data),
  deleteLocation: (id) => axios.delete(`${BASE}/locations/${id}/`),
};
