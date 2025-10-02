import axios from 'axios';
import { Wish } from '../../types';

const BASE_URL = 'http://10.0.2.2:3001';

let authToken: string | null = null;

export const setAuthToken = (token: string | null) => {
  authToken = token;
};

const api = axios.create({
  baseURL: BASE_URL,
});

api.interceptors.request.use((config) => {
  if (authToken) {
    config.headers.Authorization = `Bearer ${authToken}`;
  }
  return config;
});


// export const registerUser = async (name: string, email: string, password: string) => {
//   const res = await api.post('/auth/register', { name, email, password });
//   return res.data; 
// };

export const loginUser = async (email: string, password: string) => {
  const res = await api.post('/auth/login', { email, password });
  return res.data; 
};

export const register = async (name: string, email: string, password: string) => {
  const res = await axios.post(`${BASE_URL}/auth/register`, {
    name,
    email,
    password,
  });
  return res.data;
};


export const getWishes = async (): Promise<Wish[]> => {
  const res = await api.get('/wishes', {
    params: { status: 'pending' },
  });
  return res.data;
};

export const addWish = async (wish: Wish): Promise<Wish> => {
  const res = await api.post('/wishes', wish);
  return res.data;
};

export const completeWish = async (id: string): Promise<void> => {
  await api.put(`/wishes/${id}/complete`);
};

export const deleteWish = async (id: string): Promise<void> => {
  await api.delete(`/wishes/${id}`);
};

export const getCompletedWishes = async (): Promise<Wish[]> => {
  const res = await api.get('/wishes', {
    params: { status: 'completed' },
  });
  return res.data;
};

export const deleteCompletedWish = async (id: string): Promise<void> => {
  await api.delete(`/completedWishes/${id}`);
};
