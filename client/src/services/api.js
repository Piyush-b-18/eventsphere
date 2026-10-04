import axios from 'axios';

// One axios instance used by the whole app
const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
});

// Automatically attach the login token (we will use this from Day 2)
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

export default api;