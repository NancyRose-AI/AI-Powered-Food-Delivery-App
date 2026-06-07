import axios from 'axios';

const API = axios.create({ baseURL: '/api/auth' });

export const login = (credentials) => API.post('/login', credentials);
export const googleLogin = (credential) => API.post('/google', { credential });
export const register = (payload) => API.post('/register', payload);
export const refreshToken = (token) => API.post('/refresh-token', { refreshToken: token });
