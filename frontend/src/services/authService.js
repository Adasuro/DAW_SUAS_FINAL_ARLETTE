import api from './api';

export async function loginRequest(credentials) {
  const { data } = await api.post('/login', credentials);
  return data;
}

export async function registerRequest(payload) {
  const { data } = await api.post('/register', payload);
  return data;
}
