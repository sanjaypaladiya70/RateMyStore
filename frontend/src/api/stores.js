import axios from "axios";

const API = "http://localhost:5000"; // backend URL

// fetch all stores
export const getStores = async (token) => {
  return axios.get(`${API}/stores`, {
    headers: { Authorization: `Bearer ${token}` },
  });
};

// search stores by name or address
export const searchStores = async (searchQuery, token) => {
  return axios.get(`${API}/stores/search?query=${encodeURIComponent(searchQuery)}`, {
    headers: { Authorization: `Bearer ${token}` },
  });
};

// submit/update rating
export const submitRating = async (storeId, rating, token) => {
  return axios.post(
    `${API}/ratings/${storeId}`,
    { rating },
    { headers: { Authorization: `Bearer ${token}` } }
  );
};

// update user password
export const updateUserPassword = async (oldPassword, newPassword, token) => {
  return axios.put(
    `${API}/users/update-password`,
    { oldPassword, newPassword },
    { headers: { Authorization: `Bearer ${token}` } }
  );
};

// fetch all stores for guests (no authentication required)
export const getGuestStores = async () => {
  return axios.get(`${API}/stores/guest`);
};
