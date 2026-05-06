import axios from 'axios';

const API = axios.create({
  baseURL: import.meta.env.MODE === 'production' 
    ? 'https://api-crm.auriva.in/api' 
    : '/api',
  headers: { 'Content-Type': 'application/json' },
});

// ─── Request Interceptor: Attach JWT token ───
API.interceptors.request.use((config) => {
  const userInfo = localStorage.getItem('userInfo');
  if (userInfo) {
    try {
      const user = JSON.parse(userInfo);
      if (user.token) {
        config.headers.Authorization = `Bearer ${user.token}`;
      }
    } catch (e) {
      localStorage.removeItem('userInfo');
    }
  }
  return config;
});

// ─── Response Interceptor: Auto-logout on 401 ───
API.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      const currentPath = window.location.pathname;
      // Don't redirect if already on login page
      if (currentPath !== '/login') {
        localStorage.removeItem('userInfo');
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);

// ─── AUTH ───
export const login = async (userData) => {
  const response = await API.post('/auth/login', userData);
  if (response.data) {
    localStorage.setItem('userInfo', JSON.stringify(response.data));
  }
  return response.data;
};

export const logout = () => {
  localStorage.removeItem('userInfo');
  window.location.href = '/login';
};

export const getMe = async () => {
  const response = await API.get('/auth/me');
  return response.data;
};

export const createMember = async (userData) => {
  const response = await API.post('/auth/register', userData);
  return response.data;
};

// ─── LEADS ───
export const fetchLeads = async (params = {}) => {
  const response = await API.get('/leads', { params });
  return response.data;
};

export const fetchLeadById = async (id) => {
  const response = await API.get(`/leads/${id}`);
  return response.data;
};

export const createLead = async (leadData) => {
  const response = await API.post('/leads', leadData);
  return response.data;
};

export const updateLead = async (id, updates) => {
  const response = await API.put(`/leads/${id}`, updates);
  return response.data;
};

export const deleteLead = async (id) => {
  const response = await API.delete(`/leads/${id}`);
  return response.data;
};

export const addNote = async (id, noteText) => {
  const response = await API.post(`/leads/${id}/note`, { text: noteText });
  return response.data;
};

export const importLeads = async (file) => {
  const formData = new FormData();
  formData.append('file', file);
  const response = await API.post('/leads/import', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return response.data;
};

// ─── USERS (Admin) ───
export const fetchUsers = async () => {
  const response = await API.get('/auth/users');
  return response.data;
};

export const deleteUser = async (id) => {
  const response = await API.delete(`/auth/users/${id}`);
  return response.data;
};

export const resetUserPassword = async (id, password) => {
  const response = await API.put(`/auth/users/${id}/reset-password`, { password });
  return response.data;
};

// ─── ACTIVITIES ───
export const addActivity = async (activityData) => {
  const response = await API.post('/activities', activityData);
  return response.data;
};

export const fetchActivities = async (leadId) => {
  const response = await API.get(`/activities/${leadId}`);
  return response.data;
};

export default API;