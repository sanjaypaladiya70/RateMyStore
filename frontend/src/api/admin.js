import axios from "axios";

const API = "http://localhost:5000";

// Get dashboard statistics
export const getDashboard = async (token) => {
  return axios.get(`${API}/admin/dashboard`, {
    headers: { Authorization: `Bearer ${token}` },
  });
};

// Get all users with optional filters
export const getAllUsers = async (token, filters = {}) => {
  const params = new URLSearchParams();
  Object.keys(filters).forEach(key => {
    if (filters[key]) params.append(key, filters[key]);
  });
  
  return axios.get(`${API}/admin/users?${params.toString()}`, {
    headers: { Authorization: `Bearer ${token}` },
  });
};

// Create new user
export const createUser = async (data, token) => {
  return axios.post(`${API}/admin/users`, data, {
    headers: { Authorization: `Bearer ${token}` },
  });
};

// Get all stores with optional filters
export const getAllStores = async (token, filters = {}) => {
  const params = new URLSearchParams();
  Object.keys(filters).forEach(key => {
    if (filters[key]) params.append(key, filters[key]);
  });
  
  return axios.get(`${API}/admin/stores?${params.toString()}`, {
    headers: { Authorization: `Bearer ${token}` },
  });
};

// Create new store
export const createStore = async (data, token) => {
  return axios.post(`${API}/admin/stores`, data, {
    headers: { Authorization: `Bearer ${token}` },
  });
};
