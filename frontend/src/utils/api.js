import axios from 'axios';

const BASE = process.env.REACT_APP_API || 'http://localhost:5000/api';

const api = axios.create({ baseURL: BASE, timeout: 10000 });

api.interceptors.request.use(cfg => {
  const t = localStorage.getItem('srk_token');
  if (t) cfg.headers.Authorization = `Bearer ${t}`;
  return cfg;
});

api.interceptors.response.use(r => r, err => {
  if (err.response?.status === 401) {
    localStorage.removeItem('srk_token');
    localStorage.removeItem('srk_user');
  }
  return Promise.reject(err);
});

export default api;
