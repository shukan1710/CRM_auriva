import axios from 'axios';

const API = axios.create({
  baseURL: 'http://localhost:8000/api', 
  headers: {
    'Content-Type': 'application/json',
  },
});

API.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// --- API Functions ---

export const fetchLeads = async () => {
  const response = await API.get('/leads');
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

// ⚠️ THIS IS THE MISSING FUNCTION CAUSING THE CRASH
export const addNote = async (id, noteText) => {
  const response = await API.post(`/leads/${id}/note`, { text: noteText });
  return response.data;
};