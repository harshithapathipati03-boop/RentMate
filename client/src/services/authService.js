
import api from './api';

// Register a new user
export const registerUser = async (userData) => {
  const response = await api.post('/auth/register', userData);

  // Save the JWT token after successful registration
  localStorage.setItem('rentmate_token', response.data.token);

  return response.data;
};

// Login an existing user
export const loginUser = async (credentials) => {
  const response = await api.post('/auth/login', credentials);

  // Save the JWT token after successful login
  localStorage.setItem('rentmate_token', response.data.token);

  return response.data;
};

// Fetch the currently logged-in user
export const getCurrentUser = async () => {
  const response = await api.get('/auth/me');

  return response.data;
};

// Logout the user
export const logoutUser = () => {
  localStorage.removeItem('rentmate_token');
};