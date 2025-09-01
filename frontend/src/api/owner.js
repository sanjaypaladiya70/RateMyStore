import axios from "axios";

const API = "http://localhost:5000"; // backend URL

// fetch all stores owned by this owner
export const getOwnerStores = async (token) => {
  return axios.get(`${API}/owner/stores`, {
    headers: { Authorization: `Bearer ${token}` },
  });
};

// fetch detailed ratings for owner's stores
export const getStoreRatings = async (token) => {
  return axios.get(`${API}/owner/ratings`, {
    headers: { Authorization: `Bearer ${token}` },
  });
};

// update owner password
export const updatePassword = async (currentPassword, newPassword, token) => {
  return axios.put(`${API}/owner/password`, {
    currentPassword,
    newPassword
  }, {
    headers: { Authorization: `Bearer ${token}` },
  });
};

