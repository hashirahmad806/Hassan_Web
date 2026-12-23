import axios, { type AxiosInstance, type AxiosRequestConfig } from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:5000/api';

const config: AxiosRequestConfig = {
  baseURL: API_BASE_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
};

/** Configured Axios instance ready for Express REST endpoints. */
export const apiClient: AxiosInstance = axios.create(config);

apiClient.interceptors.response.use(
  (response) => response,
  (error: unknown) => {
    if (axios.isAxiosError(error)) {
      return Promise.reject(
        new Error(error.response?.data?.message ?? error.message ?? 'Request failed'),
      );
    }
    return Promise.reject(error instanceof Error ? error : new Error('Unknown error'));
  },
);

export const endpoints = {
  appointments: '/appointments',
  contact: '/contact',
  services: '/services',
  gallery: '/gallery',
} as const;

/** Fetch services list — stubbed. */
export async function fetchServices() {
  try {
    const response = await apiClient.get(endpoints.services);
    return response.data;
  } catch {
    const { treatments } = await import('@/content');
    return { success: true, data: treatments };
  }
}
