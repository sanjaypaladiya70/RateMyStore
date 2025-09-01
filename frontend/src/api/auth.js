import axios from "axios";

const API = "http://localhost:5000"; // backend url

export const signupUser = async (data) => {
  return axios.post(`${API}/auth/signup`, data);
};

export const loginUser = async (data) => {
  return axios.post(`${API}/auth/login`, data);
};
