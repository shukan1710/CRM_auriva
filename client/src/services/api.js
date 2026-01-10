import axios from 'axios';

const API = axios.create({
  baseURL: 'http://localhost:8000/api', 
  headers: { 'Content-Type': 'application/json' },
});

// --- INTERCEPTOR: Attach Token to Every Request ---
API.interceptors.request.use((config) => {
  const userInfo = localStorage.getItem('userInfo');
  if (userInfo) {
    const user = JSON.parse(userInfo);
    if (user.token) {
      config.headers.Authorization = `Bearer ${user.token}`;
    }
  }
  return config;
});

// --- AUTH FUNCTIONS ---
export const login = async (userData) => {
  const response = await API.post('/auth/login', userData);
  if (response.data) {
    localStorage.setItem('userInfo', JSON.stringify(response.data));
  }
  return response.data;
};

export const register = async (userData) => {
  const response = await API.post('/auth/register', userData);
  if (response.data) {
    localStorage.setItem('userInfo', JSON.stringify(response.data));
  }
  return response.data;
};

export const logout = () => {
  localStorage.removeItem('userInfo');
  window.location.href = '/login'; // Redirect to login
};

// --- EXISTING LEAD FUNCTIONS ---
export const fetchLeads = async () => { const response = await API.get('/leads'); return response.data; };
export const fetchLeadById = async (id) => { const response = await API.get(`/leads/${id}`); return response.data; };
export const createLead = async (leadData) => { const response = await API.post('/leads', leadData); return response.data; };
export const updateLead = async (id, updates) => { const response = await API.put(`/leads/${id}`, updates); return response.data; };
export const deleteLead = async (id) => { const response = await API.delete(`/leads/${id}`); return response.data; };
// ... existing exports ...
export const fetchUsers = async () => { const response = await API.get('/auth/users'); return response.data; };
export const deleteUser = async (id) => { const response = await API.delete(`/auth/users/${id}`); return response.data; };export const addNote = async (id, noteText) => { const response = await API.post(`/leads/${id}/note`, { text: noteText }); return response.data; };
export const importLeads = async (file) => {
  const formData = new FormData();
  formData.append('file', file);
  const response = await API.post('/leads/import', formData, { headers: { 'Content-Type': 'multipart/form-data' }});
  return response.data;
};