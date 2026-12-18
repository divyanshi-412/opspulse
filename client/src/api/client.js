import axios from 'axios';

const api = axios.create({ baseURL: import.meta.env.VITE_API_URL || '/api' });

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Expired/invalid token anywhere -> clear session and go to login.
api.interceptors.response.use(
  (r) => r,
  (err) => {
    const isAuthCall = err.config?.url?.startsWith('/auth/');
    if (err.response?.status === 401 && !isAuthCall) {
      localStorage.removeItem('token');
      window.location.assign('/login');
    }
    return Promise.reject(err);
  }
);

// Turn any axios error into a readable string (+ field errors if present).
export function errorMessage(err) {
  const data = err.response?.data;
  if (data?.details?.length) return data.details.map((d) => `${d.field}: ${d.message}`).join(' · ');
  return data?.message || (err.request ? 'Cannot reach the server' : err.message);
}

export default api;
