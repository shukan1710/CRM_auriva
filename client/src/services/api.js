
import axios from 'axios';

// Ensure this matches your running server port (8000)
const API_URL = 'http://localhost:8000/api';

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// -- LEAD API CALLS --

// 1. Get all leads (or filter by status)
export const fetchLeads = (status) => {
  const query = status ? `?status=${status}` : '';
  return api.get(`/leads${query}`);
};

// 2. Add a new lead
export const createLead = (leadData) => {
  return api.post('/leads', leadData);
};

// 3. Update a lead (status change)
export const updateLead = (id, data) => {
  return api.put(`/leads/${id}`, data);
};

// 4. Get single lead details
export const fetchLeadById = (id) => {
  return api.get(`/leads/${id}`);
};

export default api;