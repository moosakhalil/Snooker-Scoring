import axios from 'axios';

// Dev: Vite proxies "/api" to the backend (see vite.config.js).
// Prod: set VITE_API_URL to the deployed backend base, e.g. https://your-api.onrender.com/api
const api = axios.create({ baseURL: import.meta.env.VITE_API_URL || '/api' });

export default api;

// Convenience helpers grouped by domain
export const PlayerAPI = {
  list: (params) => api.get('/players', { params }).then((r) => r.data),
  get: (id) => api.get(`/players/${id}`).then((r) => r.data),
  create: (data) => api.post('/players', data).then((r) => r.data),
  update: (id, data) => api.put(`/players/${id}`, data).then((r) => r.data),
  remove: (id) => api.delete(`/players/${id}`).then((r) => r.data),
};

export const TeamAPI = {
  list: (params) => api.get('/teams', { params }).then((r) => r.data),
  get: (id) => api.get(`/teams/${id}`).then((r) => r.data),
  create: (data) => api.post('/teams', data).then((r) => r.data),
  update: (id, data) => api.put(`/teams/${id}`, data).then((r) => r.data),
  remove: (id) => api.delete(`/teams/${id}`).then((r) => r.data),
};

export const MatchAPI = {
  list: (params) => api.get('/matches', { params }).then((r) => r.data),
  get: (id) => api.get(`/matches/${id}`).then((r) => r.data),
  create: (data) => api.post('/matches', data).then((r) => r.data),
  start: (id) => api.post(`/matches/${id}/start`).then((r) => r.data),
  action: (id, body) => api.post(`/matches/${id}/action`, body).then((r) => r.data),
  editScore: (id, body) => api.put(`/matches/${id}/edit-score`, body).then((r) => r.data),
  end: (id) => api.put(`/matches/${id}/end`).then((r) => r.data),
  remove: (id) => api.delete(`/matches/${id}`).then((r) => r.data),
};

export const StatsAPI = {
  dashboard: () => api.get('/stats/dashboard').then((r) => r.data),
  playerLeaderboard: (rankBy) =>
    api.get('/stats/players/leaderboard', { params: { rankBy } }).then((r) => r.data),
  teamLeaderboard: (rankBy) =>
    api.get('/stats/teams/leaderboard', { params: { rankBy } }).then((r) => r.data),
  analytics: () => api.get('/stats/analytics').then((r) => r.data),
  resetStats: () => api.post('/stats/reset').then((r) => r.data),
};

export const ReportAPI = {
  matchPdf: (id) => api.get(`/reports/match/${id}`, { responseType: 'blob' }).then((r) => r.data),
};

export const ConfigAPI = {
  get: () => api.get('/config').then((r) => r.data),
  update: (data) => api.put('/config', data).then((r) => r.data),
};
